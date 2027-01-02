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

def idc(i):return {1:blue,2:blue,3:gold,4:muted}[i]
def matp(f,x,y,ids,hot,s=27):
 for i,k in enumerate(ids):
  f.txt(x+(i+.5)*s,y-7,k,16,True,idc(k))
  f.txt(x-8,y+(i+.68)*s,k,15,True,idc(k),'end')
 for i in range(4):
  for j in range(4):
   c='#b8d3e6' if i//2==j//2 else '#f5f8fa'
   if ids[i]!=ids[j] and set((ids[i],ids[j]))==set(hot):c=green if hot==(2,3) else blue
   f.rect(x+j*s,y+i*s,s,s,c,'#d4e0e7')
def grouping(f,cx,y,merged):
 pos=[cx-51,cx-17,cx+17,cx+51]
 end=pos[len(merged)-1]
 f.rect(pos[0]-15,y-14,end-pos[0]+30,28,'#e3eff5','#b5cddd',14)
 for i,x in enumerate(pos,1):
  f.txt(x,y+6,i,17,True,idc(i))
 f.txt((pos[0]+end)/2,y+34,'ID A',15,True,blue)
def cdp():
 f=Fig(439,'CDP: incremental candidate matching and customer identity')
 f.txt(22,24,'고객 정보 예시',18,True,anchor='start');f.txt(698,24,'가상 데이터',13,c=muted,anchor='end')
 cols=[(28,'ID'),(67,'유형'),(116,'이름'),(213,'이메일'),(285,'…'),(377,'거주지'),(487,'주문자'),(610,'배송지')]
 for x,t in cols:f.txt(x,45,t,13,c=muted)
 f.line(18,51,702,51,grid,1)
 records=[
 (1,'회원','홍길동','hong***@kakao.com','…','강남 A아파트 101-1203','—','—'),
 (2,'회원','홍길동','gd***@gmail.com','…','강남 A아파트 101동 1203호','—','—'),
 (3,'비회원','—','—','…','—','홍길동','강남 A아파트 101-1203'),
 (4,'회원','박성재','psj***@gmail.com','…','해운대 B아파트 102-503','—','—')]
 for j,rec in enumerate(records):
  rid=rec[0];y=69+j*22
  if rid==3:f.rect(18,y-15,684,21,'#fbf2e8')
  for (x,_),t in zip(cols,rec):
   c=idc(rid) if x==28 else (blue if (x==377 and rid in (1,2)) or (x==610 and rid==3) else muted if x==285 else ink)
   f.txt(x,y,t,13 if x!=28 else 14,x==28,c)
  f.line(18,y+6,702,y+6,grid,.8)
 f.line(18,143,702,143,grid,1)
 f.txt(22,165,'Partitioned DBSCAN',19,True,anchor='start')
 for cx,t in [(96,'1회차'),(297,'2회차')]:f.txt(cx,188,t,17,True)
 matp(f,42,209,[1,2,3,4],(1,2))
 matp(f,243,209,[2,3,1,4],(2,3))
 f.arrow(163,263,222,263);f.txt(193,252,'Shuffle',15)
 f.txt(96,336,'1 ↔ 2',16,True,blue)
 f.txt(96,353,'이름, 거주지',14,c=muted)
 f.txt(297,336,'2 ↔ 3',16,True,green)
 f.txt(297,353,'주문자, 배송지',14,c=muted)
 # Explicit state of all four rows after each round, no implicit disappearance.
 grouping(f,96,380,[1,2]);grouping(f,297,380,[1,2,3])
 f.arrow(163,380,222,380)
 f.line(389,165,389,425,grid,1)
 f.txt(548,188,'DBSCAN / ID 통합',17,True)
 # The density view is a geometric analogy with all four displayed input IDs.
 f.add('<ellipse cx="519" cy="244" rx="56" ry="36" fill="#e4eff6"/>')
 points={1:(489,237),2:(513,259),3:(539,233),4:(657,220)}
 nx,ny=points[3]
 f.add(f'<circle cx="{nx}" cy="{ny}" r="38" fill="none" stroke="{gold}" stroke-width="1.5" stroke-dasharray="4 3"/>')
 for i,(x,y) in points.items():
  c=idc(i);f.circle(x,y,5.6,c);f.txt(x,y-10,i,15,True,c)
 f.txt(577,228,'ε',15,c=gold,anchor='start')
 f.txt(519,302,'1, 2, 3 → ID A',17,True,blue)
 f.txt(656,245,'별도 ID',14,c=muted)
 # Short coverage plot immediately below clustering, not a page-width strip.
 f.line(410,315,702,315,grid,1)
 f.txt(548,334,'비교 커버리지 (이론)',15,True)
 x0,y0,x1,y1=435,399,643,347
 for v in [0,1]:
  y=y0-(y0-y1)*v;f.line(x0,y,x1,y,grid,1);f.txt(x0-7,y+4,f'{v:.0%}',12,c=muted,anchor='end')
 for r in [0,20,40]:
  x=x0+(x1-x0)*r/40;f.txt(x,y0+15,r,12,c=muted)
 for m,c in [(5,blue),(10,green),(20,purple)]:
  pp=lambda r:1-(1-(m-1)/99)**r
  f.poly([(x0+(x1-x0)*r/40,y0-(y0-y1)*pp(r)) for r in range(41)],c,2)
 for y,t,c in [(347,'m=20',purple),(362,'m=10',green),(386,'m=5',blue)]:f.txt(650,y,t,12,True,c,'start')
 f.txt(681,414,'회',12,c=muted)
 f.txt(548,432,'N=100, m: 파티션 크기',12,c=muted)
 f.save('cdp')
cdp()
