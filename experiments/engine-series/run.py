"""Run from the blog root with the pinned zae-engine checkout as argument."""

import csv
import importlib.metadata as md
import json
import os
import platform
import subprocess
import sys
from pathlib import Path

root = Path(sys.argv[1]).resolve()
here = Path(__file__).resolve().parent
out = here / "data"
out.mkdir(exist_ok=True)
pin = "f79eb3c6721cd78b454d74b5ee738dfe43780553"


def git(*args):
    return subprocess.check_output(["git", "-C", root, *args], text=True).strip()


if git("rev-parse", "HEAD") != pin or git("status", "--porcelain") or not __debug__:
    raise RuntimeError("Use clean pinned upstream and enabled assertions")
sys.path.insert(0, str(root))
os.environ["WANDB_MODE"] = "disabled"
import warnings

import numpy as np
import torch
import zae_engine

assert Path(zae_engine.__file__).resolve().is_relative_to(root)
torch.set_num_threads(2)


def serial(x):
    if isinstance(x, (torch.Tensor, np.ndarray, np.generic)):
        return x.tolist()
    raise TypeError(type(x))


def save(name, data):
    (out / (name + ".json")).write_text(
        json.dumps(data, default=serial, indent=2, ensure_ascii=False, allow_nan=False)
        + "\n"
    )


def table(name, rows):
    with (out / (name + ".csv")).open("w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator="\n")
        w.writeheader()
        w.writerows(rows)


def attempt(fn):
    try:
        return dict(ok=True, value=fn())
    except Exception as e:
        return dict(ok=False, error=type(e).__name__, message=str(e))


def shape(x):
    return list(x.shape)


if __name__ == "__main__":
    sys.modules["run"] = sys.modules[__name__]
    save(
        "environment",
        dict(
            upstream=pin,
            python=platform.python_version(),
            platform=platform.system(),
            cuda=torch.cuda.is_available(),
            seed=42,
            packages={
                n: md.version(n)
                for n in [
                    "torch",
                    "torchvision",
                    "numpy",
                    "scipy",
                    "scikit-learn",
                    "wfdb",
                    "wandb",
                    "tqdm",
                ]
            },
        ),
    )
    for part in sys.argv[2:] or ["preprocess", "models", "training", "matching"]:
        torch.manual_seed(42)
        np.random.seed(42)
        if part not in ["preprocess", "models", "training", "matching"]:
            raise ValueError(part)
        with warnings.catch_warnings(record=True) as collected:
            warnings.simplefilter("always")
            __import__(part)
        save(part + "-warnings", sorted(set(str(w.message) for w in collected)))
        print("PASS", part)
