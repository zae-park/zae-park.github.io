import argparse
from pathlib import Path
from urllib.parse import unquote
p=argparse.ArgumentParser()
p.add_argument("directory")
p.add_argument("--preview",action="store_true")
a=p.parse_args()
root=Path(a.directory)
for route in ["index.html","archives/index.html","category/index.html","tag/index.html","about/index.html","portfolio/index.html","award.html","publish.html","assets/site.css","CV_SeongJae_Park_2026.pdf","2023/01/15/CT-CS/index.html"]:
    assert (root/unquote(route)).is_file(),route
index=(root/"index.html").read_text()
if a.preview:
    assert "DEV PREVIEW" in index and "noindex" in index and "/dev/assets/site.css" in index
    assert "G-VER5KPGTDK" not in index
    for name in ["memory","handoff","evolution","stack"]:
        assert (root/f"2026/11/29/zae-vis-phase0-{name}/index.html").is_file(),name
else:
    assert "DEV PREVIEW" not in index
    assert not (root/"2026/11/29/zae-vis-phase0-memory").exists()
print("Static output smoke checks passed")
