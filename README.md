# zae-park blog

Custom Python static generator, Markdown content and original responsive HTML/CSS/JS. No Hexo runtime or npm dependencies on dev.

```sh
python -m pip install -r requirements.txt
python sitegen/build.py --preview --output public-preview
python sitegen/check.py public-preview --preview
```

Production is main; preview is dev at /dev/. Existing portfolio HTML and downloads are retained. See editorial/preview.md. Design direction: minimal editorial layouts and documentation-style article navigation; original implementation, no external theme copied.
