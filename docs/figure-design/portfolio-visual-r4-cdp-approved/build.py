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

def idc(i):return {1:blue,2:blue,3:gold,4:muted}.get(i,muted)
def matp(f,x,y,ids,hot,inactive=None,s=12):
 n=len(ids);k=4
 for i,v in enumerate(ids):
  c='#a2afb8' if v==inactive else idc(v)
  f.txt(x+(i+.5)*s,y-6,v,11.5,b=isinstance(v,int) and v<=4,c=c)
  f.txt(x-6,y+(i+.75)*s,v,11.5,b=isinstance(v,int) and v<=4,c=c,anchor='end')
 for i in range(n):
  for j in range(n):
   a,b=ids[i],ids[j];same=i//k==j//k
   c='#dceaf3' if same else '#fafbfd'
   if inactive in (a,b):c='#edf0f2'
   elif a!=b and set((a,b))==set(hot):c=green if hot==(2,3) else blue
   f.rect(x+j*s,y+i*s,s,s,c,'#dce5eb',0)
   if inactive in (a,b):f.line(x+j*s+2,y+i*s+2,x+(j+1)*s-2,y+(i+1)*s-2,'#d2dbe1',.6)
 for i in range(0,n,k):
  selected=all(a in ids[i:i+k] for a in hot)
  f.add(f'<rect x="{x+i*s}" y="{y+i*s}" width="{k*s}" height="{k*s}" rx="2" fill="none" stroke="{green if selected and hot==(2,3) else blue if selected else "#9bb2c3"}" stroke-width="{1.8 if selected else 1.1}"/>')
 f.add(f'<rect x="{x}" y="{y}" width="{n*s}" height="{n*s}" rx="2" fill="none" stroke="#bacbd7" stroke-width="1"/>')
def state(f,cx,y,merged):
 xs=[cx-51,cx-17,cx+17,cx+51];end=xs[len(merged)-1]
 f.rect(xs[0]-14,y-15,end-xs[0]+28,30,'#e1eef6','#9dbcd0',15)
 for i,x in enumerate(xs,1):
  c=idc(i);f.circle(x,y,10,'white',c);f.txt(x,y+5,i,14,True,c)
 f.txt((xs[0]+end)/2,y+31,'ID A',14,True,blue)
def cdp():
 f=Fig(510,'CDP: partitioned candidate comparison and local density clustering')
 f.txt(20,22,'고객 정보 예시',14,True,anchor='start');f.txt(698,22,'가상 데이터',11,c=muted,anchor='end')
 cols=[(27,'ID'),(60,'유형'),(105,'이름'),(163,'생일'),(239,'휴대폰'),(334,'이메일'),(396,'…'),(459,'거주지'),(546,'주문자'),(632,'배송지')]
 for x,t in cols:f.txt(x,42,t,12,c=muted)
 f.line(18,48,702,48,grid,1)
 records=[
 (1,'회원','홍길동','1990.05.12','010-12**-56**','h***@kakao.com','…',('강남 A아파트','101-1203'),'—',('—','')),
 (2,'회원','홍길동','1990.05.12','010-98**-54**','g***@gmail.com','…',('강남 A아파트','101동 1203호'),'—',('—','')),
 (3,'비회원','—','—','010-98**-54**','—','…',('—',''),'홍길동',('강남 A아파트','101-1203')),
 (4,'회원','박성재','1993.11.08','010-43**-87**','p***@gmail.com','…',('해운대 B아파트','102-503'),'—',('—',''))]
 for j,rec in enumerate(records):
  rid=rec[0];y=65+j*29
  if rid==3:f.rect(18,y-16,684,28,'#fcf3e9')
  for (x,_),t in zip(cols,rec):
   c=idc(rid) if x==27 else blue if (x==459 and rid in (1,2)) or (x==632 and rid==3) or (x==163 and rid in (1,2)) else green if x==239 and rid in (2,3) else muted if x==396 else ink
   if isinstance(t,tuple):
    if t[1]:
     f.txt(x,y-3,t[0],11.5,c=c);f.txt(x,y+9,t[1],11.5,c=c)
    else:f.txt(x,y+3,t[0],11.5,c=c)
   else:f.txt(x,y+3,t,11.5 if x!=27 else 13,x==27,c)
  f.line(18,y+12,702,y+12,grid,.8)
 f.line(18,167,702,167,grid,1)
 f.txt(20,189,'Partitioned DBSCAN',14,True,anchor='start')
 for cx,t in [(105,'1회차'),(302,'2회차')]:f.txt(cx,212,t,13,True)
 # Each ellipsis marks unshown records in that same partition, not a singleton record.
 matp(f,33,235,[1,2,5,'…',3,4,6,'…',7,8,9,'…'],(1,2))
 matp(f,230,235,[1,5,6,'…',7,8,9,'…',2,3,4,'…'],(2,3),inactive=1)
 f.arrow(182,304,212,304);f.txt(197,292,'Shuffle',11,c=muted)
 f.txt(105,399,'1 ↔ 2',15,True,blue);f.txt(105,415,'이름, 생일, 거주지',12,c=muted)
 f.txt(302,399,'대표 2 ↔ 3',15,True,green);f.txt(302,415,'주문자, 배송지, 휴대폰',12,c=muted)
 f.line(18,426,374,426,grid,1)
 f.txt(20,445,'증분 통합',12,True,anchor='start')
 state(f,105,468,[1,2]);state(f,302,468,[1,2,3])
 f.arrow(174,468,233,468)
 # Arrow originates at the selected partition's right face.
 f.arrow(374,355,422,355,green)
 f.txt(398,344,'DBSCAN',10.5,c=green)
 # Actual scatter-style schematic of one selected partition, not global membership.
 f.txt(552,190,'파티션 내부 분포',12,True)
 x0,y0,x1,y1=429,375,696,213
 f.line(x0,y0,x1,y0,grid,1.25);f.line(x0,y0,x0,y1,grid,1.25)
 for xx in [489,556,623,690]:f.line(xx,y0,xx,y0+4,grid,1)
 for yy in [230,277,325]:f.line(x0-4,yy,x0,yy,grid,1)
 f.add('<ellipse cx="497" cy="267" rx="49" ry="40" fill="#e4eff6"/>')
 f.add('<ellipse cx="630" cy="320" rx="34" ry="22" fill="#e4f1ed"/>')
 cloudA=[(471,249),(483,236),(497,249),(473,269),(487,284),(503,279),(511,253),(500,296),(522,294)]
 cloudB=[(607,315),(616,328),(628,312),(636,332),(645,319),(650,306)]
 for x,y in cloudA:f.circle(x,y,3.6,blue)
 for x,y in cloudB:f.circle(x,y,3.6,green)
 for x,y in [(450,330),(575,235),(678,349)]:f.circle(x,y,3.5,'#9eb0bc')
 p2=(515,273);p3=(542,267);p4=(661,231)
 f.add(f'<circle cx="{p3[0]}" cy="{p3[1]}" r="34" fill="none" stroke="{gold}" stroke-width="1.2" stroke-dasharray="3 3"/>')
 for i,(x,y) in [(2,p2),(3,p3),(4,p4)]:
  f.circle(x,y,5.6,idc(i));f.txt(x,y-10,i,13,True,idc(i))
 f.txt(577,261,'ε',12,c=gold,anchor='start')
 f.txt(498,319,'2, 3 → ID A',13,True,blue)
 f.txt(661,250,'별도',11,c=muted)
 f.txt(630,356,'다른 군집',11,c=muted)
 f.line(410,386,702,386,grid,1)
 f.txt(552,405,'비교 커버리지',12,True)
 x0,y0,x1,y1=435,478,644,421
 for v in [0,.5,1]:
  y=y0-(y0-y1)*v;f.line(x0,y,x1,y,grid,1);f.txt(x0-7,y+4,f'{v:.0%}',11,c=muted,anchor='end')
 for r in [0,20,40]:
  x=x0+(x1-x0)*r/40;f.txt(x,y0+14,r,11,c=muted)
 for m,c in [(5,blue),(10,green),(20,purple)]:
  pp=lambda r:1-(1-(m-1)/99)**r
  f.poly([(x0+(x1-x0)*r/40,y0-(y0-y1)*pp(r)) for r in range(41)],c,2)
 for y,t,c in [(421,'m=20',purple),(435,'m=10',green),(452,'m=5',blue)]:f.txt(650,y,t,11.5,True,c,'start')
 f.txt(681,492,'회',11,c=muted);f.txt(552,505,'N=100, m: 파티션 크기',11,c=muted)
 f.save('cdp')
cdp()
