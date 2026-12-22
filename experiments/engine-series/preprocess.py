import hashlib

from run import attempt, root, save, shape, table, torch
from zae_engine.data.collate.core import CollateBase
from zae_engine.data.collate.modules import (
    Chunk,
    SignalFilter,
    SignalScaler,
    UnifiedChunker,
)
from zae_engine.utils.io import example_ecg

x, y = map(torch.from_numpy, example_ecg())
sample = {"x": x, "y": y, "aux": "II"}
filt = SignalFilter(250, "bandpass", lowcut=1, highcut=40)
filtered = filt(sample.copy())
flat = lambda s: dict(s, x=s["x"].squeeze(0))
scaled = SignalScaler()(flat(filtered))
# (1,T) is a single sklearn observation; preserve the failure as a control.
collapsed = SignalScaler()(filtered.copy())
assert collapsed["x"].count_nonzero() == 0
chunk = UnifiedChunker(512, 64)
chunks = chunk(scaled.copy())
rows = []
for i, (a, b) in enumerate(zip(chunks["x"], chunks["y"])):
    idx = torch.arange(i * 448, i * 448 + 512).clamp_max(len(x) - 1)
    assert torch.equal(a, scaled["x"][idx]) and torch.equal(b, y[idx])
    rows.append(
        dict(
            chunk=i,
            start=i * 448,
            valid_end=int(idx[-1]),
            pad=max(0, i * 448 + 512 - len(x)),
            foreground=int((b != 0).sum()),
        )
    )
table(
    "01-waveform",
    [
        dict(
            index=i,
            time_s=i / 250,
            raw_mV=float(x[i]),
            filtered=float(filtered["x"][0, i]),
            scaled=float(scaled["x"][i]),
            label=int(y[i]),
        )
        for i in range(len(x))
    ],
)
table("01-chunks", rows)
pipeline = CollateBase(functions=[filt, flat, SignalScaler(), chunk])


def describe(s):
    return {
        k: dict(shape=shape(v), dtype=str(v.dtype)) if torch.is_tensor(v) else v
        for k, v in s.items()
    }


def check(fn):
    c = CollateBase(functions=[fn])
    return [
        attempt(lambda: c.io_check(sample, check_all=all_steps))
        for all_steps in (False, False, True)
    ]


tests = {
    k: check(fn)
    for k, fn in {
        "normal": lambda s: s,
        "drop": lambda s: {"x": s["x"]},
        "dtype": lambda s: dict(s, x=s["x"].double()),
        "type": lambda s: dict(s, x=[]),
        "bad_length": lambda s: dict(s, y=s["y"][:-1]),
        "extra": lambda s: dict(s, z=1),
        "wrong_labels": lambda s: dict(s, y=s["y"].roll(1)),
    }.items()
}
pipeline.io_check(sample, check_all=True)
assert not tests["dtype"][0]["ok"] and tests["bad_length"][0]["ok"]
save(
    "01-collate",
    dict(
        input=describe(sample),
        filtered=describe(filtered),
        scaled=describe(scaled),
        direct_scaler_nonzero=int(collapsed["x"].count_nonzero()),
        chunk_only=describe(Chunk(512)(filtered.copy())),
        unified=describe(chunks),
        batch={str(n): describe(pipeline([sample] * n)) for n in [1, 2]},
        checks=tests,
        missing=attempt(lambda: pipeline.accumulate([{"x": x, "y": y}])),
        source_hashes={
            p.name: hashlib.sha256(p.read_bytes()).hexdigest()
            for p in sorted((root / "zae_engine/utils/__sample").glob("sample_data.*"))
        },
    ),
)
