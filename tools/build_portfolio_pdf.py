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
body{margin:0;background:#d6d6d6;font-family:"Noto Sans KR","Malgun Gothic",Arial,sans-serif;color:#222;word-break:keep-all;counter-reset:slide}
.deck{display:flex;flex-direction:column;align-items:center;gap:20px;padding:20px 0}
@media print{.deck{display:block;padding:0}body{background:#fff}}
.slide{counter-increment:slide;position:relative;width:1280px;height:720px;box-sizing:border-box;padding:24px 34px 22px;background:#fff;overflow:hidden;display:flex;flex-direction:column;gap:8px;break-after:page;page-break-after:always;font-size:14.5px;line-height:1.48}
.slide::before{content:counter(slide);position:absolute;right:16px;bottom:8px;font-size:10px;color:#999}
.slide.cover::before,.slide.closing::before{content:none}
/* header: dark bar + title, as in the original deck */
.s-head{position:relative;padding-left:16px}
.s-head::before{content:"";position:absolute;left:0;top:3px;width:7px;height:30px;background:#444b55}
.s-head h2{margin:0;font-size:25px;font-weight:700;line-height:1.3}
.s-sub{margin:2px 0 0;font-size:15px;color:#333}
.s-meta{margin:1px 0 0;font-size:12px;color:#888}
.s-meta i{font-style:normal;margin:0 5px;color:#bbb}
/* body */
.s-body{flex:1;min-height:0;display:grid;grid-template-columns:var(--cols,1fr 1fr);gap:22px}
.s-text{min-width:0}
.s-text h4{margin:.5em 0 .1em;font-size:1.07em;font-weight:700;color:#111}
.s-text h4:first-child{margin-top:0}
.s-text ul{margin:0;padding-left:16px}
.s-text li{margin:.12em 0}
.s-text li::marker{color:#666}
.s-text b{font-weight:700;color:#000}
.s-text ul.kv{list-style:none;padding:0}
.s-text ul.kv li{display:grid;grid-template-columns:88px 1fr;gap:6px;padding:1px 0}
.s-text ul.kv span{font-weight:700;color:#555}
.s-text figure{margin:4px 0}
.s-text figure img{display:block;max-width:100%;max-height:230px;width:auto;margin:0 auto}
/* figures fill the right column */
.s-fig{min-width:0;min-height:0;display:flex;flex-direction:column;gap:6px}
.s-fig > figure{flex:var(--g,1) 1 0;min-height:0;display:flex;flex-direction:column;margin:0}
.s-fig > figure > img{flex:1 1 0;min-height:0;width:100%;object-fit:contain;display:block}
.s-fig > figure.svgfig{flex:var(--g,250) 1 0}
.s-fig > figure.svgfig > svg{flex:1 1 0;min-height:0;width:100%;height:100%}
.s-fig > figure.svgfig > .legend2{flex:none}
.s-fig > .svgfig:not(figure){flex:250 1 0;min-height:0;display:flex}
.s-fig > .svgfig:not(figure) > svg{flex:1;min-height:0;height:100%}
.slide figure{margin:0}
.slide figcaption{flex:none;margin-top:2px;font-size:11.5px;color:#666;text-align:center;line-height:1.35}
.slide .svgfig svg{width:100%;height:auto;display:block}
.slide .svgfig .legend2{font-size:11px;margin:0 0 2px}
.s-fig .svgfig + .svgfig{margin-top:4px}
.duo{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1.45fr;gap:8px}
.duo figure{min-height:0;display:flex;flex-direction:column}
.duo img{flex:1;min-height:0;width:100%;object-fit:contain}
/* strip diagrams: plain boxes */
.s-strip{flex:none}
.s-strip.img img{display:block;width:100%;max-height:170px;object-fit:contain}
.s-strip .flow2,.s-strip .flow{margin:0;gap:10px}
.slide .fbox,.slide .fstep{border:1px solid #999!important;border-radius:0!important;background:#fff!important;box-shadow:none!important;font-size:12px;padding:5px 8px;line-height:1.38}
.slide .fbox.hi{background:#f1f1f1!important}
.slide .fbox b,.slide .fstep b{font-size:12.5px;color:#111}
.slide .fbox span,.slide .fstep ol{color:#444}
.slide .fbox:not(:last-child)::after{border-left-color:#777!important}
.slide .chips i{border-radius:0;background:#f1f1f1;border:0;color:#333}
.slide .fend{color:#333}
/* matching diagram in grayscale */
.slide .idg .e{stroke:#666;opacity:1}
.slide .idg .rb{fill:#fff;stroke:#999}
.slide .idg .rt{fill:#111}
.slide .idg .rs{fill:#666}
.slide .idg .lb,.slide .idg .lb0{fill:#eee;stroke:none}
.slide .idg .lt,.slide .idg .lt0{fill:#222;font-family:inherit}
.slide .idg .cn{fill:#444b55}
.s-ref{flex:none;margin:0;font-size:11px;color:#2a5db0;text-align:right;line-height:1.35}
.s-ref i{font-style:normal;margin:0 5px;color:#bbb}
/* equations: inline like the original slides */
.eqb{margin:1px 0 3px;text-align:center}
.eqb .katex-display{margin:2px 0}
.eqb .katex{font-size:1.0em}
/* tables */
table.mini{border-collapse:collapse;font-size:12.5px;margin:3px 0;width:100%}
table.mini th{font-weight:700;color:#333;border-top:1.5px solid #333;border-bottom:1px solid #333;padding:2px 5px;text-align:center}
table.mini td{border-bottom:1px solid #ddd;padding:2px 5px;text-align:center}
table.mini tr:last-child td{border-bottom:1.5px solid #333}
table.mini td:first-child{text-align:left}
table.mini tr.hi td{font-weight:700}
/* stack list */
dl.stack{margin:0}
dl.stack div{display:grid;grid-template-columns:110px 1fr;gap:6px;padding:1px 0}
dl.stack dt{font-weight:700;color:#555}
dl.stack dd{margin:0}
/* cover */
.cover{flex-direction:row;padding:0}
.cv-left{position:relative;width:46%;padding:150px 40px 50px 64px;box-sizing:border-box}
.cv-bar{display:block;width:44px;height:8px;background:#e07a2e;margin-bottom:30px}
.cover h1{margin:0;font-size:52px;font-weight:700;line-height:1.1;border-bottom:2px solid #222;padding-bottom:14px}
.cv-ko{margin:12px 0 0;font-size:20px}
.cv-role{margin:4px 0 0;font-size:16px;color:#444}
.cv-contact{position:absolute;left:64px;bottom:44px;margin:0;font-size:13px;color:#777;line-height:1.6}
.cv-right{width:54%;padding:120px 56px 50px 10px;box-sizing:border-box;display:flex;flex-direction:column;gap:16px}
.cv-grp h3{margin:0 0 6px;font-size:17px}
.cv-grp ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:5px 16px}
.cv-grp li{padding:2px 0 2px 10px;font-size:14.5px;border-left:5px solid #444b55}
/* publications */
.pubs li{margin:3px 0;font-size:14.5px;line-height:1.45}
.pubs h4{font-size:16px;margin-top:10px}
.pubs i{color:#555}
/* closing */
.closing{flex-direction:row;align-items:center;padding:0}
.cl-bar{align-self:stretch;width:60px;background:#444b55;margin:160px 56px 160px 0}
.closing h2{margin:0;font-size:50px;font-weight:700}
.closing p{margin:8px 0 0;font-size:14px;color:#777}
.closing p i{font-style:normal;margin:0 8px;color:#bbb}
'''

FIT_JS = """<script>
// Remove empty space: on text + figure slides, narrow the text column until the text
// fills its height (the figure column gets the rest), then grow the font to close any gap.
function colBottom(col){ var b = 0; Array.prototype.forEach.call(col.children, function(e){ b = Math.max(b, e.getBoundingClientRect().bottom); }); return b; }
function fits(col, body){ return colBottom(col) <= body.getBoundingClientRect().bottom - 2; }
function growFont(col, body, lo, hi){
  col.style.fontSize = lo + 'px';
  if (!fits(col, body)) return;
  for (var k = 0; k < 9; k++){ var m = (lo + hi) / 2; col.style.fontSize = m + 'px'; if (fits(col, body)) lo = m; else hi = m; }
  col.style.fontSize = lo + 'px';
}
function fitSlides(){
  document.querySelectorAll('.slide .s-body').forEach(function(body){
    var cols = Array.prototype.slice.call(body.children);
    if (cols.length === 2 && cols[0].classList.contains('s-text') && cols[1].classList.contains('s-fig')){
      var t = cols[0]; t.style.fontSize = '15px';
      var lo = 0.33, hi = 0.62;
      for (var k = 0; k < 10; k++){ var f = (lo + hi) / 2; body.style.gridTemplateColumns = f + 'fr ' + (1 - f) + 'fr'; if (fits(t, body)) hi = f; else lo = f; }
      body.style.gridTemplateColumns = hi + 'fr ' + (1 - hi) + 'fr';
      growFont(t, body, 15, 16.5);
    } else {
      cols.forEach(function(c){ if (c.classList.contains('s-text')) growFont(c, body, 14.5, 17); });
    }
  });
}
window.addEventListener('load', function(){ setTimeout(fitSlides, 600); });
</script>
"""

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
            '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap" rel="stylesheet">\n'
            + KATEX + '<style>' + styles + '</style>\n<style>' + DECK_CSS + '</style>\n</head>\n')
    html = head + '<body>\n<main class="deck">\n' + tpl.strip() + '\n</main>\n' + FIT_JS + '</body>\n</html>\n'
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
