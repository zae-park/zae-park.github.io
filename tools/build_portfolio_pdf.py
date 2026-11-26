"""Build the slide-style PDF portfolio.

1. html: fill tools/portfolio_deck.html with figures taken from the detail pages
   and write source/portfolio/print/index.html (one 16:9 slide per <section>).
2. pdf:  render that page to PDF with headless Edge or Chrome. Run `hexo server`
   first so absolute image paths resolve.

usage:
  python tools/build_portfolio_pdf.py html
  python tools/build_portfolio_pdf.py pdf [--url http://127.0.0.1:4000/portfolio/print/] [--out source/Portfolio_SeongJae_Park.pdf]

Template placeholders:
  {{fig:PAGE:N}}        inner HTML of the Nth figure without an <img> on PAGE (caption removed)
  {{svg:PAGE:CLASS:N}}  the Nth <svg class="CLASS ..."> element on PAGE
PAGE is a path under source/portfolio, e.g. projects/agent or grad/slim-net.
"""
import argparse
import os
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PF = os.path.join(ROOT, 'source', 'portfolio')
TEMPLATE = os.path.join(ROOT, 'tools', 'portfolio_deck.html')
# pages whose <style> blocks carry the rules the reused figures need
STYLE_PAGES = ['projects/agent', 'projects/cdp', 'projects/physionet-2021', 'grad/blended-transfer', 'grad/mri-workflow']


def read_page(page):
    with open(os.path.join(PF, page, 'index.html'), encoding='utf-8') as f:
        return f.read()


def fig(page, n):
    s = read_page(page)
    figs = [m.group(0) for m in re.finditer(r'<figure\b.*?</figure>', s, re.S)]
    f = [x for x in figs if '<img' not in x][int(n)]
    f = re.sub(r'<figcaption>.*?</figcaption>', '', f, flags=re.S)
    return re.sub(r'^<figure[^>]*>|</figure>$', '', f.strip())


def svg(page, cls, n):
    s = read_page(page)
    return re.findall(r'<svg class="' + re.escape(cls) + r'[^"]*".*?</svg>', s, re.S)[int(n)]


DECK_CSS = r'''
@page{size:1280px 720px;margin:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:#dcdad4;font-family:"Noto Sans KR",system-ui,sans-serif;color:#1b1d21;word-break:keep-all;counter-reset:slide}
.deck{display:flex;flex-direction:column;align-items:center;gap:24px;padding:24px 0}
@media print{.deck{display:block;padding:0}body{background:#fff}}
.slide{counter-increment:slide;position:relative;width:1280px;height:720px;box-sizing:border-box;padding:34px 46px 40px;background:#fff;overflow:hidden;display:flex;flex-direction:column;gap:10px;break-after:page;page-break-after:always;font-size:14.2px;line-height:1.5;box-shadow:0 2px 12px rgba(0,0,0,.12)}
@media print{.slide{box-shadow:none}}
.slide::after{content:"Park Seong Jae  |  Portfolio";position:absolute;left:46px;bottom:14px;font-size:11px;color:#9aa0a8}
.slide::before{content:counter(slide);position:absolute;right:46px;bottom:14px;font-size:11px;color:#9aa0a8;font-family:"JetBrains Mono",monospace}
.slide.cover::after,.slide.cover::before,.slide.closing::after,.slide.closing::before{content:none}
/* header */
.s-head{position:relative;padding-left:18px;border-bottom:1px solid #e2e2dc;padding-bottom:8px}
.s-head::before{content:"";position:absolute;left:0;top:2px;width:7px;height:34px;background:#3f4650;border-radius:1px}
.s-no{position:absolute;right:0;top:0;margin:0;font-family:"JetBrains Mono",monospace;font-size:28px;color:#d9661f;line-height:1}
.s-head h2{margin:0;font-size:26px;font-weight:700;letter-spacing:-.02em;line-height:1.3;padding-right:60px}
.s-sub{margin:4px 0 0;font-size:15px;color:#3f4650}
.s-meta{margin:3px 0 0;font-size:12px;color:#7a8088}
.s-meta i{font-style:normal;color:#c9c9c2;margin:0 6px}
/* body */
.s-body{flex:1;min-height:0;display:grid;grid-template-columns:var(--cols,1fr 1fr);gap:30px}
.s-text{min-width:0}
.s-text h4{margin:9px 0 3px;font-size:15px;font-weight:700;color:#1b1d21}
.s-text h4:first-child{margin-top:2px}
.s-text ul{margin:0;padding-left:17px}
.s-text li{margin:1px 0}
.s-text li::marker{color:#9aa0a8}
.s-text b{color:#1b1d21;font-weight:700}
.s-text ul.kv{list-style:none;padding:0}
.s-text ul.kv li{display:grid;grid-template-columns:96px 1fr;gap:8px;padding:3px 0;border-top:1px solid #efefea}
.s-text ul.kv span{font-family:"JetBrains Mono",monospace;font-size:12px;color:#d9661f}
.s-fig{min-width:0;display:flex;flex-direction:column;justify-content:flex-start;gap:12px}
.s-fig.two{justify-content:space-between}
.slide figure{margin:0}
.slide figure img{display:block;max-width:100%;max-height:var(--mh,300px);width:auto;height:auto;margin:0 auto;object-fit:contain}
.slide figcaption{margin-top:4px;font-size:11.5px;color:#6b717a;text-align:center;line-height:1.4}
.slide .svgfig{max-width:var(--mw,100%);margin:0 auto;width:100%}
.slide .svgfig svg{width:100%;height:auto;display:block}
.slide .svgfig .legend2{font-size:11px}
.duo{display:grid;grid-template-columns:1fr 1.45fr;gap:10px;align-items:end}
.s-strip{flex:none}
.s-strip .flow2,.s-strip .flow{margin:0}
.s-strip .fbox,.s-strip .fstep{font-size:12px;padding:7px 10px;line-height:1.4}
.s-strip .fbox b,.s-strip .fstep b{font-size:12.5px}
.s-ref{flex:none;margin:0;font-size:11px;color:#4a6fa5;text-align:right;line-height:1.4}
.s-ref i{font-style:normal;color:#c9c9c2;margin:0 6px}
/* equations */
.eqb{margin:4px 0 6px;padding:2px 12px;background:#fbfbf9;border-left:3px solid #d9661f;border-radius:4px}
.eqb .katex-display{margin:5px 0}
.eqb .katex{font-size:1.02em}
/* small tables */
table.mini{border-collapse:collapse;font-size:12.5px;margin:6px 0 6px;width:100%}
table.mini th{font-weight:500;color:#6b717a;font-size:11.5px;border-bottom:1px solid #d9d9d2;padding:3px 6px;text-align:center}
table.mini td{border-bottom:1px solid #efefea;padding:3px 6px;text-align:center;font-family:"JetBrains Mono",monospace;font-size:12px}
table.mini td:first-child{font-family:"Noto Sans KR",sans-serif;text-align:left;color:#3f4650}
table.mini tr.hi td{font-weight:700;color:#1b1d21}
/* stack list */
dl.stack{margin:2px 0 0}
dl.stack div{display:grid;grid-template-columns:118px 1fr;gap:8px;padding:4px 0;border-top:1px solid #efefea}
dl.stack dt{font-family:"JetBrains Mono",monospace;font-size:12px;color:#d9661f}
dl.stack dd{margin:0;font-size:13px}
/* cover */
.cover{flex-direction:row;padding:0}
.cv-left{position:relative;width:48%;padding:120px 56px 60px 70px;box-sizing:border-box}
.cv-bar{display:block;width:44px;height:8px;background:#d9661f;margin-bottom:26px}
.cv-k{margin:0;font-family:"JetBrains Mono",monospace;font-size:13px;letter-spacing:.16em;color:#7a8088}
.cover h1{margin:12px 0 0;font-size:54px;font-weight:700;letter-spacing:-.02em;line-height:1.1;border-bottom:2px solid #1b1d21;padding-bottom:14px}
.cv-ko{margin:12px 0 0;font-size:20px}
.cv-role{margin:6px 0 0;font-size:16px;color:#d9661f}
.cv-contact{position:absolute;left:70px;bottom:56px;margin:0;font-size:13px;color:#7a8088;line-height:1.7;font-family:"JetBrains Mono",monospace}
.cv-right{width:52%;padding:96px 70px 60px 20px;box-sizing:border-box;display:flex;flex-direction:column;gap:18px}
.cv-grp h3{margin:0 0 6px;font-size:17px}
.cv-grp ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:4px 18px}
.cv-grp li{position:relative;padding:3px 0 3px 12px;font-size:14px;border-left:4px solid #3f4650}
.cv-grp li b{font-family:"JetBrains Mono",monospace;font-size:11px;color:#d9661f;margin-right:7px}
/* publications */
.pubs li{margin:5px 0;font-size:14.5px;line-height:1.5}
.pubs h4{font-size:16px;margin-top:12px}
.pubs i{color:#6b717a}
.bd{display:inline-block;font-size:10.5px;font-weight:700;padding:0 6px;border-radius:4px;background:#fdf0e6;color:#d9661f;margin-right:6px}
/* closing */
.closing{flex-direction:row;align-items:center;padding:0}
.cl-bar{align-self:stretch;width:64px;background:#3f4650;margin:150px 60px 150px 0}
.closing h2{margin:0;font-size:52px;font-weight:700}
.closing p{margin:10px 0 0;font-family:"JetBrains Mono",monospace;font-size:14px;color:#7a8088}
.closing p i{font-style:normal;margin:0 8px;color:#c9c9c2}
'''

KATEX = '''<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css">
<script defer src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"></script>
<script defer src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js" onload="renderMathInElement(document.body,{delimiters:[{left:'$$',right:'$$',display:true}],throwOnError:false})"></script>
'''


def build_html():
    with open(TEMPLATE, encoding='utf-8') as f:
        tpl = f.read()
    tpl = re.sub(r'<!--.*?-->', '', tpl, flags=re.S)
    tpl = re.sub(r'\{\{fig:([^:}]+):(\d+)\}\}', lambda m: fig(m.group(1), m.group(2)), tpl)
    tpl = re.sub(r'\{\{svg:([^:}]+):([^:}]+):(\d+)\}\}', lambda m: svg(m.group(1), m.group(2), m.group(3)), tpl)
    styles = ''
    for page in STYLE_PAGES:
        styles += ''.join(re.findall(r'<style>(.*?)</style>', read_page(page), re.S))
    # reused figures follow the desktop layout; phone-only rules are switched off
    styles = re.sub(r'@media \(min-width:\s*\d+px\)', '@media all', styles)
    styles = re.sub(r'@media \(max-width:\s*\d+px\)', '@media not all', styles)
    head = ('---\nlayout: false\n---\n<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=1320">\n<meta name="robots" content="noindex">\n'
            '<title>Portfolio slides | Park Seong Jae</title>\n'
            '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">\n'
            + KATEX + '<style>' + styles + '</style>\n<style>' + DECK_CSS + '</style>\n</head>\n')
    html = head + '<body>\n<main class="deck">\n' + tpl.strip() + '\n</main>\n</body>\n</html>\n'
    os.makedirs(os.path.join(PF, 'print'), exist_ok=True)
    with open(os.path.join(PF, 'print', 'index.html'), 'w', encoding='utf-8') as f:
        f.write(html)
    print('wrote source/portfolio/print/index.html,', html.count('<section class="slide'), 'slides')


def find_browser():
    for p in [r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
              r'C:\Program Files\Google\Chrome\Application\chrome.exe',
              shutil.which('msedge') or '', shutil.which('google-chrome') or '', shutil.which('chromium') or '']:
        if p and os.path.exists(p):
            return p
    sys.exit('no Edge or Chrome found')


def build_pdf(url, out):
    out = os.path.abspath(out)
    cmd = [find_browser(), '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--window-size=1320,900',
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
