"""Build the original static blog UI from Markdown and existing standalone pages."""
import argparse
import html
import json
import re
import shutil
from datetime import datetime
from pathlib import Path
from urllib.parse import quote, unquote
import markdown
import yaml

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "source"
ESC = html.escape
def parse(path):
    text = path.read_text(encoding="utf-8")
    match = re.match(r"^---\s*\n(.*?)\n---\s*\n", text, re.S)
    return (yaml.safe_load(match[1]) or {}, text[match.end():]) if match else ({}, text)
def items(value):
    return [str(x) for x in value] if isinstance(value, list) else [str(value)] if value else []
def slug(value):
    return quote(str(value).replace(" ", "-"), safe="-_")
def write(out, path, text):
    target = out / unquote(path)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(text, encoding="utf-8")
def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview", action="store_true")
    parser.add_argument("--output", default="public")
    args = parser.parse_args()
    out = (ROOT / args.output).resolve()
    if out not in {ROOT / "public", ROOT / "public-preview"}:
        raise SystemExit("Unsupported output directory")
    if out.exists(): shutil.rmtree(out)
    out.mkdir()
    base = "/dev/" if args.preview else "/"
    def url(path=""): return base + path.lstrip("/")
    def link(path, label): return f'<a href="{ESC(url(path), quote=True)}">{ESC(label)}</a>'
    def shell(title, body, math=False):
        nav = "".join(link(p,t) for p,t in [("archives/","Posts"),("category/","Categories"),("tag/","Tags"),("portfolio/","Portfolio"),("about/","About")])
        banner = '<div class="preview">DEV PREVIEW — 미발행 검토용</div>' if args.preview else ""
        robots = '<meta name="robots" content="noindex,nofollow">' if args.preview else ""
        analytics = '' if args.preview else '<script async src="https://www.googletagmanager.com/gtag/js?id=G-VER5KPGTDK"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","G-VER5KPGTDK");</script>'
        mathjs = '<script>window.MathJax={tex:{inlineMath:[["$","$"],["\\\\(","\\\\)"]]}};</script><script defer src="https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-chtml.js"></script>' if math else ""
        return f'<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">{robots}<title>{ESC(title)} | zae-park</title><link rel="stylesheet" href="{url("assets/site.css")}">{analytics}{mathjs}<script defer src="{url("assets/site.js")}"></script></head><body>{banner}<header><div class="bar">{link("","zae / notes")}<nav>{nav}</nav><button id="theme" aria-label="Toggle color theme">◐</button></div></header><main>{body}</main><footer>{link("","zae-park")} · <a href="https://github.com/zae-park">GitHub</a></footer></body></html>'
    def render(text):
        # Protect TeX from Markdown backslash processing, then restore escaped text.
        math_tokens = []
        def protect(m):
            math_tokens.append(m[0])
            return f"ZAEMATHTOKEN{len(math_tokens)-1}END"
        # Do not alter code fences or inline code.
        parts = re.split(r"(\x60\x60\x60[\s\S]*?\x60\x60\x60|\x60[^\x60\n]+\x60)", text)
        for i in range(0,len(parts),2):
            parts[i] = re.sub(r"\$\$[\s\S]+?\$\$|(?<!\\)\$[^$\n]+?(?<!\\)\$", protect, parts[i])
        md = markdown.Markdown(extensions=["extra","toc","codehilite","sane_lists"], extension_configs={"codehilite":{"guess_lang":False}})
        body = md.convert("".join(parts))
        for i, value in enumerate(math_tokens): body = body.replace(f"ZAEMATHTOKEN{i}END", ESC(value))
        # Historic Markdown uses source-relative resource paths.
        body = re.sub(r'((?:src|href)=["\'])(?:\./)?((?:resource|img|image)/[^"\']+)', lambda m:m[1]+url(m[2]), body)
        return body, md.toc
    posts=[]
    for folder in ["_posts"] + (["_drafts"] if args.preview else []):
        for p in sorted((SOURCE/folder).glob("*.md")):
            meta, content = parse(p)
            if p.stem == "hello-world" and not meta.get("date"): continue
            date = str(meta.get("date",""))[:10]
            datetime.strptime(date,"%Y-%m-%d")
            route = date.replace("-","/")+"/"+slug(meta.get("slug",p.stem))+"/"
            posts.append(dict(title=str(meta.get("title",p.stem)),date=date,route=route,slug=p.stem,tags=items(meta.get("tags")),categories=items(meta.get("categories")) or ["uncategorized"],draft=folder=="_drafts",series=meta.get("series",""),content=content,math=bool(meta.get("mathjax"))))
    posts.sort(key=lambda p:(p["date"],p["slug"]),reverse=True)
    if len({p["route"] for p in posts}) != len(posts): raise SystemExit("Duplicate post route")
    def listposts(rows):
        return '<div class="post-list">'+ "".join(f'<article class="row" data-search="{ESC((p["title"]+" "+" ".join(p["tags"]+p["categories"])).lower(),quote=True)}"><time>{p["date"]}</time><div><h2>{link(p["route"],p["title"])}</h2><small>{ESC(" / ".join(p["categories"]))} {" · DRAFT" if p["draft"] else ""}</small></div></article>' for p in rows)+'</div>'
    for p in posts:
        body,toc=render(p["content"])
        tags=" ".join(link("tags/"+slug(t)+"/","#"+t) for t in p["tags"])
        related=[q for q in posts if p["series"] and q["series"]==p["series"] and q is not p]
        article=f'<div class="reading"><article><div class="eyebrow">{ESC(" / ".join(p["categories"]))} {" / DRAFT" if p["draft"] else ""}</div><h1>{ESC(p["title"])}</h1><p class="muted">{p["date"]}</p><div class="prose">{body}</div><div class="tags">{tags}</div>{("<h2>시리즈의 다른 글</h2>"+listposts(related)) if related else ""}</article><aside aria-label="Table of contents"><strong>ON THIS PAGE</strong>{toc}</aside></div>'
        write(out,p["route"]+"index.html",shell(p["title"],article,p["math"]))
    search='<label class="search">Search posts<input id="search" type="search" placeholder="제목, 태그, 카테고리"></label>'
    home='<section class="hero"><div class="eyebrow">RESEARCH / ENGINEERING / NOTES</div><h1>Ideas, experiments,<br>and the details.</h1><p>AI 연구와 시스템 설계, 기술적 의사결정에 대한 기록.</p><div class="actions">'+link("portfolio/","Explore portfolio →")+link("archives/","All posts →")+'</div></section><h2>Latest writing</h2>'+search+listposts(posts)
    write(out,"index.html",shell("Home",home))
    write(out,"archives/index.html",shell("Posts","<h1>Posts</h1>"+search+listposts(posts)))
    for year in sorted({p["date"][:4] for p in posts}):
        write(out,f"archives/{year}/index.html",shell(year,f"<h1>{year}</h1>"+listposts([p for p in posts if p["date"].startswith(year)])))
    for ym in sorted({p["date"][:7] for p in posts}):
        write(out,f"archives/{ym.replace('-', '/')}/index.html",shell(ym,f"<h1>{ym}</h1>"+listposts([p for p in posts if p["date"].startswith(ym)])))
    for field,folder,index in [("tags","tags","tag"),("categories","categories","category")]:
        names=sorted({t for p in posts for t in p[field]})
        overview="<h1>"+field.title()+"</h1><div class='tags'>"+" ".join(link(folder+"/"+slug(t)+"/",t) for t in names)+"</div>"
        for key in (folder,index): write(out,key+"/index.html",shell(field.title(),overview))
        for t in names: write(out,folder+"/"+slug(t)+"/index.html",shell(t,"<h1>"+ESC(t)+"</h1>"+listposts([p for p in posts if t in p[field]])))
    for p in SOURCE.rglob("*"):
        if not p.is_file(): continue
        rel=p.relative_to(SOURCE)
        if any(part.startswith("_") for part in rel.parts) or str(rel) in ("category/index.md","tag/index.md"): continue
        if p.suffix==".md":
            meta,content=parse(p); body,_=render(content)
            title=str(meta.get("title",p.stem))
            write(out,str(rel.with_suffix(".html")),shell(title,f'<article class="prose standalone"><h1>{ESC(title)}</h1>{body}</article>'))
        elif p.suffix==".html":
            _,body=parse(p)
            if args.preview:
                body=re.sub(r"</head\s*>",'<meta name="robots" content="noindex,nofollow"></head>',body,count=1,flags=re.I)
                body=re.sub(r'((?:href|src)=["\'])(/(?!/|dev/))',lambda m:m[1]+"/dev"+m[2],body)
            write(out,str(rel),body)
        else:
            target=out/rel; target.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(p,target)
    shutil.copytree(ROOT/"sitegen"/"assets",out/"assets",dirs_exist_ok=True)
    (out/".nojekyll").touch()
    print(f"Built {len(posts)} posts at {out}")
if __name__=="__main__": main()
