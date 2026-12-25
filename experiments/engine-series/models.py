import tempfile

from run import (
    Path,
    attempt,
    here,
    json,
    out,
    root,
    save,
    shape,
    subprocess,
    sys,
    torch,
)
from torch import nn
from zae_engine.models.builds.autoencoder import VAE, AutoEncoder
from zae_engine.models.builds.cnn import CNNBase
from zae_engine.models.converter.dim_converter import DimConverter
from zae_engine.models.foundations.resnet import se_injection
from zae_engine.nn_night.blocks import BasicBlock, Bottleneck, SE1d, UNetBlock


def tree(name, m):
    (out / (name + ".txt")).write_text(str(m) + "\n")


def observe(m, *args):
    rows = []
    handles = []

    def record(path):
        def hook(layer, inputs, y):
            rows.append(
                dict(
                    path=path,
                    kind=type(layer).__name__,
                    input=[shape(t) for t in inputs if torch.is_tensor(t)],
                    output=shape(y) if torch.is_tensor(y) else list(map(shape, y)),
                )
            )

        return hook

    for path, layer in m.named_modules():
        handles.append(layer.register_forward_hook(record(path)))
    try:
        with torch.no_grad():
            result = m.eval()(*args)
    finally:
        for h in handles:
            h.remove()
    return dict(trace=rows), result


# Re-run the existing approved probe in isolation; its loader installs package stubs.
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(
        [sys.executable, here.parents[1] / "tools/figures/runtime-check.py", root],
        cwd=tmp,
        check=True,
    )
    reuse = json.loads((Path(tmp) / "figure-review/runtime.json").read_text())
    save("02-05-reused", reuse)
cv = {}
for name, block, layers in [
    ("basic", BasicBlock, [2] * 4),
    ("bottleneck", Bottleneck, [3, 4, 6, 3]),
]:
    model = CNNBase(block, 3, 10, 64, layers)
    x = torch.zeros(2, 3, 224, 224)
    tree("02-" + name, model)
    info, y = observe(model, x)
    wanted = ["stem"] + ["body." + str(i) for i in range(4)]
    assert [t["output"] for t in info["trace"] if t["path"] in wanted] == reuse[name][
        "stages"
    ]
    assert shape(y) == reuse[name]["output"]
    opt = torch.optim.SGD(model.parameters(), lr=0.01)
    old = {id(p) for g in opt.param_groups for p in g["params"]}
    count = lambda model=model: sum(p.numel() for p in model.parameters())
    info["before"] = count()
    assert se_injection(model) is model
    tree("02-" + name + "-se", model)
    info["after"] = count()
    info["missing_from_old_optimizer"] = {
        k: p.numel() for k, p in model.named_parameters() if id(p) not in old
    }
    assert (
        sum(info["missing_from_old_optimizer"].values())
        == info["after"] - info["before"]
        > 0
    )
    info["se_trace"] = observe(model, x)[0]["trace"]
    cv[name] = info
    del model, opt
save("02-cnn", cv)

config = (UNetBlock, 1, 2, 8, [1] * 4)
tree("03-encoder-before", CNNBase(*config))
x = torch.linspace(-1, 1, 2 * 32**2).reshape(2, 1, 32, 32)
ae = {}
for skip in [False, True]:
    m = AutoEncoder(*config, skip_connect=skip)
    key = "skip" if skip else "plain"
    tree("03-" + key, m)
    tree("03-encoder-after", m.encoder)
    # Test the actual tensor object appended by each upstream hook.
    captures = []

    def inspect(path):
        def hook(layer, args, z):
            saved = m.feature_vectors[-1]
            captures.append(
                dict(
                    path=path,
                    shape=shape(saved),
                    is_input=saved is args[0],
                    is_output=saved is z,
                    inplace=getattr(layer, "inplace", None),
                )
            )

        return hook

    handles = [
        layer.register_forward_hook(inspect(path))
        for path, layer in m.named_modules()
        if layer._forward_hooks
    ]
    info, y = observe(m, x)
    for handle in handles:
        handle.remove()
    assert len(captures) == (5 if skip else 1)
    assert all(r["is_input"] for r in captures[:-1]) and captures[-1]["is_output"]
    info.update(captures=captures, output=shape(y), hooks=list(m.get_hooks()))
    ae[key] = info
ae["skip"]["odd_input"] = attempt(lambda: shape(m(torch.ones(2, 1, 33, 33))))
encoded = ae["skip"]["captures"][-1]["shape"][1:]
for cond in (None, 3):
    v = VAE(
        *config, encoder_output_shape=encoded, condition_dim=cond, latent_dim=5
    ).eval()
    key = "cvae" if cond else "vae"
    tree("03-" + key, v)
    args = [x, torch.eye(3)[:2]] if cond else [x]
    samples = []
    probe = v.fc_z.register_forward_pre_hook(
        lambda layer, args: samples.append(args[0].clone())
    )
    info, (recon, mu, logvar) = observe(v, *args)
    probe.remove()
    assert samples[0].shape == (2, 5 + (cond or 0))
    if cond:
        assert torch.equal(samples[0][:, 5:], args[1])
    save(
        "03-" + key + "-forward",
        dict(input=x, fc_z_input=samples[0], reconstruction=recon),
    )
    info.update(
        mu=mu,
        logvar=logvar,
        reconstruction=shape(recon),
        first_values=recon[0, 0, 0],
        condition=args[1] if cond else None,
    )
    info["repeat_max_delta"] = float((observe(v, *args)[1][0] - recon).abs().max())
    if cond:
        info["missing_condition"] = attempt(lambda: v(x))
        info["bad_condition"] = attempt(lambda: v(x, torch.zeros(2, 4)))
    ae[key] = info
save("03-ae", ae)

one = SE1d(4, 2)
two = DimConverter(one).convert("1d -> 2d")
numeric = {}
for name, mod, inp in [
    ("se1", one, torch.arange(1.0, 17.0).view(1, 4, 4)),
    ("se2", two, torch.arange(1.0, 17.0).view(1, 4, 2, 2)),
]:
    tree("04-" + name, mod)
    with torch.no_grad():
        # Identical explicit coefficients isolate the change of spatial rank.
        for fc in (mod.fc, mod.fc2):
            fc.weight.copy_(
                torch.linspace(-0.2, 0.2, fc.weight.numel()).reshape_as(fc.weight)
            )
            if fc.bias is not None:
                fc.bias.zero_()
        pooled = mod.pool(inp)
        gate = mod.channel_wise(inp)
        result = mod(inp)
        torch.testing.assert_close(
            pooled, inp.mean(tuple(range(2, inp.ndim)), keepdim=True)
        )
        torch.testing.assert_close(result, inp * gate)
        numeric[name] = dict(
            input=inp,
            pool=pooled,
            hidden=mod.relu(mod.fc(pooled)),
            gate=gate,
            output=result,
            weights=mod.state_dict(),
        )
torch.testing.assert_close(
    numeric["se1"]["output"], numeric["se2"]["output"].flatten(2)
)
converted = DimConverter(m).convert("2d -> 1d")
tree("04-ae-1d", converted)
numeric["ae1d"], z = observe(converted, torch.linspace(-1, 1, 512).view(2, 1, 256))
numeric["ae1d"].update(
    output=shape(z), first_values=z[0, 0, :12], hooks=list(converted.get_hooks())
)
assert shape(z) == [2, 2, 256]
conv = nn.Conv2d(1, 3, (3, 5), padding=(1, 2), bias=False)
nn.init.constant_(conv.weight, 7)


def convert(layer, pattern):
    new = DimConverter(nn.Sequential(layer)).convert(pattern)[0]
    return dict(
        source=str(layer),
        result=str(new),
        constants=str(
            DimConverter.const_getter(
                layer, reduce=pattern.split(" -> ")[0] > pattern.split(" -> ")[1]
            )
        ),
        first_weights=new.weight.detach().flatten()[:6]
        if getattr(new, "weight", None) is not None
        else None,
    )


numeric["limits"] = {
    name: attempt(lambda: convert(layer, p))
    for name, layer, p in [
        ("bias_kernel", conv, "2d -> 1d"),
        ("same", conv, "2d -> 2d"),
        ("skip_dim", nn.Conv1d(1, 3, 3), "1d -> 3d"),
        ("unknown", conv, "2d -> 9d"),
        ("avgpool", nn.AvgPool2d(2), "2d -> 1d"),
        ("affine", nn.BatchNorm2d(4, affine=False), "2d -> 1d"),
    ]
}
numeric["root_conv"] = attempt(lambda: str(DimConverter(conv).convert("2d -> 1d")))
save("04-dimension", numeric)
