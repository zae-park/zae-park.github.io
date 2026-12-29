import contextlib
import hashlib
import io
import re
from unittest.mock import patch

from run import attempt, here, save, subprocess, table, torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset
from zae_engine.schedulers import (
    CosineAnnealingScheduler,
    SchedulerChain,
    WarmUpScheduler,
)
from zae_engine.trainer.addons import PrecisionMixerAddon
from zae_engine.trainer.addons import mix_precision as amp

# Exact previously reviewed examples, pinned instead of trusting an evolving draft.
revision = "d8867f95169ccae5942a3a820a6d4d06c99b5ba0"
source = "source/_drafts/zae-engine-trainer-addons.md"
article = subprocess.check_output(
    ["git", "-C", here, "show", revision + ":" + source], text=True
)
assert (
    hashlib.sha256(article.encode()).hexdigest()
    == "7bbaa342efa49a2fbc5553cf357736a55175554d73094f39ded579b1caf3b0dd"
)
blocks = re.findall(r"```python\n(.*?)```", article, re.S)
output = io.StringIO()
scope = {}
with contextlib.redirect_stdout(output):
    for snippet in blocks[1:5]:
        exec(compile(snippet, source, "exec"), scope)
Restore, make = scope["Restore"], scope["make"]
assert abs(scope["scale"].weight.grad.item() - 4) < 1e-5
w = torch.tensor(1.0, requires_grad=True)
loss = w.square() + 0.25 * (w - (-w).detach()).square()
loss.backward()
assert w.grad.item() == 3
reused = dict(
    source=source,
    revision=revision,
    stdout=output.getvalue().splitlines(),
    gradient_full=scope["scale"].weight.grad.item(),
    detached_loss=float(loss.detach()),
    gradient_detach=w.grad.item(),
    updated_detach=(w - 0.1 * w.grad).item(),
)


def unit():
    m = nn.Conv1d(1, 1, 1, bias=False)
    nn.init.ones_(m.weight)
    return m


events = []


def event(kind, **details):
    events.append(dict(event=kind, **details))


class Step(dict):
    def __getitem__(self, key):
        event("read", key=key)
        return super().__getitem__(key)


class Instrument(Restore):
    def run_epoch(self, loader, **kw):
        event("epoch.enter", mode=self.mode)
        super().run_epoch(loader, **kw)
        event(
            "epoch.exit",
            mode=self.mode,
            logs={
                k: list(v)
                for k, v in (
                    self.log_train if self.mode == "train" else self.log_test
                ).items()
            },
        )

    def run_batch(self, batch, **kw):
        event("batch.enter", mode=self.mode)
        super().run_batch(batch, **kw)
        event("batch.exit", step=self.progress_checker.get_step())

    def train_step(self, batch):
        event(
            "train_step",
            training=self.model.training,
            grad=torch.is_grad_enabled(),
            autocast=torch.is_autocast_enabled(),
        )
        return Step(super().train_step(batch))

    def test_step(self, batch):
        event(
            "test_step",
            training=self.model.training,
            grad=torch.is_grad_enabled(),
            autocast=torch.is_autocast_enabled(),
        )
        return Step(super().test_step(batch))

    def logging(self, step_dict):
        event(
            "logging",
            keys=list(step_dict),
            mode=self.mode,
            grad=torch.is_grad_enabled(),
            loss=float(step_dict.get("loss").detach()),
        )
        super().logging(step_dict)

    def check_better(self, cur_epoch, cur_loss):
        result = super().check_better(cur_epoch, cur_loss)
        event("check_better", epoch=cur_epoch, loss=cur_loss, better=result)
        return result


def bind(obj, method, name):
    orig = getattr(obj, method)

    def wrapped(*args, **kw):
        event(name)
        return orig(*args, **kw)

    setattr(obj, method, wrapped)


def attach(t):
    bind(t.optimizer, "zero_grad", "zero_grad")
    bind(t.optimizer, "step", "optimizer.step")
    bind(t.scheduler, "step", "scheduler.step")
    t.model.weight.register_hook(lambda grad: event("backward", raw=float(grad.item())))


a = torch.ones(4, 1, 8)
clean = torch.zeros_like(a)
train = DataLoader(TensorDataset(a, -a, clean), batch_size=2)
valid = DataLoader(TensorDataset(a, clean), batch_size=2)
history = {}
for tag, loader in [("with_validation", valid), ("without_validation", None)]:
    events = []
    t = make(Instrument, unit())
    attach(t)
    event("run")
    with (
        contextlib.redirect_stderr(io.StringIO()),
        contextlib.redirect_stdout(io.StringIO()),
    ):
        t.run(1, train, loader)
    assert sum(e["event"] == "check_better" for e in events) == 1
    assert all(not e["grad"] for e in events if e["event"] == "test_step")
    history[tag] = events
save("05-training", dict(previous=reused, runs=history))
Mixed = Instrument.add_on(PrecisionMixerAddon)
report = {"cpu_constructor": attempt(lambda: make(Mixed, unit()))}
assert not report["cpu_constructor"]["ok"]


# Actual upstream method, CPU arithmetic, intercepted CUDA-only boundaries.
@contextlib.contextmanager
def spy(**kw):
    event("autocast.enter", enabled=kw["enabled"], dtype=str(kw["dtype"]))
    try:
        yield
    finally:
        event("autocast.exit")


clip = nn.utils.clip_grad_norm_


def tracked_clip(*args):
    event("clip", limit=args[1])
    return clip(*args)


def run_precision(kind, mode, device=None):
    global events
    events = []
    if device is not None:
        m = unit().to(device)
        opt = torch.optim.SGD(m.parameters(), lr=0.1)
        t = Mixed(
            m,
            device,
            mode,
            opt,
            torch.optim.lr_scheduler.StepLR(opt, 1),
            precision=kind,
            gradient_clip=0.5,
            log_bar=False,
            scheduler_step_on_batch=True,
        )
    else:
        t = make(Instrument, unit(), gradient_clip=0.5, scheduler_step_on_batch=True)
        t.mode = mode
        if kind != "base":
            t.precision = Mixed._determine_precision(t, kind)
            t.scaler = (
                torch.amp.GradScaler("cpu", init_scale=8.0)
                if "fp16" in t.precision
                else None
            )
    attach(t)
    if getattr(t, "scaler", None):
        for method in ("scale", "step", "update"):
            bind(t.scaler, method, "scaler." + method)
    batch = (a, -a, clean) if mode == "train" else (a, clean)
    with contextlib.ExitStack() as stack:
        stack.enter_context(patch.object(nn.utils, "clip_grad_norm_", tracked_clip))
        if kind == "base" or device is not None:
            t.run_batch(batch)
        else:
            stack.enter_context(patch.object(amp, "autocast", spy))
            stack.enter_context(
                patch.object(torch.cuda, "synchronize", lambda: event("sync.request"))
            )
            Mixed.run_batch(t, batch)
    return dict(events=events, weight=float(t.model.weight.item()))


for kind in ["base", "fp16", "bf16", "fp32", "auto"]:
    for mode in ["train", "test"]:
        report[kind + "_" + mode] = run_precision(kind, mode)
report["auto_requested"] = Mixed._determine_precision(None, "auto")
report["cuda_real"] = (
    {k: run_precision("fp16", k, torch.device("cuda:0")) for k in ["train", "test"]}
    if torch.cuda.is_available()
    else None
)
assert [e["event"] for e in report["fp16_train"]["events"]] == [
    "zero_grad",
    "autocast.enter",
    "train_step",
    "read",
    "autocast.exit",
    "scaler.scale",
    "backward",
    "scaler.step",
    "optimizer.step",
    "scaler.update",
    "scheduler.step",
    "sync.request",
    "logging",
]
assert any(e["event"] == "clip" for e in report["base_train"]["events"])
save("06-precision", report)
m = unit()
opt = torch.optim.SGD(m.parameters(), lr=0.1)
chain = SchedulerChain(
    WarmUpScheduler(opt, 4, eta_min=0.01),
    CosineAnnealingScheduler(opt, 8, eta_min=0.001),
)
lr = lambda: opt.param_groups[0]["lr"]
rows = []
for i in range(1, chain.total_iters + 1):
    before = lr()
    opt.zero_grad()
    m(a).mean().backward()
    opt.step()
    chain.step()
    rows.append(
        dict(
            iteration=i,
            used=before,
            after=lr(),
            index_after=chain.i_scheduler,
            chain_step=chain._step_count,
            warm_step=chain.schedulers[0]._step_count,
            cosine_step=chain.schedulers[1]._step_count,
        )
    )
table("06-lr", rows)
