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
def matp(f,x,y,ids,hot,inactive=None,s=25):
 for i,k in enumerate(ids):
  c='#a0aeb8' if k==inactive else idc(k)
  f.txt(x+(i+.5)*s,y-7,k,15,True,c)
  f.txt(x-8,y+(i+.68)*s,k,15,True,c,'end')
 for i in range(4):
  for j in range(4):
   a,b=ids[i],ids[j]
   c='#d6e6ef' if i//2==j//2 else '#f6f8fa'
   if inactive in (a,b):c='#eff1f2'
   elif a!=b and set((a,b))==set(hot):c=green if hot==(2,3) else blue
   f.rect(x+j*s,y+i*s,s,s,c,'#d4e0e7')
   if inactive in (a,b):
    f.line(x+j*s+4,y+i*s+4,x+(j+1)*s-4,y+(i+1)*s-4,'#d5dce0',.8)
def state(f,cx,y,merged):
 # Groups are explicit spatial membership, not opaque badges.
 xs=[cx-52,cx-18,cx+16,cx+50]
 end=xs[len(merged)-1]
 f.rect(xs[0]-15,y-16,end-xs[0]+30,32,'#e1eef6','#9dbcd0',16)
 for i,x in enumerate(xs,1):
  c=idc(i);f.circle(x,y,11,'white',c);f.txt(x,y+5,i,15,True,c)
 f.txt((xs[0]+end)/2,y+34,'ID A',15,True,blue)
def cdp():
 f=Fig(492,'CDP: data attributes, representative-anchored incremental DBSCAN and coverage')
 # Address fields placed on independent columns, rather than squeezing a single field.
 f.txt(20,23,'고객 정보 예시',18,True,anchor='start');f.txt(698,23,'가상 데이터',13,c=muted,anchor='end')
 cols=[(27,'ID'),(60,'유형'),(105,'이름'),(163,'생일'),(239,'휴대폰'),(334,'이메일'),(396,'…'),(459,'거주지'),(546,'주문자'),(632,'배송지')]
 for x,t in cols:f.txt(x,44,t,13,c=muted)
 f.line(18,50,702,50,grid,1)
 records=[
 (1,'회원','홍길동','1990.05.12','010-12**-56**','h***@kakao.com','…',('강남 A아파트','101-1203'),'—',('—','')),
 (2,'회원','홍길동','1990.05.12','010-98**-54**','g***@gmail.com','…',('강남 A아파트','101동 1203호'),'—',('—','')),
 (3,'비회원','—','—','010-98**-54**','—','…',('—',''),'홍길동',('강남 A아파트','101-1203')),
 (4,'회원','박성재','1993.11.08','010-43**-87**','p***@gmail.com','…',('해운대 B아파트','102-503'),'—',('—',''))]
 for j,rec in enumerate(records):
  rid=rec[0];y=70+j*32
  if rid==3:f.rect(18,y-19,684,31,'#fcf3e9')
  for (x,_),t in zip(cols,rec):
   c=idc(rid) if x==27 else blue if (x==459 and rid in (1,2)) or (x==632 and rid==3) or (x==163 and rid in (1,2)) else green if x==239 and rid in (2,3) else muted if x==396 else ink
   if isinstance(t,tuple):
    if t[1]:
     f.txt(x,y-5,t[0],12.5,c=c);f.txt(x,y+9,t[1],12.5,c=c)
    else:f.txt(x,y+2,t[0],12.5,c=c)
   else:f.txt(x,y+2,t,12.5 if x!=27 else 14,x==27,c)
  f.line(18,y+12,702,y+12,grid,.8)
 f.line(18,179,702,179,grid,1)
 # comparison matrices and group evolution share aligned reading axes.
 f.txt(20,201,'Partitioned DBSCAN',19,True,anchor='start')
 for cx,t in [(93,'1회차'),(292,'2회차')]:f.txt(cx,226,t,16,True)
 matp(f,43,251,[1,2,3,4],(1,2))
 matp(f,242,251,[2,3,4,1],(2,3),inactive=1)
 f.arrow(154,301,225,301);f.txt(189,289,'Shuffle',15)
 f.txt(93,371,'1 ↔ 2',16,True,blue);f.txt(93,389,'이름, 생일, 거주지',14,c=muted)
 f.txt(292,371,'대표 2 ↔ 3',16,True,green);f.txt(292,389,'주문자, 배송지, 휴대폰',14,c=muted)
 f.line(20,399,365,399,grid,1)
 f.txt(20,418,'증분 통합',15,True,anchor='start')
 state(f,93,445,[1,2]);state(f,292,445,[1,2,3])
 f.arrow(154,445,225,445)
 # DBSCAN and the coverage chart share a column, with adequate graph height.
 f.line(382,196,382,478,grid,1)
 f.txt(545,201,'DBSCAN / ID 통합',18,True)
 f.add('<ellipse cx="514" cy="270" rx="67" ry="48" fill="#e4eff6"/>')
 points={1:(478,259),2:(507,286),3:(540,257),4:(665,233)}
 nx,ny=points[3]
 f.add(f'<circle cx="{nx}" cy="{ny}" r="46" fill="none" stroke="{gold}" stroke-width="1.5" stroke-dasharray="4 3"/>')
 f.line(*points[1],*points[2],blue,1.7);f.line(*points[2],*points[3],green,1.7)
 for i,(x,y) in points.items():
  c=idc(i);f.circle(x,y,6,c);f.txt(x,y-11,i,16,True,c)
 f.txt(586,251,'ε',15,c=gold,anchor='start')
 f.txt(514,334,'1, 2, 3 → ID A',18,True,blue);f.txt(665,256,'별도 ID',14,c=muted)
 f.line(402,346,702,346,grid,1)
 f.txt(549,367,'비교 커버리지',17,True)
 x0,y0,x1,y1=434,455,643,382
 for v in [0,.5,1]:
  y=y0-(y0-y1)*v;f.line(x0,y,x1,y,grid,1);f.txt(x0-8,y+4,f'{v:.0%}',12,c=muted,anchor='end')
 for r in [0,20,40]:
  x=x0+(x1-x0)*r/40;f.txt(x,y0+15,r,12,c=muted)
 for m,c in [(5,blue),(10,green),(20,purple)]:
  pp=lambda r:1-(1-(m-1)/99)**r
  f.poly([(x0+(x1-x0)*r/40,y0-(y0-y1)*pp(r)) for r in range(41)],c,2.2)
 for y,t,c in [(382,'m=20',purple),(399,'m=10',green),(429,'m=5',blue)]:f.txt(650,y,t,13,True,c,'start')
 f.txt(683,470,'회',12,c=muted)
 f.txt(549,486,'N=100, m: 파티션 크기',12,c=muted)
 f.save('cdp')
cdp()
