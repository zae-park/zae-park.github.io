"""Build the printable portfolio and render it to PDF.

1. Combine the main page intro, every project page and every graduate study
   page into source/portfolio/print/index.html (one project per PDF page group).
2. Render that page to PDF with headless Edge or Chrome, served by a running
   `hexo server` so absolute image paths resolve.

usage:
  python tools/build_portfolio_pdf.py html
  python tools/build_portfolio_pdf.py pdf  [--url http://localhost:4000/portfolio/print/] [--out source/Portfolio_SeongJae_Park.pdf]
"""
import argparse
import os
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PF = os.path.join(ROOT, 'source', 'portfolio')

PROJECTS = ['agent', 'cdp', 'ad-diffusion', 'ecg-captioning', 'ecg-beat', 'ecg-devices', 'physionet-2021']
STUDIES = ['ct-mar', 'blended-transfer', 'slim-net', 'mri-workflow']


def read(*p):
    with open(os.path.join(PF, *p), encoding='utf-8') as f:
        return f.read()


def section_of(html):
    return re.search(r'<section class="project solo" id="p\d">.*?</section>', html, re.S).group(0)


def absolutize(s, base):
    """Turn page-relative links into absolute ones for /portfolio/print/."""
    def fix(m):
        attr, url = m.group(1), m.group(2)
        if re.match(r'^(https?:|/|#|mailto:)', url):
            return m.group(0)
        parts = base.strip('/').split('/')
        for seg in url.split('/'):
            if seg == '..':
                parts.pop()
            elif seg not in ('', '.'):
                parts.append(seg)
        out = '/' + '/'.join(parts) + ('/' if url.endswith('/') else '')
        return f'{attr}="{out}"'
    return re.sub(r'\b(src|href)="([^"]*)"', fix, s)


def strip_tags(x):
    return re.sub(r'<[^>]+>', '', x).strip()


PRINT_CSS = '''
/* ---------- print layout ---------- */
@page{size:A4 landscape;margin:11mm 14mm 13mm}
@page{@bottom-right{content:counter(page);font:8.5pt "Noto Sans KR",sans-serif;color:#9aa0a8}}
@page{@bottom-left{content:"Park Seong Jae  |  Portfolio";font:8.5pt "Noto Sans KR",sans-serif;color:#9aa0a8}}
@page cover{@bottom-left{content:none}@bottom-right{content:none}}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-size:13.5px;line-height:1.68;background:#fff}
.wrap{max-width:none;padding:0}
.toplinks,.pager,footer,#lb,.back{display:none!important}
section.project{break-before:page;margin-top:0;padding-top:0}
.project .ph{margin-bottom:14px}
h3{break-after:avoid;margin-top:16px;margin-bottom:6px}
p,li{orphans:3;widows:3}
figure,.flow,.flow2,.diagram,.chartfig,.pair,.duo,.refs,.eq,tr{break-inside:avoid}
figure img{max-height:80mm;width:auto;max-width:100%;margin:0 auto}
.chartfig svg{max-height:85mm}
.idgfig{max-width:440px!important}
.refs{max-width:none}
a{text-decoration:none}
.part{break-before:page;display:flex;flex-direction:column;justify-content:center;min-height:170mm}
.part p.k{margin:0;font-family:"JetBrains Mono",monospace;font-size:12px;letter-spacing:.14em;color:var(--accent)}
.part h2{margin:6px 0 10px;font-size:34px;letter-spacing:-.02em}
.part p.d{max-width:760px;color:var(--muted);font-size:15px;margin:0}

/* ---------- cover ---------- */
.cover{page:cover;min-height:180mm;display:grid;grid-template-rows:auto 1fr auto;gap:16px}
.cover .kick{margin:0;font-family:"JetBrains Mono",monospace;font-size:12px;letter-spacing:.16em;color:var(--accent)}
.cover h1{margin:4px 0 2px;font-size:46px;font-weight:900;letter-spacing:-.04em;line-height:1.1}
.cover .role{margin:0;color:var(--accent);font-weight:500;font-size:16px}
.cover .grid{display:grid;grid-template-columns:1.15fr .85fr;gap:34px;align-items:start}
.cover .intro p{margin:0 0 9px;font-size:14.5px;line-height:1.78}
.cover .contact{margin-top:10px;font-size:12.5px;color:var(--muted)}
.cover .contact span{margin-right:14px}
.cover dl{margin:0;border-top:1px solid var(--line)}
.cover dl div{display:grid;grid-template-columns:112px 1fr;gap:8px;padding:7px 0;border-bottom:1px solid var(--line);align-items:baseline}
.cover dt{font-family:"JetBrains Mono",monospace;font-size:11px;color:var(--accent)}
.cover dd{margin:0;display:flex;flex-wrap:wrap;gap:4px}
.cover dd span{font-family:"JetBrains Mono",monospace;font-size:11px;padding:1px 7px;border-radius:5px;background:var(--tag);color:var(--text)}
.cover .tl{display:grid;grid-template-columns:repeat(5,1fr);border-top:2px solid var(--text)}
.cover .tl div{padding:9px 12px 4px;border-right:1px solid var(--line)}
.cover .tl div:first-child{padding-left:0}
.cover .tl div:last-child{border-right:0}
.cover .tl .yr{font-family:"JetBrains Mono",monospace;font-size:11px;color:var(--accent)}
.cover .tl h4{margin:2px 0 0;font-size:14px}
.cover .tl .rl{margin:0 0 3px;font-size:11.5px;color:var(--muted)}
.cover .tl p{margin:0;font-size:12px;line-height:1.55}

/* ---------- contents ---------- */
.toc{break-before:page}
.toc h2{font-size:26px;margin:0 0 14px}
.toc ol{list-style:none;margin:0;padding:0;columns:2;column-gap:36px}
.toc li{break-inside:avoid;padding:10px 0;border-top:1px solid var(--line)}
.toc .no{font-family:"JetBrains Mono",monospace;color:var(--accent);font-size:12px;margin-right:8px}
.toc .t{font-weight:700;font-size:14.5px}
.toc .m{display:block;font-size:12px;color:var(--muted);margin-top:2px}
.toc .grp{column-span:all;font-family:"JetBrains Mono",monospace;font-size:11px;letter-spacing:.12em;color:var(--muted);border:0;padding:14px 0 2px}

/* ---------- publications ---------- */
.rec{break-before:page}
.rec h2{font-size:26px;margin:0 0 12px}
.rec .cols{display:grid;grid-template-columns:1.3fr 1fr;gap:30px}
.rec h3{font-size:14px;margin:14px 0 4px;color:var(--accent)}
.rec h3:first-child{margin-top:0}
.rec ul{list-style:none;margin:0;padding:0}
.rec li{padding:6px 0;border-top:1px solid var(--line);font-size:12.5px;line-height:1.5}
.rec .b{display:inline-block;font-size:10px;font-weight:700;padding:0 6px;border-radius:4px;background:var(--accent-soft);color:var(--accent);margin-right:6px}
.rec .v{display:block;font-size:11.5px;color:var(--muted)}
'''


def build_html():
    main = read('index.html')
    head = read('projects', 'agent', 'index.html')
    head = head[:head.index('<body>')]
    head = re.sub(r'<title>.*?</title>', '<title>Portfolio (print) | Park Seong Jae</title>', head, count=1)
    head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="박성재 포트폴리오 인쇄용 전체 페이지">', head, count=1)
    head = head.replace('<meta name="viewport"', '<meta name="robots" content="noindex">\n<meta name="viewport"', 1)
    grad_head = read('grad', 'ct-mar', 'index.html')
    # graduate pages carry a few extra rules (charts, strips); merge their style block
    gstyle = re.search(r'<style>(.*?)</style>', grad_head, re.S).group(1)
    head = head.replace('</style>', '</style>\n<style>' + gstyle + '</style>\n<style>' + PRINT_CSS + '</style>', 1)
    # print uses the desktop layout however the browser measures the page:
    # turn min-width queries on and max-width (phone) queries off
    head = re.sub(r'@media \(min-width:\s*\d+px\)', '@media all', head)
    head = re.sub(r'@media \(max-width:\s*\d+px\)', '@media not all', head)

    intro = re.search(r'<div class="intro">(.*?)<div class="links">', main, re.S).group(1)
    paras = re.findall(r'<p>(.*?)</p>', intro, re.S)
    role = re.search(r'<p class="role">(.*?)</p>', intro).group(1)
    areas = re.search(r'<dl class="areas"[^>]*>(.*?)</dl>', main, re.S).group(1)
    tl = re.findall(r'<div class="tl[^"]*"><span class="yr">(.*?)</span><h3>(.*?)</h3><p class="rl">(.*?)</p><p>(.*?)</p></div>', main)

    cover = '<section class="cover">\n<div><p class="kick">AI RESEARCHER  |  PORTFOLIO</p><h1>박성재</h1><p class="role">' + role + '</p></div>\n'
    cover += '<div class="grid"><div class="intro">' + ''.join(f'<p>{p}</p>' for p in paras)
    cover += '<p class="contact"><span>Web zae-park.github.io/portfolio</span><span>GitHub github.com/zae-park</span></p></div>'
    cover += '<dl>' + areas + '</dl></div>\n'
    cover += '<div class="tl">' + ''.join(f'<div><span class="yr">{y}</span><h4>{h}</h4><p class="rl">{r}</p><p>{d}</p></div>' for y, h, r, d in tl) + '</div>\n</section>\n'

    toc = '<section class="toc"><h2>목차</h2><ol>'
    body = ''
    toc += '<li class="grp">PROJECTS</li>'
    for i, slug in enumerate(PROJECTS, 1):
        page = read('projects', slug, 'index.html')
        sec = absolutize(section_of(page), f'/portfolio/projects/{slug}/')
        sec = re.sub(r'<p class="ph-no">PROJECT \d+', f'<p class="ph-no">PROJECT {i:02d}', sec, count=1)
        title = strip_tags(re.search(r'<h2>(.*?)</h2>', sec).group(1))
        meta = strip_tags(re.search(r'<p class="ph-meta">(.*?)</p>', sec, re.S).group(1))
        toc += f'<li><span class="no">{i:02d}</span><span class="t">{title}</span><span class="m">{meta}</span></li>'
        body += sec + '\n\n'
    toc += '<li class="grp">GRADUATE RESEARCH</li>'
    body += ('<section class="part"><p class="k">GRADUATE RESEARCH</p><h2>석사 연구</h2>'
             '<p class="d">광운대학교 대학원 전기공학과 의료영상 연구실 (지도교수 안창범), 2019.03 ~ 2021.02. '
             '학위논문: 압축센싱 심장 자기공명영상의 재구성을 위한 혼합 전이학습</p></section>\n\n')
    for i, slug in enumerate(STUDIES, 1):
        page = read('grad', slug, 'index.html')
        sec = absolutize(section_of(page), f'/portfolio/grad/{slug}/')
        title = strip_tags(re.search(r'<h2>(.*?)</h2>', sec).group(1))
        meta = strip_tags(re.search(r'<p class="ph-meta">(.*?)</p>', sec, re.S).group(1))
        toc += f'<li><span class="no">R{i:02d}</span><span class="t">{title}</span><span class="m">{meta}</span></li>'
        body += sec + '\n\n'
    toc += '<li class="grp">PUBLICATIONS, AWARDS, PATENTS</li></ol></section>\n'

    rec = re.search(r'<section class="record"[^>]*>(.*?)</section>', main, re.S).group(1)
    groups = re.findall(r'<h3 class="rh">(.*?)</h3>\s*<ul class="rlist">(.*?)</ul>', rec, re.S)
    col = {'논문': 0, '학회 발표': 0}
    left = right = ''
    for name, items in groups:
        items = items.replace('class="badge"', 'class="b"')
        block = f'<h3>{name}</h3><ul>{items}</ul>'
        if col.get(name, 1) == 0:
            left += block
        else:
            right += block
    pubs = f'<section class="rec"><h2>논문, 수상, 특허</h2><div class="cols"><div>{left}</div><div>{right}</div></div></section>\n'

    html = head + '<body>\n<div class="wrap">\n' + cover + toc + body + pubs + '</div>\n</body>\n</html>\n'
    os.makedirs(os.path.join(PF, 'print'), exist_ok=True)
    with open(os.path.join(PF, 'print', 'index.html'), 'w', encoding='utf-8') as f:
        f.write(html)
    print('wrote source/portfolio/print/index.html')


def find_browser():
    for p in [r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
              r'C:\Program Files\Google\Chrome\Application\chrome.exe',
              shutil.which('msedge') or '', shutil.which('google-chrome') or '', shutil.which('chromium') or '']:
        if p and os.path.exists(p):
            return p
    sys.exit('no Edge or Chrome found')


def build_pdf(url, out):
    out = os.path.abspath(out)
    cmd = [find_browser(), '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--window-size=1280,900',
           '--run-all-compositor-stages-before-draw', '--virtual-time-budget=20000',
           f'--print-to-pdf={out}', url]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=180)
    print('wrote', out, os.path.getsize(out), 'bytes')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('step', choices=['html', 'pdf'])
    ap.add_argument('--url', default='http://127.0.0.1:4000/portfolio/print/')
    ap.add_argument('--out', default=os.path.join(ROOT, 'source', 'Portfolio_SeongJae_Park.pdf'))
    a = ap.parse_args()
    build_html() if a.step == 'html' else build_pdf(a.url, a.out)
