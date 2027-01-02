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
# The record values are synthetic. Masked phone/email identifiers are placeholders.
def matp(f,x,y,ids,hot,s=14):
 for i,k in enumerate(ids):f.txt(x+(i+.5)*s,y-7,k,14)
 for i in range(8):
  for j in range(8):
   c='#b8d3e6' if i//2==j//2 else '#f5f8fa'
   if ids[i]!=ids[j] and set((ids[i],ids[j]))==set(hot):c=green if hot==(8,9) else blue
   f.rect(x+j*s,y+i*s,s,s,c,'#d4e0e7')
def node(f,x,y,t,c,r=15):
 f.circle(x,y,r,'white',c);f.txt(x,y+6,t,18,True,c)
def cdp():
 f=Fig(548,'CDP: linked customer accounts and guest order records')
 f.txt(22,24,'회원 및 비회원 주문 기록',20,True,anchor='start')
 f.txt(699,24,'가상 데이터',15,c=muted,anchor='end')
 # No invented columns or live PII: use clear synthetic variants of common fields.
 headers=[(22,'기록'),(132,'이름 / 성별'),(288,'주소 / 상세 주소'),(498,'전화번호 / 이메일'),(665,'주문 수신자')]
 for x,t in headers:f.txt(x,49,t,16,c=muted,anchor='start' if x==22 else 'middle')
 f.line(18,56,702,56,grid,1)
 records=[
 ('1','회원','홍길동','남','서울 강남구 A아파트','101동 1203호','010-1234-56**','hong***@kakao.com','홍길동',blue),
 ('8','회원','홍길동','남','서울 강남구 A아파트','101-1203','010-9876-54**','gd***@gmail.com','—',green),
 ('9','비회원 주문','홍길동','—','서울 강남구 A아파트','101동 1203호','010-9876-54**','gd***@gmail.com','홍길동',gold),
 ('3','회원','김민지','여','서울 강남구 A아파트','101동 1303호','010-4321-87**','kim***@gmail.com','—',muted)]
 for i,(rid,kind,name,sex,addr,detail,tel,email,receiver,c) in enumerate(records):
  y=75+i*44
  if rid=='9':f.rect(18,y-18,684,43,'#fbf2e8')
  f.txt(22,y,rid,18,True,c,'start');f.txt(22,y+19,kind,14,c=muted,anchor='start')
  f.txt(132,y,name,17);f.txt(132,y+19,sex,15,c=muted)
  f.txt(288,y,addr,16)
  f.txt(288,y+19,detail,16,c=blue if rid in ('1','8','9') else muted)
  f.txt(498,y,tel,16,c=green if rid in ('8','9') else ink)
  f.txt(498,y+19,email,15,c=green if rid in ('8','9') else ink)
  f.txt(665,y+9,receiver,16,c=blue if rid in ('1','9') else muted)
  if i<3:f.line(18,y+25,702,y+25,grid,.8)
 f.line(18,232,702,232,grid,1)
 # Direct match evidence tied to record pairs, no claim that partial scores alone imply merge.
 f.txt(22,253,'1 ↔ 8',17,True,blue,'start')
 f.txt(91,253,'이름 +1, 거주지 +2, 연락처 0',15,anchor='start')
 f.txt(390,253,'1 ↔ 3',17,True,red,'start')
 f.txt(459,253,'거주지 +2, 성별 −10',15,anchor='start')
 f.line(18,265,702,265,grid,1)
 f.txt(22,289,'Partitioned DBSCAN',20,True,anchor='start')
 f.txt(81,315,'Day 1',17,True);f.txt(278,315,'Day 2',17,True)
 matp(f,25,337,[1,3,2,4,8,9,5,6],(8,9))
 matp(f,222,337,[1,9,3,8,2,5,4,6],(1,9))
 f.arrow(146,393,211,393);f.txt(178,380,'Shuffle',15)
 f.txt(81,469,'8 ↔ 9',16,True,green);f.txt(278,469,'1 ↔ 9',16,True,blue)
 f.line(360,305,360,474,grid,1)
 # Connected groups: the common guest order is the bridge, identity assignment shown explicitly.
 f.txt(538,315,'군집 연결 / ID 통합',19,True)
 f.rect(382,354,316,63,'#eaf3f6',r=26)
 for x,y in [(395,369),(424,405),(468,359),(612,408),(676,366)]:f.circle(x,y,3.2,'#b7ced9')
 f.line(431,384,539,384,blue,2.3);f.line(539,384,650,384,green,2.3)
 f.txt(485,338,'수신자 +1',15,c=blue);f.txt(485,355,'배송지 +1.4',15,c=blue)
 f.txt(594,338,'전화 +4',15,c=green);f.txt(594,355,'이메일 +5',15,c=green)
 for x,t,c in [(431,'1',blue),(539,'9',gold),(650,'8',green)]:node(f,x,384,t,c)
 f.arrow(539,418,539,431)
 f.txt(539,450,'1, 8, 9 → 고객 ID A',19,True,blue)
 node(f,403,465,'3',muted,12);f.txt(429,470,'→ ID B (별도 고객)',16,c=muted,anchor='start')
 f.line(18,482,702,482,grid,1)
 f.txt(22,505,'반복 비교 기회',17,True,anchor='start')
 f.txt(22,525,'이론값, N=100',14,c=muted,anchor='start')
 x0,y0,x1,y1=183,530,450,496
 for v in [0,1]:
  y=y0-(y0-y1)*v;f.line(x0,y,x1,y,grid,1);f.txt(x0-8,y+4,f'{v:.0%}',12,c=muted,anchor='end')
 for r in [0,20,40]:
  x=x0+(x1-x0)*r/40;f.txt(x,y0+14,r,12,c=muted)
 for m,c in [(5,blue),(10,green),(20,purple)]:
  pp=lambda r:1-(1-(m-1)/99)**r
  f.poly([(x0+(x1-x0)*r/40,y0-(y0-y1)*pp(r)) for r in range(41)],c,2.1)
 for y,t,c in [(496,'m=20',purple),(510,'m=10',green),(524,'m=5',blue)]:f.txt(461,y,t,13,True,c,'start')
 f.txt(535,513,'m: 파티션 크기',15,c=muted,anchor='start');f.txt(497,543,'반복 횟수',13,c=muted)
 f.save('cdp')
cdp()
