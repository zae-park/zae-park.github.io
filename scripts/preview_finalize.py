"""Mark the preview output and keep local root-relative HTML/CSS links in its subpath."""
from pathlib import Path
import re

ROOT = Path("public-preview")
PREFIX = "/blog-preview"
# Only match root-relative URLs; leave external, protocol-relative and already
# prefixed URLs alone. Existing relative URLs are resolved by the browser.
ATTR = re.compile(r"""(\b(?:href|src|poster|action|data-src)\s*=\s*["'])(/(?!/|blog-preview(?:/|["'])))""", re.I)
CSS = re.compile(r"""(url\(\s*["']?)(/(?!/|blog-preview(?:/|["')]))""", re.I)

def rewrite(text: str, pattern: re.Pattern) -> str:
    return pattern.sub(lambda m: m.group(1) + PREFIX + m.group(2), text)

def main() -> None:
    if not (ROOT / "index.html").is_file():
        raise SystemExit("Preview build did not produce index.html")
    for path in ROOT.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in {".html", ".css"}:
            continue
        original = path.read_text(encoding="utf-8")
        updated = rewrite(original, CSS)
        if path.suffix.lower() == ".html":
            updated = rewrite(updated, ATTR)
        if updated != original:
            path.write_text(updated, encoding="utf-8")
    (ROOT / ".nojekyll").touch()
    (ROOT / "robots.txt").write_text("User-agent: *\nDisallow: /\n", encoding="utf-8")
    index = (ROOT / "index.html").read_text(encoding="utf-8")
    if "DEV PREVIEW" not in index or "noindex" not in index:
        raise SystemExit("Preview banner or noindex marker missing")

if __name__ == "__main__":
    main()
