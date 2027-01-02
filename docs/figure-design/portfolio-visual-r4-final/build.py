from pathlib import Path
from html import escape
import re
R=Path(__file__).parent
REF=R.parent/'portfolio-visual-r4-reference'
LAZY=R.parent/'portfolio-visual-r4-lazy'
INK="#213749"; SUB="#52687b"; LINE="#d6e1e8"

def inner(path,x,y,tag,scale=1):
 s=path.read_text()
 # retain the vector marks exactly, with a separate marker ID for each embedded component.
 s=s[s.index('>')+1:s.rindex('</svg>')]
 s=re.sub(r'<title>.*?</title>','',s)
 s=re.sub(r'<rect width="100%" height="100%" fill="#fff"/>','',s)
 s=s.replace('id="arrow"',f'id="{tag}-arrow"').replace('url(#arrow)',f'url(#{tag}-arrow)')
 return f'<g transform="translate({x} {y}) scale({scale})">{s}</g>'
def text(x,y,content,n=12,b=False,c=INK,anchor="start"):
 return f'<text x="{x}" y="{y}" font-family="Noto Sans CJK KR, sans-serif" font-size="{n}" font-weight="{700 if b else 400}" fill="{c}" text-anchor="{anchor}">{escape(content)}</text>'
def line(x,y,x2,y2):
 return f'<path d="M{x} {y} L{x2} {y2}" fill="none" stroke="{LINE}" stroke-width="1"/>'
def write(name,w,h,title,parts):
 (R/name).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img"><title>{escape(title)}</title><rect width="100%" height="100%" fill="#fff"/>\n'+"\n".join(parts)+"\n</svg>\n")

# LBM: use exact 350px component geometry so each column remains readable.
def nlp(y):
 return [
 text(16,y,"자연어 처리와의 개념적 대응",13,True),
 text(16,y+24,"상품을 클릭했다 → 상품 / 클릭",12,False,INK),
 text(16,y+44,"조사 정리 및 의미 단위 토큰화",11,False,SUB),
 text(16,y+64,"Page 내 Event/Parameter → 행동 특징",11,False,SUB),
 text(16,y+83,"동일한 NLP 토크나이저를 쓰는 것은 아님",10.5,False,SUB)
 ]
left=[inner(REF/'lbm-features-mobile.svg',0,0,'feat'),*nlp(320)]
right=[text(16,25,"Transformer 기반 행동 표현 학습",15,True),inner(REF/'lbm-mobile.svg',0,38,'arch')]
write("lbm-final.svg",720,510,"LBM: Page Vector와 행동 표현 학습",[
 *left,line(359,15,359,493),
 f'<g transform="translate(370 0)">{"".join(right)}</g>'
 ])
write("lbm-final-mobile.svg",350,930,"LBM: Page Vector와 행동 표현 학습",[
 *left,line(14,424,336,424),
 f'<g transform="translate(0 422)">{"".join(right)}</g>'
 ])
# CDP: original matrix is primary. Use exact mobile curve/weight panels; 720px displays both peers.
write("cdp-final.svg",720,660,"CDP: 확률적 증분 군집화",[
 inner(REF/'cdp.svg',0,0,'matrix'),line(14,391,706,391),
 inner(REF/'cdp-convergence-mobile.svg',0,397,'curve'),
 line(359,400,359,650),
 inner(LAZY/'cdp-weights-mobile.svg',370,397,'weights')
 ])
write("cdp-final-mobile.svg",350,810,"CDP: 확률적 증분 군집화",[
 inner(REF/'cdp-mobile.svg',0,0,'matrix'),line(14,274,336,274),
 inner(REF/'cdp-convergence-mobile.svg',0,282,'curve'),
 line(14,552,336,552),inner(LAZY/'cdp-weights-mobile.svg',0,558,'weights')
 ])
