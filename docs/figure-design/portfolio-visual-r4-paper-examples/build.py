"""Original reference artwork for #19, stdlib only. Run python generate.py."""
from pathlib import Path
from math import sin, exp, sqrt
from html import escape
import json, hashlib
D=Path(__file__).resolve().parent
W=720
ink='#24394b'; muted='#526b7d'; blue='#245d99'; green='#087c67'; gold='#b55b19'; purple='#765395'; light='#edf4f9'; grid='#bfd0da'; pal=['#245d99','#087c67','#b55b19','#765395']
class Fig:
 def __init__(self,h,title):
  self.h=h; self.a=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 {h}" width="720" height="{h}" role="img"><title>{escape(title)}</title><rect width="720" height="{h}" rx="8" fill="#fff"/><g font-family="Arial, Noto Sans CJK KR, sans-serif" fill="{ink}">']
 def add(self,s):self.a.append(s)
 def txt(self,x,y,s,size=20,b=False,c=ink,anchor='middle'):
  self.add(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{700 if b else 400}" fill="{c}" text-anchor="{anchor}">{escape(str(s))}</text>')
 def line(self,x,y,X,Y,c=grid,w=1.5,dash=''):
  self.add(f'<line x1="{x}" y1="{y}" x2="{X}" y2="{Y}" stroke="{c}" stroke-width="{w}" stroke-dasharray="{dash or "none"}"/>')
 def rect(self,x,y,w,h,fill=light,stroke='none',r=0):
  self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}"/>')
 def circle(self,x,y,r=7,fill=ink,stroke='none'):
  self.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}"/>')
 def poly(self,pts,c=blue,w=3):
  self.add(f'<polyline points="{" ".join(f"{x:.2f},{y:.2f}" for x,y in pts)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linejoin="round"/>')
 def arrow(self,x,y,X,Y,c=muted):
  from math import atan2,cos,sin,pi
  a=atan2(Y-y,X-x); self.line(x,y,X,Y,c,1.8)
  self.add(f'<path d="M {X-8*cos(a-.55):.2f} {Y-8*sin(a-.55):.2f} L {X} {Y} L {X-8*cos(a+.55):.2f} {Y-8*sin(a+.55):.2f}" fill="none" stroke="{c}" stroke-width="1.8"/>')
 def save(self,name):
  (D/(name+'.svg')).write_text('\n'.join(self.a+['</g></svg>\n']),encoding='utf-8')
# Same typography, semantic palette and mark primitives as architectural-inductive-bias.
red='#a34549'; neutral='#f2f6f9'
def cells(f,cx,y,vals,cols,s=12,h=17):
 x=cx-len(vals)*s/2
 for i,v in enumerate(vals):
  c=cols[i]
  f.rect(x+i*s,y,s,h,c if v else '#eaf1f5','white',0)
def route(f,pts,c=muted,w=1.5):
 f.poly(pts,c,w)
def lbm():
 f=Fig(507,'LBM: Page representation and masked multi-task learning')
 X=[211,347,483,619]
 f.txt(22,32,'Event : Parameter',17,anchor='start')
 for i,(cx,items) in enumerate(zip(X[1:],[['view : path','click : target'],['scroll : depth','view : path'],['click : target','view : path']])):
  f.txt(cx,24,f'Page {i+1}',18,True)
  for j,t in enumerate(items):
   f.txt(cx,44+j*19,t,16,c=muted)
  f.arrow(cx,68,cx,80)
 f.txt(22,89,'Vectorization',19,anchor='start')
 colors=[blue]*4+[green]*3+[purple]*3
 for x,vals in zip(X[1:],[[1,0,1,1,0,1,1,1,0,1],[0,1,1,0,1,0,1,1,0,1],[1,1,0,1,1,1,0,0,1,0]]):
  cells(f,x,82,vals,colors,s=11,h=20)
  f.arrow(x,107,x,123)
 f.txt(22,110,'Count',14,c=blue,anchor='start');f.txt(69,110,'Event',14,c=green,anchor='start');f.txt(110,110,'Param.',14,c=purple,anchor='start')
 f.line(18,118,702,118,grid,1)
 f.txt(22,143,'Tokenizer',19,anchor='start')
 tokens=['CLS','P1','MASK','P3'];cs=[green,blue,gold,blue]
 for x,t,c in zip(X,tokens,cs):
  f.rect(x-53,127,106,29,'#fff',c,3);f.txt(x,148,t,19,True,c)
 f.txt(22,185,'Time-aware PE',18,anchor='start')
 for x,c,t in zip(X,cs,['PE','PE(Δt₁)','PE(Δt₂)','PE(Δt₃)']):
  f.txt(x,182,'+ '+t,17,c=(muted if t=='PE' else blue))
  f.arrow(x,189,x,204)
 # restrained paper-style repeated encoder block (not a node graph)
 f.txt(22,228,'Transformer',19,anchor='start');f.txt(22,250,'Encoder',19,anchor='start')
 # staggered outlines indicate repeated identical architecture, no known layer count asserted
 f.rect(168,203,510,90,'#e9f0f6','#adc1d2',4)
 f.rect(161,208,510,90,'#f0f5f8','#adc1d2',4)
 f.rect(154,213,510,90,'#f8fafc','#adc1d2',4)
 for y,label in [(224,'Multi-head Self-attention'),(263,'Feed-forward Network')]:
  f.rect(176,y,476,29,'#e4edf4','#b6cbd9',3)
  f.txt(414,y+20,label,18)
 f.arrow(414,253,414,262)
 f.txt(700,264,'× N',16,c=muted)
 for i,(x,c) in enumerate(zip(X,cs)):
  f.arrow(x,304,x,315)
  cells(f,x,317,[1,1,0,1,0,1,1,0],[c if i in (0,2) else '#a5b4bf']*8,s=9,h=15)
 f.arrow(X[0],335,X[0],348,green);f.arrow(X[2],335,X[2],348,gold)
 f.txt(211,367,'CLS / Multi-task Head',19,True,green);f.txt(483,367,'MASK / Token Head',19,True,gold)
 f.line(211,373,211,379,green);f.line(68,379,354,379,green)
 for x,t in zip([68,163,259,354],['Purchase','Login','Mobile','Revisit']):
  f.line(x,379,x,388,green);f.circle(x,392,4,green);f.txt(x,413,t,16)
 # direct masked output vs target
 for y,c,v in [(378,gold,[1,0,1,1,0,1,1,0,1,0]),(399,blue,[1,1,1,0,0,1,1,0,1,1])]:
  cells(f,483,y,v,[c]*10,s=12,h=15)
 f.txt(550,390,'Prediction',15,c=muted,anchor='start');f.txt(550,411,'Target',15,c=muted,anchor='start')
 f.add(f'<text x="211" y="440" text-anchor="middle" font-size="18" fill="{green}"><tspan font-style="italic">L</tspan><tspan baseline-shift="sub" font-size="13">cls</tspan><tspan>: BCE with logits</tspan></text>')
 f.add(f'<text x="483" y="440" text-anchor="middle" font-size="18" fill="{gold}"><tspan font-style="italic">L</tspan><tspan baseline-shift="sub" font-size="13">mask</tspan><tspan>: Cosine / MSE</tspan></text>')
 f.line(18,454,702,454,grid,1)
 f.add(f'<text x="360" y="486" text-anchor="middle" font-size="23" fill="{ink}" xml:space="preserve"><tspan font-style="italic">L</tspan><tspan> = </tspan><tspan font-style="italic">L</tspan><tspan baseline-shift="sub" font-size="16" fill="{gold}">mask</tspan><tspan> + α </tspan><tspan font-style="italic">L</tspan><tspan baseline-shift="sub" font-size="16" fill="{green}">cls</tspan></text>')
 f.save('lbm')
def matp(f,x,y,ids,s=16,hi=None):
 for i,k in enumerate(ids):f.txt(x+(i+.5)*s,y-7,k,15)
 for i,k in enumerate(ids):
  for j,n in enumerate(ids):
   same=i//2==j//2;co='#b8d3e6' if same else '#f5f8fa'
   if hi and {i,j}==set(hi):co=blue
   f.rect(x+j*s,y+i*s,s,s,co,'#d4e0e7')
def cdp():
 f=Fig(498,'CDP: customer record linking with signed scores and randomized partitioning')
 # anonymized illustrative customer data; all records deliberately synthetic.
 f.txt(22,25,'고객 기록 예시',19,True,anchor='start');f.txt(699,25,'가상 데이터',15,c=muted,anchor='end')
 xs=[42,151,290,462,609]
 for x,t in zip(xs,['ID','이름','거주지','전화번호','성별']):f.txt(x,48,t,16,c=muted)
 f.line(18,55,702,55,grid,1)
 for i,(rid,name,addr,tel,sex) in enumerate([('1','홍길동','서울 강남구','010-1234-56**','남'),('3','김민지','서울 강남구','010-4321-87**','여'),('8','홍길동','서울 강남구','010-1234-56**','남')]):
  y=76+i*24
  if rid=='8':f.rect(18,y-18,684,23,'#fbf2e8')
  for x,t in zip(xs,[rid,name,addr,tel,sex]):f.txt(x,y,t,17,b=(rid=='8' and x==42),c=gold if rid=='8' and x==42 else ink)
  if rid=='8':f.txt(695,y,'신규',15,c=gold,anchor='end')
 f.line(18,133,702,133,grid,1)
 # compare those same records, not decontextualized weights
 for i,(label,values,total) in enumerate([('1 ↔ 8',['+1','+2','+4','0'],'+7'),('1 ↔ 3',['0','+2','0','−10'],'−8')]):
  y=155+i*24;f.txt(50,y,label,17,True,blue if i==0 else muted)
  for x,t in zip(xs[1:],values):f.txt(x,y,t,17,True,green if t.startswith('+') else red if t.startswith('−') else muted)
  f.txt(676,y,'= '+total,17,True,green if i==0 else red)
 f.line(18,188,702,188,grid,1)
 # shuffle retained as the central visual mechanism
 f.txt(22,212,'Partitioned DBSCAN',20,True,anchor='start')
 f.txt(89,239,'Day 1',17,True);f.txt(306,239,'Day 2',17,True)
 matp(f,25,263,[1,2,3,4,5,6,7,8],16)
 matp(f,242,263,[1,8,3,7,5,6,2,4],16,(0,1))
 f.arrow(162,323,232,323);f.txt(197,310,'Shuffle',16)
 f.txt(89,412,'분리된 1, 8',16,c=muted);f.txt(306,412,'새 비교쌍 1–8',16,c=blue)
 f.line(396,226,396,415,grid,1)
 # direct indication of new record attaching to existing customer cluster
 f.txt(548,239,'DBSCAN / ID 통합',18,True)
 for cx,cy,rx,ry,c in [(476,316,51,36,'#e4eff6'),(626,348,47,33,'#e4f1ed')]:
  f.add(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{c}"/>')
 for x,y in [(442,313),(459,291),(475,317),(465,336),(495,333),(503,306)]:f.circle(x,y,5,blue)
 for x,y in [(596,346),(616,328),(632,343),(622,365),(650,358),(653,336)]:f.circle(x,y,5,green)
 f.circle(503,306,8,blue);f.txt(490,288,'1',16,True,blue)
 nx,ny=526,322
 f.add(f'<circle cx="{nx}" cy="{ny}" r="30" fill="none" stroke="{gold}" stroke-width="1.5" stroke-dasharray="4 3"/>')
 f.circle(nx,ny,7,gold);f.txt(540,291,'8',16,True,gold);f.txt(559,321,'ε',16,c=gold,anchor='start')
 f.txt(476,371,'ID A',17,True,blue);f.txt(626,394,'ID B',17,True,green)
 f.arrow(526,353,526,377,gold);f.txt(526,399,'8 → ID A',18,True,gold)
 f.line(18,424,702,424,grid,1)
 # deliberately small local analytical comparison, not a full-width chart
 f.txt(22,447,'반복 비교 기회',17,True,anchor='start')
 f.txt(22,468,'이론값, N=100',14,c=muted,anchor='start')
 x0,y0,x1,y1=183,480,450,438
 for v in [0,1]:
  y=y0-(y0-y1)*v;f.line(x0,y,x1,y,grid,1);f.txt(x0-8,y+4,f'{v:.0%}',12,c=muted,anchor='end')
 for r in [0,20,40]:
  x=x0+(x1-x0)*r/40;f.txt(x,y0+14,r,12,c=muted)
 for m,c in [(5,blue),(10,green),(20,purple)]:
  pp=lambda r:1-(1-(m-1)/99)**r
  f.poly([(x0+(x1-x0)*r/40,y0-(y0-y1)*pp(r)) for r in range(41)],c,2.2)
 # direct endpoints with spacing; label in separate short lane
 for y,t,c in [(439,'m=20',purple),(454,'m=10',green),(474,'m=5',blue)]:
  f.txt(461,y,t,13,True,c,'start')
 f.txt(535,456,'m: 파티션 크기',15,c=muted,anchor='start');f.txt(497,493,'반복 횟수',13,c=muted)
 f.save('cdp')
lbm();cdp()
