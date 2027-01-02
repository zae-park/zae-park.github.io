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

def idc(i):return {1:blue,2:blue,3:gold}.get(i,muted)
def matp(f,x,y,ids,hot,s=20):
 for i,k in enumerate(ids):
  f.txt(x+(i+.5)*s,y-7,k,16,True if k<=3 else False,idc(k))
  f.txt(x-8,y+(i+.68)*s,k,15,True if k<=3 else False,idc(k),'end')
 for i in range(6):
  for j in range(6):
   c='#b8d3e6' if i//2==j//2 else '#f5f8fa'
   if ids[i]!=ids[j] and set((ids[i],ids[j]))==set(hot):c=green if hot==(2,3) else blue
   f.rect(x+j*s,y+i*s,s,s,c,'#d4e0e7')
def cdp():
 f=Fig(470,'CDP: three-record identity matching, partitioned DBSCAN')
 f.txt(22,24,'고객 정보 예시',19,True,anchor='start');f.txt(698,24,'가상 데이터',15,c=muted,anchor='end')
 cols=[(33,'ID'),(89,'유형'),(150,'이름'),(265,'이메일'),(385,'주문자'),(548,'거주지 / 배송지')]
 for x,t in cols:f.txt(x,47,t,15,c=muted)
 f.line(18,54,702,54,grid,1)
 records=[(1,'회원','홍길동','hong***@kakao.com','—','서울 강남구 A아파트 101동 1203호'),
 (2,'회원','홍길동','gd***@gmail.com','—','서울 강남구 A아파트 101-1203'),
 (3,'비회원','—','—','홍길동','서울 강남구 A아파트 101동 1203호')]
 for j,(rid,kind,name,mail,buyer,address) in enumerate(records):
  y=76+j*27
  if rid==3:f.rect(18,y-19,684,26,'#fbf2e8')
  for x,t in zip([33,89,150,265,385,548],[rid,kind,name,mail,buyer,address]):
   c=idc(rid) if x==33 else (blue if x==548 else ink)
   f.txt(x,y,t,15 if x in (265,548) else 16,x==33,c)
  f.line(18,y+7,702,y+7,grid,.8)
 f.line(18,143,702,143,grid,1)
 f.txt(22,166,'Partitioned DBSCAN',20,True,anchor='start')
 for cx,t in [(97,'Day 1'),(302,'Day 2')]:f.txt(cx,190,t,17,True)
 matp(f,38,215,[1,2,3,6,4,5],(1,2))
 matp(f,242,215,[2,3,1,6,4,5],(2,3))
 f.arrow(169,277,215,277);f.txt(192,263,'Shuffle',15)
 f.txt(99,357,'1 ↔ 2',17,True,blue)
 f.txt(99,376,'이름, 거주지',15,c=muted)
 f.txt(302,357,'2 ↔ 3',17,True,green)
 f.txt(302,376,'주문자, 배송지',15,c=muted)
 f.line(389,180,389,378,grid,1)
 f.txt(545,190,'DBSCAN / ID 통합',18,True)
 f.add('<ellipse cx="500" cy="266" rx="58" ry="40" fill="#e4eff6"/>')
 f.add('<ellipse cx="636" cy="300" rx="40" ry="31" fill="#e4f1ed"/>')
 points={1:(471,257),2:(494,283),3:(521,255),4:(622,286),5:(646,308),6:(670,231)}
 nx,ny=points[3]
 f.add(f'<circle cx="{nx}" cy="{ny}" r="40" fill="none" stroke="{gold}" stroke-width="1.5" stroke-dasharray="4 3"/>')
 for i,(x,y) in points.items():
  c=blue if i<3 else gold if i==3 else green if i<6 else '#9baeb9'
  f.circle(x,y,6,c);f.txt(x,y-11,i,16,True,c)
 f.txt(560,247,'ε',16,c=gold,anchor='start')
 f.txt(498,328,'1, 2, 3 → ID A',18,True,blue)
 f.txt(635,347,'ID B',17,True,green)
 f.line(18,384,702,384,grid,1)
 f.txt(22,407,'반복 비교 기회',17,True,anchor='start')
 f.txt(22,428,'이론값, N=100',14,c=muted,anchor='start')
 x0,y0,x1,y1=183,448,459,400
 for v in [0,1]:
  y=y0-(y0-y1)*v;f.line(x0,y,x1,y,grid,1);f.txt(x0-8,y+4,f'{v:.0%}',13,c=muted,anchor='end')
 for r in [0,20,40]:
  x=x0+(x1-x0)*r/40;f.txt(x,y0+16,r,13,c=muted)
 for m,c in [(5,blue),(10,green),(20,purple)]:
  pp=lambda r:1-(1-(m-1)/99)**r
  f.poly([(x0+(x1-x0)*r/40,y0-(y0-y1)*pp(r)) for r in range(41)],c,2.2)
 for y,t,c in [(401,'m=20',purple),(417,'m=10',green),(438,'m=5',blue)]:f.txt(471,y,t,13,True,c,'start')
 f.txt(542,418,'m: 파티션 크기',15,c=muted,anchor='start');f.txt(511,463,'반복 횟수',13,c=muted)
 f.save('cdp')
cdp()
