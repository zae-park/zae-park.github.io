"""Normalize preview-only root-relative links and check generated output."""
from pathlib import Path
import re

ROOT = Path("public-preview")
PREFIX = "/dev"
ATTR = re.compile(r"""(\b(?:href|src|poster|action|data-src)\s*=\s*["'])(/(?!/|dev(?:/|["'?#])))""", re.I)
CSS = re.compile(r"""(url\(\s*["']?)(/(?!/|dev(?:/|["')?#])))""", re.I)
HEAD = re.compile(r"</head\s*>", re.I)

def rewrite(text: str, pattern: re.Pattern) -> str:
    return pattern.sub(lambda m: m.group(1) + PREFIX + m.group(2), text)

def finalize(root: Path = ROOT) -> None:
    if not (root / "index.html").is_file():
        raise SystemExit("Preview build did not produce index.html")
    for path in root.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in {".html", ".css"}:
            continue
        original = path.read_text(encoding="utf-8")
        updated = rewrite(original, CSS)
        if path.suffix.lower() == ".html":
            updated = rewrite(updated, ATTR)
            if "noindex" not in updated.lower():
                updated = HEAD.sub('<meta name="robots" content="noindex, nofollow">\n</head>', updated, count=1)
        if updated != original:
            path.write_text(updated, encoding="utf-8")
    index = (root / "index.html").read_text(encoding="utf-8")
    if "DEV PREVIEW" not in index or "noindex" not in index:
        raise SystemExit("Preview banner or noindex marker missing")
    if "G-VER5KPGTDK" in index:
        raise SystemExit("Production analytics present in preview index")

if __name__ == "__main__":
    finalize()
