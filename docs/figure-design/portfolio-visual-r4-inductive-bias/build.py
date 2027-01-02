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
 f=Fig(548,'LBM: Page representation and masked multi-task learning')
 X=[211,347,483,619]
 # Page-specific structures (examples, not schema)
 f.txt(22,36,'Event /',19,anchor='start');f.txt(22,58,'Parameter',19,anchor='start')
 for i,cx in enumerate(X[1:]):
  f.txt(cx,25,f'Page {i+1}',19,True)
  # An actual hierarchical example, not separate process boxes.
  f.line(cx-54,34,cx-54,71,grid,1.4)
  for j,(ev,par) in enumerate([('view','path'),('click','target')]):
   yy=48+j*23
   f.line(cx-54,yy-5,cx-45,yy-5,grid,1.4)
   f.txt(cx-41,yy,ev,16,False,ink,'start')
   f.txt(cx+9,yy,par,16,False,muted,'start')
  f.arrow(cx,78,cx,91)
 f.txt(22,99,'Vectorization',19,anchor='start')
 f.txt(22,120,'Page vector',16,c=muted,anchor='start')
 colors=[blue]*4+[green]*3+[purple]*3
 for x,vals in zip(X[1:],[[1,0,1,1,0,1,1,1,0,1],[0,1,1,0,1,0,1,0,1,1],[1,1,0,1,1,1,0,0,1,0]]):
  cells(f,x,96,vals,colors,s=11,h=22)
  f.arrow(x,123,x,152)
 # Feature group annotation: direct, not legend swatches
 f.txt(22,138,'Count',14,c=blue,anchor='start');f.txt(69,138,'Event',14,c=green,anchor='start');f.txt(110,138,'Param.',14,c=purple,anchor='start')
 f.line(18,146,702,146,grid,1)
 f.txt(22,174,'Tokenizer',19,anchor='start')
 tokens=['CLS','P1','MASK','P3']; cs=[green,blue,gold,blue]
 for x,t,c in zip(X,tokens,cs):
  f.rect(x-53,156,106,30,'#fff',c,3)
  f.txt(x,177,t,19,True,c)
 # PE is an additive term, data rows remain aligned.
 f.txt(22,211,'Time-aware',19,anchor='start');f.txt(22,232,'PE',19,anchor='start')
 for x,c,t in zip(X,cs,['PE','PE(Δt₁)','PE(Δt₂)','PE(Δt₃)']):
  f.txt(x,203,'+',17,c=muted)
  f.txt(x,226,t,17,c=(muted if t=='PE' else blue))
  f.arrow(x,232,x,246)
 # one encoder boundary; actual token connections, no decorative blocks.
 f.rect(154,248,534,161,'#f7fafc','#bdcfdc',5)
 f.txt(22,275,'Transformer',19,anchor='start');f.txt(22,296,'Encoder',19,anchor='start')
 for i,x in enumerate(X):
  for j,z in enumerate(X):
   f.line(x,277,z,343,'#a4bacb',1.15)
 for x,c in zip(X,cs):
  cells(f,x,262,[1,0,1,1,0,1,1,0],[c]*8,s=9,h=15)
  cells(f,x,343,[0,1,1,1,0,1,0,1],[c]*8,s=9,h=15)
 f.txt(22,331,'Self-attention',16,c=muted,anchor='start')
 f.line(171,367,671,367,grid,1)
 for x,c in zip(X,cs):
  for dx in [-18,0,18]:
   for dd in [-18,0,18]:f.line(x+dx,378,x+dd,393,'#9fb4c4',.85)
   f.circle(x+dx,377,2.6,c)
  for dd in [-18,0,18]:f.circle(x+dd,394,2.6,c)
 f.txt(22,392,'Feed-forward',16,c=muted,anchor='start')
 # output rows: CLS and MASK active; other tokens muted.
 for i,(x,c) in enumerate(zip(X,cs)):
  cells(f,x,414,[1,1,0,1,0,1,1,0],[c if i in (0,2) else '#a5b4bf']*8,s=9,h=15)
 f.arrow(X[0],433,X[0],447,green);f.arrow(X[2],433,X[2],447,gold)
 f.txt(211,467,'CLS / MTL',20,True,green);f.txt(483,467,'MASK / Token Head',20,True,gold)
 # Four parallel outputs instead of four boxes
 f.line(211,472,211,482,green)
 f.line(68,482,354,482,green)
 for x,t in zip([68,163,259,354],['Purchase','Login','Mobile','Revisit']):
  f.line(x,482,x,494,green);f.circle(x,499,4,green)
  f.txt(x,523,t,17,c=ink)
 f.arrow(483,472,483,485,gold)
 cells(f,483,493,[1,0,1,1,0,1,1,0,1,1],[gold]*10,s=12,h=20)
 f.txt(483,537,'Vector reconstruction',17,c=ink)
 f.save('lbm')
def matp(f,x,y,ids,s=18,hi=None):
 for i,k in enumerate(ids):f.txt(x+(i+.5)*s,y-7,k,16)
 for i,k in enumerate(ids):
  for j,n in enumerate(ids):
   same=i//2==j//2
   co='#b8d3e6' if same else '#f5f8fa'
   if hi and {i,j}==set(hi):co=blue
   f.rect(x+j*s,y+i*s,s,s,co,'#d4e0e7')
def cdp():
 f=Fig(471,'CDP: Signed matching, partitioned DBSCAN and repeated candidate coverage')
 # concise real early score examples, not an independent dashboard.
 f.txt(22,26,'Feature score',19,True,anchor='start')
 f.txt(22,49,'Match / mismatch',16,c=muted,anchor='start')
 for x,t,a,b in [(264,'Email','+5','0'),(441,'Anniversary','+0.6','−0.6'),(620,'Gender','0','−10')]:
  f.txt(x,24,t,18)
  f.txt(x-24,51,a,20,True,green if a!='0' else muted)
  f.txt(x,51,'/',18,c=muted)
  f.txt(x+28,51,b,20,True,red if b!='0' else muted)
 f.line(18,64,702,64,grid,1)
 # primary comparison area: 8x8 blocks, shared geometry and precise ID order.
 f.txt(22,90,'Partitioned DBSCAN',21,True,anchor='start')
 ids1=[1,2,3,4,5,6,7,8];ids2=[1,8,3,7,5,6,2,4]
 f.txt(101,117,'Day 1',18,True);f.txt(320,117,'Day 2',18,True)
 matp(f,29,143,ids1,18);matp(f,248,143,ids2,18,(0,1))
 f.arrow(181,211,239,211);f.txt(210,198,'Shuffle',16)
 f.txt(101,310,'파티션 내부 비교',16,c=muted)
 f.txt(320,310,'새 비교쌍 1–8',16,c=blue)
 f.line(420,104,420,313,grid,1)
 # Density-based clustering illustrative, deliberately not a numeric feature-distance mapping.
 f.txt(564,113,'DBSCAN',19,True);f.txt(564,135,'신규 기록',16,c=gold)
 pts=[(475,194),(487,177),(505,195),(493,213),(515,218),(529,194),
      (605,238),(620,221),(641,235),(633,256),(652,251),(661,230)]
 # Two density regions; actual sample neighborhoods (illustrative)
 for cx,cy,rx,ry,c in [(500,197,45,36,'#e4eff6'),(633,239,43,35,'#e4f1ed')]:
  f.add(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{c}"/>')
 for i,(x,y) in enumerate(pts):f.circle(x,y,5,blue if i<6 else green)
 for x,y in [(454,254),(628,163),(688,185)]:f.circle(x,y,4,'#a6b3bd')
 nx,ny=540,206
 f.add(f'<circle cx="{nx}" cy="{ny}" r="29" fill="none" stroke="{gold}" stroke-width="1.5" stroke-dasharray="4 3"/>')
 f.circle(nx,ny,7,gold);f.arrow(564,140,nx+4,ny-10,gold)
 f.txt(571,201,'ε',16,c=gold,anchor='start')
 f.txt(497,265,'ID A',17,True,blue);f.txt(633,290,'ID B',17,True,green)
 # Below: comparison coverage from randomized partitioning, not measured clustering.
 f.line(18,325,702,325,grid,1)
 f.txt(22,351,'비교쌍 누적',19,True,anchor='start')
 f.txt(22,372,'이론값, N=100',16,c=muted,anchor='start')
 x0,y0,x1,y1=180,443,664,344
 for v in [0,.5,1]:
  y=y0-(y0-y1)*v;f.line(x0,y,x1,y,grid,1);f.txt(x0-10,y+5,f'{v:.0%}',15,c=muted,anchor='end')
 for r in [0,10,20,30,40]:
  x=x0+(x1-x0)*r/40;f.txt(x,y0+21,r,15,c=muted)
 for m,c,labelx,dy in [(5,blue,32,15),(10,green,19,17),(20,purple,12,-7)]:
  pp=lambda r:1-(1-(m-1)/99)**r
  f.poly([(x0+(x1-x0)*r/40,y0-(y0-y1)*pp(r)) for r in range(41)],c,2.5)
  x=x0+(x1-x0)*labelx/40;y=y0-(y0-y1)*pp(labelx)
  f.txt(x-3,y+dy,f'm={m}',15,True,c,'end')
 f.txt(695,464,'회',15,c=muted,anchor='end')
 f.save('cdp')
lbm();cdp()
