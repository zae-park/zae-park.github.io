from pathlib import Path
from html import escape
from math import ceil, log
R=Path(__file__).parent
INK="#213749"; SUB="#52687b"; BLUE="#3777a2"; GREEN="#39836d"; AMBER="#b57b32"; PALE="#eaf3fa"; SAGE="#e8f4ef"; CREAM="#fbf1e0"; GRID="#c6d3dc"
class Figure:
 def __init__(self,w,h):
  self.w=w; self.h=h
  self.a=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img"><title>Portfolio technical figure</title><defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L6 3.5 L0 7" stroke="{SUB}" stroke-width="1.1" fill="none"/></marker></defs><rect width="100%" height="100%" fill="#fff"/>']
 def text(self,x,y,t,size=13,b=False,c=INK,anchor="start"):
  self.a.append(f'<text x="{x}" y="{y}" font-family="Noto Sans CJK KR, sans-serif" font-size="{size}" font-weight="{700 if b else 400}" fill="{c}" text-anchor="{anchor}">{escape(t)}</text>')
 def rect(self,x,y,w,h,fill,stroke="none",r=4):
  self.a.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}"/>')
 def path(self,d,stroke=SUB,arrow=False,dash=False,width=1.3):
  self.a.append(f'<path d="{d}" stroke="{stroke}" stroke-width="{width}" fill="none"'+(' marker-end="url(#arrow)"' if arrow else '')+(' stroke-dasharray="4 3"' if dash else '')+'/>')
 def circle(self,x,y,r,c):
  self.a.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>')
 def save(self,n):
  (R/n).write_text("\n".join(self.a+["</svg>"])+"\n")
 def block(self,x,y,w,h,t,sub="",stroke=BLUE,fill=PALE,fs=15):
  self.rect(x,y,w,h,fill,stroke,5)
  self.text(x+w/2,y+h/2+(5 if not sub else -1),t,fs,True,stroke,"middle")
  if sub:self.text(x+w/2,y+h/2+18,sub,12 if self.w>350 else 10.5,False,INK,"middle")
SHADES=["#dbe6ed","#90b7cf","#5791b6","#b6cddb","#e3edf2","#82a9c1"]
ROWS=[[0,1,2,3,4,5,0,1,2,3,4,5],[3,0,5,0,1,2,3,4,5,0,1,2],[0,1,2,3,4,5,0,1,2,3,4,5]]
def architecture(w,mobile=False):
 h=470 if mobile else 574
 f=Figure(w,h)
 cx=w/2
 # Same layout as owner capture: three Page vectors, token sequence, encoder, two heads.
 cell=14 if mobile else 23; gap=4 if mobile else 5
 vx=83 if mobile else 218; vy=20 if mobile else 32; rowgap=35 if mobile else 47; ch=19 if mobile else 29
 for i,row in enumerate(ROWS):
  yy=vy+i*rowgap
  f.text(vx-12,yy+ch*.72,f"Page {i+1}",12 if mobile else 15,False,INK,"end")
  for j,n in enumerate(row):f.rect(vx+j*(cell+gap),yy,cell,ch,SHADES[n],r=3)
 f.text(vx,vy+2*rowgap+ch+20,"Page-level behavior vector",12 if mobile else 15)
 start=vy+2*rowgap+ch+26
 token_y=167 if mobile else 232
 f.path(f"M{cx} {start} V{token_y-9}",arrow=True)
 tw=69 if mobile else 126; tg=8 if mobile else 14; tx=(w-4*tw-3*tg)/2; th=34 if mobile else 45
 for i,(t,s,c) in enumerate([("CLS",GREEN,SAGE),("P1",BLUE,PALE),("MASK",AMBER,CREAM),("P3",BLUE,PALE)]):
  f.block(tx+i*(tw+tg),token_y,tw,th,t,stroke=s,fill=c,fs=13 if mobile else 16)
 enc_y=223 if mobile else 309; enc_h=49 if mobile else 62
 f.path(f"M{cx} {token_y+th} V{enc_y}")
 f.text(cx+10,enc_y-6,"+ Time-aware PE",10.5 if mobile else 13,False,SUB)
 f.block(tx,enc_y,4*tw+3*tg,enc_h,"Transformer Encoder",fs=16 if mobile else 21)
 heads_y=307 if mobile else 411; heads_h=53 if mobile else 65; hw=149 if mobile else 262; hx=16 if mobile else 66
 x1=hx+hw/2;x2=w-hx-hw/2
 f.path(f"M{cx} {enc_y+enc_h} V{heads_y-16} H{x1} V{heads_y}")
 f.path(f"M{cx} {heads_y-16} H{x2} V{heads_y}")
 f.block(hx,heads_y,hw,heads_h,"Token Head","Masked Vector 복원",AMBER,CREAM,14 if mobile else 18)
 f.block(w-hx-hw,heads_y,hw,heads_h,"CLS Head","4종 분류 과제",GREEN,SAGE,14 if mobile else 18)
 f.text(cx,heads_y+heads_h+32 if mobile else heads_y+heads_h+35,"학습된 CLS 표현 → Session Embedding",13 if mobile else 17,True,INK,"middle")
 f.text(cx,heads_y+heads_h+53 if mobile else heads_y+heads_h+60,"HDBSCAN, Silhouette Score로 표현 품질 평가",10.5 if mobile else 14,False,SUB,"middle")
 f.text(cx,h-17,"벡터의 칸 수와 색상은 설명용",10 if mobile else 12,False,SUB,"middle")
 return f
# same block-diagonal comparison mask as the provided figure, with reordered row/column IDs
D1=[1,2,3,4,5,6,7,8];D2=[1,8,3,7,5,6,2,4]
def pairs(d):return {tuple(sorted(d[i:i+2])) for i in range(0,8,2)}
assert len(pairs(D2)-pairs(D1))==3
def matrix(f,x,y,s,ids,lab):
 step=s/8; f.text(x+s/2,y-29,lab,15 if f.w>350 else 12,True,INK,"middle")
 for i,a in enumerate(ids):
  f.text(x+(i+.5)*step,y-8,str(a),12 if f.w>350 else 10,False,SUB,"middle")
  f.text(x-7,y+(i+.69)*step,str(a),12 if f.w>350 else 10,False,SUB,"end")
 for i in range(8):
  for j in range(8):
   f.rect(x+j*step,y+i*step,step,step,"#86b2ce" if i//2==j//2 else "#f5f8fa",GRID,0)
def cdp(w,mobile=False):
 h=264 if mobile else 382; f=Figure(w,h);cx=w/2
 f.text(cx,23 if mobile else 28,"Partitioned DBSCAN의 핵심 구조",14 if mobile else 19,True,INK,"middle")
 s=116 if mobile else 216; y=78 if mobile else 88; x1=24 if mobile else 68; x2=w-x1-s
 matrix(f,x1,y,s,D1,"Day 1");matrix(f,x2,y,s,D2,"Day 2")
 f.text(cx,y+s/2-12,"Shuffle",11 if mobile else 14,False,INK,"middle")
 f.path(f"M{x1+s+5} {y+s/2+2} H{x2-17}",arrow=True)
 ly=y+s+20
 f.rect(x1,ly-10,12,12,"#86b2ce",r=0);f.text(x1+18,ly,"파티션 내부 비교 영역",11 if mobile else 13)
 f.text(cx,ly+22,"새로운 파티션 구성으로 추가 매칭 후보 탐색",11.5 if mobile else 15,True,INK,"middle")
 f.text(cx,ly+40,"Day 2에서 새 비교쌍: 1–8, 3–7, 2–4",10 if mobile else 13,False,SUB,"middle")
 return f
def feature(w,mobile=False):
 h=294 if mobile else 300;f=Figure(w,h)
 f.text(16,25,"Page 안의 Event와 Parameter",15 if mobile else 18,True)
 f.text(16,45,"Session → Page → Event → Parameter",11 if mobile else 13,False,SUB)
 x=16; right=w-16
 cols=[x,x+82,x+177] if mobile else [x,x+164,x+390]
 labels=["Event","대상 / 요소","Parameter 예시"]
 for a,b in zip(cols,labels):f.text(a,76,b,12 if mobile else 14,True)
 f.path(f"M{x} 84 H{right}",GRID)
 for i,row in enumerate([("View","상품 상세","상품 유형"),("Click","버튼","UI 요소"),("Scroll","페이지","스크롤 위치")]):
  yy=106+i*30
  for j,t in enumerate(row):f.text(cols[j],yy,t,11.5 if mobile else 14,False,INK)
  f.path(f"M{x} {yy+9} H{right}",GRID,width=.8)
 f.path(f"M{w/2} 180 V196",arrow=True)
 groups=[("Event 통계",BLUE),("대상 / 요소",GREEN),("Parameter 특징","#8066a6")]
 gap=9; gw=(w-32-2*gap)/3; cw=(gw-3*3)/4
 for i,(lab,c) in enumerate(groups):
  xx=16+i*(gw+gap)
  f.text(xx+gw/2,216,lab,11 if mobile else 13,True,c,"middle")
  for j in range(4):f.rect(xx+j*(cw+3),225,cw,21,c if j in (0,2) else "#dce7ee",r=2)
 f.text(w/2,264,"Page-level behavior vector",12 if mobile else 14,True,INK,"middle")
 f.text(w/2,h-10,"개념 예시, 실제 필드 및 벡터 차원 아님",10 if mobile else 12,False,SUB,"middle")
 return f
def convergence(w,mobile=False):
 h=263 if mobile else 330;f=Figure(w,h);x=42 if mobile else 58;y=65 if mobile else 77;pw=w-x-18;ph=132 if mobile else 185
 f.text(14,22,"반복 횟수에 따른 비교 기회 누적",14 if mobile else 17,True)
 f.text(14,41,"100개 기록, 균등 독립 무작위 재분할 (이론값)",10.5 if mobile else 13,False,SUB)
 for p in (0,.25,.5,.75,1):
  yy=y+ph*(1-p);f.path(f"M{x} {yy} H{x+pw}",GRID,width=.8);f.text(x-7,yy+3.5,f"{p*100:.0f}%",10 if mobile else 12,False,SUB,"end")
 for rr in (0,10,20,30,40,50,60):f.text(x+rr*pw/60,y+ph+15,str(rr),10 if mobile else 12,False,SUB,"middle")
 f.path(f"M{x} {y} V{y+ph} H{x+pw}",SUB,width=1)
 for i,(m,c) in enumerate([(5,BLUE),(10,GREEN),(20,AMBER)]):
  lx=15+i*(103 if mobile else 113); ly=55 if mobile else 62
  f.path(f"M{lx} {ly-3} h15",c,width=2);f.text(lx+20,ly,f"m = {m}",10.5 if mobile else 13,True,c)
  p=(m-1)/99
  pts=[(x+pw*r/60,y+ph*(1-p)**r) for r in range(61)]
  f.path("M"+" L".join(f"{a:.2f} {b:.2f}" for a,b in pts),c,width=2.1)
  r=ceil(log(.1)/log(1-p));f.circle(x+pw*r/60,y+ph*(1-p)**r,3,c)
 f.path(f"M{x} {y+ph*.1} H{x+pw}",SUB,dash=True,width=.9)
 f.text(w/2,y+ph+32,"독립 재분할 회차",10.5 if mobile else 13,True,INK,"middle")
 f.text(w/2,y+ph+47,"90% 도달: m=5 (56회), m=10 (25회), m=20 (11회)",10 if mobile else 13,True,INK,"middle")
 f.text(w/2,h-5,"실제 병합률, 군집 정확도, 실행 시간 측정값 아님",10 if mobile else 12,False,SUB,"middle")
 return f
for w in (720,350):
 for name,fun in [("lbm",architecture),("lbm-features",feature),("cdp",cdp),("cdp-convergence",convergence)]:
  fun(w,w==350).save(name+("-mobile" if w==350 else "")+".svg")
