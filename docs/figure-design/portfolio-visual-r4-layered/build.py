from pathlib import Path
from html import escape
from math import sqrt,ceil,log
R=Path(__file__).parent
INK="#263b49"; SUB="#627582"; GRID="#d5dfe5"; BLUE="#477fa3"; GREEN="#41836e"; AMBER="#bc8849"; RED="#ad5657"; PURPLE="#82719f"; LIGHT="#f6f8fa"
class F:
 def __init__(self,w,h,title):
  self.w=w;self.h=h;self.a=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img"><title>{escape(title)}</title><defs><marker id="a" markerWidth="6" markerHeight="6" refX="5.4" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6z" fill="{SUB}"/></marker></defs><rect width="{w}" height="{h}" fill="white"/>']
 def t(self,x,y,s,n=12,b=False,c=INK,a="start"):
  self.a.append(f'<text x="{x}" y="{y}" font-family="Inter, Noto Sans CJK KR, sans-serif" font-size="{n}" font-weight="{500 if b else 400}" fill="{c}" text-anchor="{a}">{escape(s)}</text>')
 def rect(self,x,y,w,h,fill="none",stroke=GRID,r=2,sw=.8):
  self.a.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')
 def p(self,d,c=SUB,arrow=False,dash=False,sw=1):
  self.a.append(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{sw}"'+(' marker-end="url(#a)"' if arrow else '')+(' stroke-dasharray="3 3"' if dash else '')+'/>')
 def dot(self,x,y,r,c,stroke="none",sw=1):
  self.a.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="{stroke}" stroke-width="{sw}"/>')
 def save(self,name):(R/name).write_text("\n".join(self.a+["</svg>"])+"\n")
def strip(f,cx,y,w,h,colors):
 gap=2;cw=(w-gap*(len(colors)-1))/len(colors);x=cx-w/2
 for i,c in enumerate(colors):f.rect(x+i*(cw+gap),y,cw,h,c,"none",1.1)
def op(f,cx,y,w,h,label,sub=None):
 f.rect(cx-w/2,y,w,h,"#f4f7f9","#b7cad6",3)
 f.t(cx,y+17,label,13,True,INK,"middle")
 if sub:f.t(cx,y+30,sub,10.5,False,SUB,"middle")
B=["#d7e6ef","#80aac4","#c4dce9",BLUE,"#dce8ef","#7ba2b9"]
V=[[BLUE,B[0],BLUE,B[1],GREEN,"#bcd4c9",PURPLE,"#d7cfe4"],[B[1],B[0],BLUE,B[2],"#bcd4c9",GREEN,"#d7cfe4",PURPLE],[B[0],BLUE,B[2],B[1],GREEN,"#bcd4c9",PURPLE,"#d7cfe4"]]
def lbm(w,mobile):
 # 4 logical lanes, aligned through Encoder and physically branching to heads
 h=415 if not mobile else 433
 f=F(w,h,"LBM: layered representation architecture")
 cx=w/2; inner=480 if not mobile else 320;left=cx-inner/2;right=cx+inner/2
 pages=[cx-inner/3,cx,cx+inner/3]
 f.t(cx,16,"Session",12,True,INK,"middle")
 for p,i in zip(pages,range(3)):
  f.t(p,33,f"Page {i+1}",11,False,SUB,"middle")
  ew=96 if not mobile else 80
  f.rect(p-ew/2,40,ew,20,"#fff",GRID,2)
  f.t(p,54,["View / type","Click / UI","Scroll / pos."][i],10.8,False,INK,"middle")
 f.p(f"M{pages[0]} 60 V66 H{cx} M{pages[2]} 60 V66 H{cx} M{cx} 60 V72",arrow=True)
 op(f,cx,73,inner,25,"Page Vectorization")
 # vectors grouped by features, preserve per-page vector columns
 for p,colors in zip(pages,V):strip(f,p,106,96 if not mobile else 82,13,colors)
 if not mobile:
  f.t(right+13,111,"Event / target",10.5,False,SUB)
  f.t(right+13,123,"/ parameter",10.5,False,SUB)
 f.p(f"M{cx} 121 V129",arrow=True)
 op(f,cx,132,inner,25,"Tokenizer")
 lanes=[left+inner*(i+.5)/4 for i in range(4)]
 role=["CLS","P1","MASK","P3"];cols=[GREEN,BLUE,AMBER,BLUE];fills=["#e7f2ed","#eaf2f7","#fbf2e6","#eaf2f7"]
 tw=inner/4-12
 for x,s,c,bg in zip(lanes,role,cols,fills):
  f.rect(x-tw/2,165,tw,22,bg,c,2)
  f.t(x,180,s,12,True,c,"middle")
 f.p(f"M{cx} 187 V195",arrow=True)
 # addition is shown as a distinct layer; timestamp labels are illustrative, not model dimensions
 op(f,cx,198,inner,25,"+ Time-aware Positional Encoding")
 if not mobile:f.t(right+13,215,"elapsed time",10.5,False,SUB)
 for x,t in zip(lanes,["—","0 s","12 s","24 s"]):
  f.t(x,236,t,10.5,False,SUB,"middle")
 # Encoder contains actual token connectivity schematic, 4 input/output lanes
 ey=243;eh=78
 f.rect(left,ey,inner,eh,"#f7fafb","#a8bfce",3)
 f.t(cx,ey+16,"Transformer Encoder",13,True,INK,"middle")
 iy=ey+29;oy=ey+56
 for a in lanes:
  for b in lanes:f.p(f"M{a} {iy+5} L{b} {oy-5}","#b9cdd9",sw=.7)
 for x,c in zip(lanes,cols):
  f.rect(x-9,iy-5,18,10,c,"none",1.5);f.rect(x-9,oy-5,18,10,c,"none",1.5)
 f.t(right-12,ey+70,"Self-attention",9.8,False,SUB,"end")
 # output branches: CLS first lane -> MTL; masked token third -> reconstruction.
 headw=(inner-16)/2; head1=left+headw/2;head2=right-headw/2;hy=343
 for ix,dest in [(0,head1),(2,head2)]:
  x=lanes[ix];f.p(f"M{x} {ey+eh} V332 H{dest} V{hy-3}",cols[ix],True)
 f.t(lanes[0]-10,331,"CLS",10.5,True,GREEN,"end")
 f.t(lanes[2]-7,331,"MASK",10.5,True,AMBER,"end")
 f.rect(left,hy,headw,25,"#f0f6f3","#a5c6b8",3);f.rect(right-headw,hy,headw,25,"#fcf5ec","#d8bd98",3)
 f.t(head1,hy+17,"MTL Head (CLS)",12.5,True,GREEN,"middle");f.t(head2,hy+17,"Token Head (MASK)",12.5,True,AMBER,"middle")
 if mobile:
  for i,(a,b) in enumerate([("Purchase","Login"),("Mobile","Revisit")]):
   for j,t in enumerate([a,b]):
    xx=left+headw*(.25+.5*j);yy=hy+39+i*25;f.dot(xx,yy,3.2,GREEN);f.t(xx,yy+13,t,10.5,False,INK,"middle")
  f.p(f"M{head2} {hy+25} V{hy+37}",AMBER,True)
  strip(f,head2,hy+42,headw-22,14,[AMBER,"#dfc39c",AMBER,"#f1e0c9",AMBER,"#dfc39c"])
  f.t(head2,hy+72,"Masked vector",10.5,False,SUB,"middle")
 else:
  sy=hy+38;f.p(f"M{head1} {hy+25} V{sy-4}",GREEN)
  f.p(f"M{left+25} {sy-4} H{left+headw-25}",GREEN)
  for i,t in enumerate(["Purchase","Login","Mobile","Revisit"]):
   x=left+25+(headw-50)*i/3;f.p(f"M{x} {sy-4} V{sy}",GREEN);f.dot(x,sy+2,3,GREEN);f.t(x,sy+18,t,10.4,False,INK,"middle")
  f.p(f"M{head2} {hy+25} V{hy+34}",AMBER,True);strip(f,head2,hy+40,headw-64,12,[AMBER,"#dfc39c",AMBER,"#f1e0c9",AMBER,"#dfc39c"]);f.t(head2,hy+65,"Masked vector reconstruction",10.5,False,SUB,"middle")
 return f
# CDP: 4 rows only, thin grid and signed values.
def weights(f,x,y,w):
 f.t(x,y+14,"Feature score",13,True)
 f.t(x,y+29,"초기 점수 예시",10.7,False,SUB)
 a=x+w*.62;b=x+w*.88
 f.t(a,y+46,"일치",11,False,SUB,"middle");f.t(b,y+46,"불일치",11,False,SUB,"middle")
 for i,(t,p,n) in enumerate([("이메일","+5","0"),("전화번호","+4","0"),("기념일","+0.6","−0.6"),("성별","0","−10")]):
  yy=y+65+i*20;f.p(f"M{x} {yy-13} H{x+w}",GRID,sw=.7);f.t(x,yy,t,11.5)
  f.t(a,yy,p,12,False,GREEN if p!="0" else SUB,"middle");f.t(b,yy,n,12,False,RED if n!="0" else SUB,"middle")
 f.t(x,y+145,"공개 초기 점수, 최신 운영값 아님",10.2,False,SUB)
D=[[1,2,3,4,5,6,7,8],[1,8,3,7,5,6,2,4]]
def matrix(f,x,y,w,s):
 f.t(x,y+14,"Partitioned DBSCAN",13,True)
 yy=y+53;step=s/8; positions=[x,x+w-s]
 for k,(xx,ids) in enumerate(zip(positions,D)):
  f.t(xx+s/2,yy-20,f"Day {k+1}",11.5,False,INK,"middle")
  for i,a in enumerate(ids):
   f.t(xx+(i+.5)*step,yy-6,str(a),10,False,SUB,"middle")
   for j in range(8):f.rect(xx+j*step,yy+i*step,step,step,"#91b8cf" if i//2==j//2 else "#f7f9fa",GRID,0,.6)
 f.p(f"M{x+s+6} {yy+s/2} H{x+w-s-6}",arrow=True);f.t(x+w/2,yy+s/2-7,"Shuffle",10,False,SUB,"middle")
 f.t(x+w/2,yy+s+17,"새 비교쌍: 1–8, 3–7, 2–4",10.8,False,BLUE,"middle")
POINTS=[(.19,.29),(.23,.36),(.29,.28),(.33,.37),(.25,.43),(.37,.45),(.75,.60),(.82,.67),(.72,.71),(.85,.76),(.77,.82),(.11,.82),(.91,.20)]
NEW=(.41,.34);EPS=.18;MIN=3
def dbscan(points):
 n=len(points);near=[[j for j,b in enumerate(points) if sqrt((a[0]-b[0])**2+(a[1]-b[1])**2)<=EPS] for a in points];labels=[-2]*n;cl=-1
 for i in range(n):
  if labels[i]!=-2:continue
  if len(near[i])<MIN:labels[i]=-1;continue
  cl+=1;labels[i]=cl;q=list(near[i])
  for j in q:
   if labels[j]==-1:labels[j]=cl
   if labels[j]!=-2:continue
   labels[j]=cl
   if len(near[j])>=MIN:q.extend(k for k in near[j] if k not in q)
 return labels,near
LABELS,NEAR=dbscan(POINTS+[NEW]);assert LABELS[-1]==LABELS[0] and LABELS[11]==LABELS[12]==-1
def scatter(f,x,y,w,s):
 f.t(x,y+14,"DBSCAN",13,True);f.t(x+w,y+14,"2D 예시",10.5,False,SUB,"end")
 px=x+(w-s)/2;py=y+26;f.rect(px,py,s,s,"#f8fafb",GRID,0,.7)
 a=POINTS[2];cx=px+a[0]*s;cy=py+(1-a[1])*s
 f.a.append(f'<circle cx="{cx}" cy="{cy}" r="{EPS*s}" fill="#eaf2f7" fill-opacity=".6" stroke="{BLUE}" stroke-width=".9" stroke-dasharray="3 3"/>')
 for i,(u,v) in enumerate(POINTS+[NEW]):
  xx=px+u*s;yy=py+(1-v)*s;lab=LABELS[i]
  if i==len(POINTS):f.dot(xx,yy,4.5,"#fff",AMBER,1.5);f.dot(xx,yy,2.1,AMBER)
  else:f.dot(xx,yy,3,[BLUE,GREEN][lab] if lab>=0 else "#9aaab4")
 f.t(px+5,py+10,"Noise",10,False,SUB);f.t(px+s-6,py+12,"C2",10.5,False,GREEN,"end");f.t(px+4,py+s-6,"C1",10.5,False,BLUE);f.t(cx-4,cy+EPS*s+12,"ε",11,False,BLUE)
 fx=px+NEW[0]*s;fy=py+(1-NEW[1])*s;f.p(f"M{fx+5} {fy-2} l14 -9",AMBER);f.t(fx+21,fy-11,"신규",10,False,AMBER)
 f.t(x+w/2,py+s+16,"ε=.18, min_samples=3",10.4,False,SUB,"middle")
def curve(f,x,y,w,h):
 f.t(x,y+14,"반복 재분할별 비교 기회",13,True); f.t(x+w,y+14,"독립 균등 재분할, N=100 (이론값)",10.5,False,SUB,"end")
 px=x+36;py=y+36;pw=w-44;ph=h-59
 for p in [0,.5,1]:
  yy=py+ph*(1-p);f.p(f"M{px} {yy} H{px+pw}",GRID,sw=.7);f.t(px-6,yy+3,f"{p*100:.0f}%",10,False,SUB,"end")
 f.p(f"M{px} {py+ph*.1} H{px+pw}",SUB,dash=True,sw=.8)
 for i,(m,c) in enumerate([(5,BLUE),(10,GREEN),(20,AMBER)]):
  pts=[(px+pw*r/60,py+ph*(1-(m-1)/99)**r) for r in range(61)];f.p("M"+" L".join(f"{a:.2f} {b:.2f}" for a,b in pts),c,sw=1.9)
  r=ceil(log(.1)/log(1-(m-1)/99));f.dot(px+pw*r/60,py+ph*(1-(m-1)/99)**r,2.6,c)
  lx=x+8+i*(w-12)/3;f.p(f"M{lx} {y+25} h10",c,sw=1.8);f.t(lx+14,y+28,f"m={m}: {r}회",10.5,False,c)
 f.p(f"M{px} {py} V{py+ph} H{px+pw}",SUB)
 for r in [0,20,40,60]:f.t(px+pw*r/60,py+ph+13,str(r),10,False,SUB,"middle")
 # short status rather than prose
 f.t(x+w/2,y+h-1,"90% 도달 회차 / 실측 매칭률 아님",10.5,False,SUB,"middle")
def cdp(w,mobile):
 if not mobile:
  f=F(w,337,"CDP: signed score, partitioned search and clustering")
  weights(f,12,8,166);f.p("M190 15 V172",GRID)
  matrix(f,207,8,280,100);f.p("M503 15 V172",GRID)
  scatter(f,519,8,189,130);f.p("M12 186 H708",GRID)
  curve(f,12,189,696,142)
 else:
  f=F(w,737,"CDP: signed score, partitioned search and clustering")
  weights(f,14,8,322);f.p("M14 165 H336",GRID)
  matrix(f,14,173,322,118);f.p("M14 368 H336",GRID)
  scatter(f,14,378,322,171);f.p("M14 598 H336",GRID)
  # use a compact chart with more label clearance than desktop
  curve(f,14,600,322,134)
 return f
for w in (720,350):
 for n,fun in [("lbm",lbm),("cdp",cdp)]:fun(w,w==350).save(n+("-mobile" if w==350 else "")+".svg")
