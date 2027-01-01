from pathlib import Path
from html import escape
from math import sqrt,ceil,log
R=Path(__file__).parent
INK="#253849"; SUB="#536978"; GRID="#d9e1e7"; BLUE="#3d7da9"; GREEN="#34816c"; AMBER="#ae742c"; RED="#a84945"; PURPLE="#7965a1"
class F:
 def __init__(self,w,h,title):
  self.w=w;self.h=h;self.a=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img"><title>{escape(title)}</title><defs><marker id="arr" markerWidth="6" markerHeight="6" refX="5.5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6z" fill="{SUB}"/></marker></defs><rect width="{w}" height="{h}" fill="white"/>']
 def t(self,x,y,s,n=12,b=False,c=INK,a="start"):
  self.a.append(f'<text x="{x}" y="{y}" font-family="Noto Sans CJK KR, sans-serif" font-size="{n}" font-weight="{600 if b else 400}" fill="{c}" text-anchor="{a}">{escape(s)}</text>')
 def rect(self,x,y,w,h,fill="none",stroke=GRID,r=2,sw=1):
  self.a.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')
 def p(self,d,c=SUB,arrow=False,dash=False,sw=1.1):
  self.a.append(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{sw}"'+(' marker-end="url(#arr)"' if arrow else '')+(' stroke-dasharray="3 3"' if dash else '')+'/>')
 def dot(self,x,y,r,c,stroke="none",sw=1):
  self.a.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="{stroke}" stroke-width="{sw}"/>')
 def save(self,name):(R/name).write_text("\n".join(self.a+["</svg>"])+"\n")
def strip(f,x,y,w,h,values,colors):
 gap=2;cw=(w-gap*(len(values)-1))/len(values)
 for i,b in enumerate(values):f.rect(x+i*(cw+gap),y,cw,h,colors[b],"none",1.5)
B=["#e0e9ef","#9bbdd2","#548bb1","#b5cedd","#d5e3ed","#739eb9"]
V=[[0,1,2,3,4,5,0,1,2,3,4,5],[3,0,5,0,1,2,3,4,5,0,1,2],[0,1,2,3,4,5,0,1,2,3,4,5]]
def frame(f,x,y,w,h,title):
 f.rect(x,y,w,h,"#fff",GRID,4);f.t(x+10,y+21,title,13.5,True)
def features(f,x,y,w,h,mobile=False):
 frame(f,x,y,w,h,"Page-level Feature")
 f.t(x+10,y+39,"Session / Page / Event / Parameter",10.3 if not mobile else 12,False,SUB)
 f.t(x+10,y+60,"Page 2",12,True,BLUE)
 f.t(x+10,y+78,"Event",10.5,True,SUB); f.t(x+w*.44,y+78,"Parameter 예시",10.5,True,SUB)
 f.p(f"M{x+10} {y+83} H{x+w-10}",GRID)
 for i,(a,b) in enumerate([("View","상품 유형"),("Click","UI 요소"),("Scroll","스크롤 위치")]):
  yy=y+98+i*20;f.t(x+10,yy,a,11.5);f.t(x+w*.44,yy,b,11.5);f.p(f"M{x+10} {yy+5} H{x+w-10}",GRID,sw=.65)
 f.p(f"M{x+w/2} {y+146} V{y+158}",arrow=True)
 gw=(w-26)/3
 for i,(a,c) in enumerate([("Event 통계",BLUE),("대상/요소",GREEN),("Parameter",PURPLE)]):
  xx=x+10+i*(gw+3);f.t(xx+gw/2,y+174,a,10 if not mobile else 11,False,c,"middle");strip(f,xx,y+181,gw,15,[0,1,0,1],[c,"#dfe8ed"])
 f.t(x+w/2,y+211,"Page Vector",11.5,True,INK,"middle")
 f.t(x+w/2,y+229,"NLP 토큰화와 유사한 의미 단위 구성" if mobile else "NLP 토큰화와 유사한 구성",10.5 if not mobile else 11,False,SUB,"middle")
def tokens(f,x,y,w,h,mobile=False):
 frame(f,x,y,w,h,"Tokenization + Time-aware PE")
 vx=x+42; vw=w-55
 for i,row in enumerate(V):
  yy=y+35+i*20;f.t(x+10,yy+11,f"P{i+1}",11,False,SUB);strip(f,vx,yy,vw,13,row,B)
 f.p(f"M{x+w/2} {y+91} V{y+103}",arrow=True)
 gap=5;tw=(w-20-3*gap)/4
 for i,(s,c,bg) in enumerate([("CLS",GREEN,"#e6f2ec"),("P1",BLUE,"#e9f2f8"),("MASK",AMBER,"#fbf1e4"),("P3",BLUE,"#e9f2f8")]):
  xx=x+10+i*(tw+gap);f.rect(xx,y+107,tw,23,bg,c,3);f.t(xx+tw/2,y+123,s,10.6 if not mobile else 12,True,c,"middle")
 f.t(x+10,y+151,"같은 순서, 다른 시간 간격",10.8,True)
 start=x+32; end=x+w-14
 for i,times in enumerate([[0,12,24],[0,45,90]]):
  yy=y+174+i*28;f.t(x+10,yy+3,"AB"[i],10,True,SUB);f.p(f"M{start} {yy} H{end}",GRID)
  for j,t in enumerate(times):
   px=start+(end-start)*t/90;f.dot(px,yy,3.3,[BLUE,GREEN,AMBER][j]);f.t(px,yy-7,str(t),9.5,False,SUB,"middle")
 f.t(x+w/2,y+229,"세션 시작 후 경과 시간 (s), 예시",10,False,SUB,"middle")
def encoder(f,x,y,w,h,mobile=False):
 frame(f,x,y,w,h,"Transformer Encoder")
 xx1=x+49;xx2=x+w*.52;xx3=x+w*.69;yy=[y+59+i*31 for i in range(4)]
 f.t(x+10,y+38,"Input",10.5,False,SUB);f.t(xx2-3,y+38,"Self-attention",10.5,False,SUB,"middle");f.t(xx3,y+38,"Output",10.5,False,SUB)
 for a in yy:
  for b in yy:f.p(f"M{xx1+13} {a} L{xx2-8} {b}","#afc7d7",sw=.8)
 for a,role,c in zip(yy,["CLS","P1","MASK","P3"],[GREEN,BLUE,AMBER,BLUE]):
  f.t(x+9,a+4,role,10.5,True,c);f.rect(xx1,a-7,13,14,c,"none",2);f.rect(xx2-8,a-7,15,14,c,"none",2);strip(f,xx3,a-6,x+w-10-xx3,12,[0,1,0,2,1,0],[c,"#c4d5df","#e3eaf0"])
 f.t(x+w/2,y+198,"페이지 간의 문맥을 학습",11.5,False,INK,"middle");f.t(x+w/2,y+216,"접속과 색은 모델 구조의 개념 표현",10,False,SUB,"middle")
def heads(f,x,y,w,h):
 gap=12;pw=(w-gap)/2;f.rect(x,y,pw,h,"#fff",GRID,4);f.rect(x+pw+gap,y,pw,h,"#fff",GRID,4)
 f.t(x+10,y+20,"Token Head (MASK)",12.5,True,AMBER);f.t(x+10,y+37,"Masked Vector 복원",10.8)
 strip(f,x+11,y+46,pw-22,14,[0,1,0,2,0,1,0,2],[AMBER,"#ebd4ae","#f6e9d6"])
 f.t(x+pw+gap+10,y+20,"CLS Output",13,True,GREEN);strip(f,x+pw+gap+11,y+29,pw-22,13,[0,1,0,2,0,1,0,2],[GREEN,"#a5cabc","#dbeae3"])
 f.t(x+pw+gap+10,y+57,"CLS Head / 4종 분류 과제",10.5);f.t(x+pw+gap+10,y+73,"Session Embedding 활용",10.5,False,GREEN)
def lbm(w,mobile):
 if not mobile:
  f=F(w,354,"LBM Page feature와 Transformer 학습");features(f,10,8,205,239);tokens(f,232,8,220,239);encoder(f,469,8,241,239)
  f.p("M215 126 H229",arrow=True);f.p("M452 126 H466",arrow=True);f.p("M589 247 V255 H448 V264",arrow=True);f.p("M589 255 H627 V264",arrow=True);heads(f,365,267,345,80)
  f.t(12,276,"Embedding 평가 및 활용",12,True);f.t(12,297,"HDBSCAN / Silhouette Score",11.5);f.t(12,315,"오디언스, 비회원 추천, CDP",11.5,False,SUB);f.t(12,333,"벡터 값, 차원, 시간은 설명용",10,False,SUB)
 else:
  f=F(w,880,"LBM Page feature와 Transformer 학습");features(f,10,8,330,239,True);f.p("M175 247 V259",arrow=True);tokens(f,10,263,330,239,True);f.p("M175 502 V514",arrow=True);encoder(f,10,518,330,239,True);f.p("M175 757 V765 H90 V772",arrow=True);f.p("M175 765 H260 V772",arrow=True);heads(f,10,776,330,80);f.t(175,873,"HDBSCAN / Silhouette, 임베딩 활용",10,False,SUB,"middle")
 return f
ROWS=[("이메일","+5","0",5,0),("전화번호","+4","0",4,0),("거주지","+2","0",2,0),("이름","+1","0",1,0),("기념일","+0.6","−0.6",.6,-.6),("성별","0","−10",0,-10)]
def weights(f,x,y,w,h,mobile=False):
 frame(f,x,y,w,h,"속성별 매칭 점수");f.t(x+10,y+39,"초기 공개 점수 예시",10.5,False,SUB);f.t(x+10,y+58,"Feature",10.5,True,SUB)
 for i,s in enumerate(["일치","불일치"]):f.t(x+w*(.60+.25*i),y+58,s,10.8,True,SUB,"middle")
 for i,(a,p,n,pv,nv) in enumerate(ROWS):
  yy=y+75+i*22;f.p(f"M{x+10} {yy-13} H{x+w-10}",GRID,sw=.8);f.t(x+10,yy,a,11.5)
  for xx,s,v in [(x+w*.60,p,pv),(x+w*.85,n,nv)]:
   if v!=0:f.rect(xx-20,yy-13,40,17,"#e8f3ee" if v>0 else "#f9e9e8","none",2)
   f.t(xx,yy,s,12,True,GREEN if v>0 else RED if v<0 else SUB,"middle")
 f.t(x+10,y+211,"수신자 중복 +1, 배송지 중복 +1.4",10,False,SUB);f.t(x+10,y+227,"행동 벡터: cosine similarity",10,False,SUB);f.t(x+10,y+244,"최신 운영 가중치 아님",10,False,SUB)
D=[[1,2,3,4,5,6,7,8],[1,8,3,7,5,6,2,4]]
def comparison(f,x,y,w,h,mobile=False):
 frame(f,x,y,w,h,"Partitioned DBSCAN");f.t(x+10,y+39,"매 회 파티션을 재구성",10.5,False,SUB)
 s=83 if not mobile else 120; step=s/8;x1=x+14;x2=x+w-11-s;my=y+76
 for k,(xx,ids) in enumerate(zip([x1,x2],D)):
  f.t(xx+s/2,my-25,f"Day {k+1}",11.5,True,INK,"middle")
  for i,a in enumerate(ids):
   f.t(xx+(i+.5)*step,my-7,str(a),10,False,SUB,"middle")
   for j in range(8):f.rect(xx+j*step,my+i*step,step,step,"#91b8cf" if i//2==j//2 else "#f6f9fa",GRID,0,.65)
 f.p(f"M{x1+s+4} {my+s/2} H{x2-4}",arrow=True);f.t(x+w/2,my+s/2-8,"Shuffle",9.5,False,SUB,"middle")
 ly=my+s+18;f.rect(x+11,ly-9,10,10,"#91b8cf","none",0);f.t(x+26,ly,"파티션 내부 비교 영역",10.5);f.t(x+11,ly+22,"신규 비교쌍: 1–8, 3–7, 2–4",10.5,True,BLUE);f.t(x+11,ly+39,"전체를 매번 비교하지 않는 Lazy 구조",9.5 if not mobile else 10.5,False,SUB);f.t(x+11,ly+54,"후보 비교 ≠ 실제 고객 병합",10,False,SUB)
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
LABELS,NEAR=dbscan(POINTS+[NEW]);assert LABELS[-1]==LABELS[0] and len(NEAR[2])>=MIN and LABELS[11]==LABELS[12]==-1
def cluster(f,x,y,w,h,mobile=False):
 frame(f,x,y,w,h,"DBSCAN 군집화 예시");f.t(x+10,y+39,"이웃 탐색 및 밀도 기반 군집",10.5,False,SUB)
 s=144 if not mobile else 180;px=x+(w-s)/2;py=y+49;f.rect(px,py,s,s,"#fafcfd",GRID,0,.8)
 a=POINTS[2];cx=px+a[0]*s;cy=py+(1-a[1])*s
 f.a.append(f'<circle cx="{cx}" cy="{cy}" r="{EPS*s}" fill="#e8f2f7" fill-opacity=".55" stroke="{BLUE}" stroke-width="1" stroke-dasharray="3 3"/>');f.t(cx-10,cy+EPS*s+12,"ε",11,True,BLUE)
 for i,(u,v) in enumerate(POINTS+[NEW]):
  xx=px+u*s;yy=py+(1-v)*s;lab=LABELS[i]
  if i==len(POINTS):f.dot(xx,yy,5,"#fff",AMBER,1.6);f.dot(xx,yy,2.3,AMBER)
  else:f.dot(xx,yy,3.5,[BLUE,GREEN][lab] if lab>=0 else "#9aa9b2")
 f.t(px+9,py+11,"Noise",9.6,False,SUB);f.t(px+s-9,py+13,"C2",11,True,GREEN,"end");f.t(px+9,py+s-9,"C1",11,True,BLUE)
 fx=px+NEW[0]*s;fy=py+(1-NEW[1])*s;f.p(f"M{fx+6} {fy-3} l18 -12",AMBER);f.t(fx+25,fy-14,"신규",10,True,AMBER)
 yy=py+s+19;f.t(x+10,yy,"신규 기록은 C1 군집으로 연결",10.5,True);f.t(x+10,yy+17,"2D 가상 예시, ε=0.18, min_samples=3",9.8,False,SUB);f.t(x+10,yy+33,"운영 데이터 및 파라미터 아님",10,False,SUB)
def convergence(f,x,y,w,h):
 f.t(x+5,y+14,"반복 재분할에 따른 후보 비교 기회",13,True);f.t(x+5,y+31,"N=100, 균등 독립 재분할 (이론값)",10.5,False,SUB)
 px=x+38;py=y+51;pw=w-48;ph=h-87
 for p in [0,.5,1]:
  yy=py+ph*(1-p);f.p(f"M{px} {yy} H{px+pw}",GRID,sw=.8);f.t(px-6,yy+3,f"{p*100:.0f}%",9.5,False,SUB,"end")
 f.p(f"M{px} {py+ph*.1} H{px+pw}",SUB,dash=True,sw=.8)
 for i,(m,c) in enumerate([(5,BLUE),(10,GREEN),(20,AMBER)]):
  pts=[(px+pw*r/60,py+ph*(1-(m-1)/99)**r) for r in range(61)];f.p("M"+" L".join(f"{a:.2f} {b:.2f}" for a,b in pts),c,sw=2)
  r=ceil(log(.1)/log(1-(m-1)/99));f.dot(px+pw*r/60,py+ph*(1-(m-1)/99)**r,2.5,c)
  lx=x+9+i*(w-16)/3;f.p(f"M{lx} {y+41} h12",c,sw=2);f.t(lx+16,y+44,f"m={m}: {r}회",10,False,c)
 f.p(f"M{px} {py} V{py+ph} H{px+pw}",SUB)
 for r in [0,20,40,60]:f.t(px+pw*r/60,py+ph+14,str(r),9.5,False,SUB,"middle")
 f.t(x+w/2,y+h-3,"반복 회차 / 90% 비교 기회 도달 횟수",10,False,SUB,"middle")
def score_example(f,x,y,w):
 f.t(x+5,y+14,"일치/불일치 부분 점수 예시",12,True)
 f.t(x+5,y+35,"A",11,True,GREEN);f.t(x+24,y+35,"이메일 +5, 전화번호 +4",10.5);f.t(x+w-5,y+35,"+9",13,True,GREEN,"end")
 f.t(x+5,y+57,"B",11,True,RED);f.t(x+24,y+57,"이메일 +5, 성별 −10",10.5);f.t(x+w-5,y+57,"−5",13,True,RED,"end")
 f.p(f"M{x+5} {y+67} H{x+w-5}",GRID);f.t(x+5,y+83,"나머지 속성 제외, 점수 합산 설명용",10,False,SUB);f.t(x+5,y+103,"실제 매칭/병합 판정과 다름",10,False,SUB)
def cdp(w,mobile):
 if not mobile:
  f=F(w,438,"CDP 매칭 점수, 분할 비교, 군집화");weights(f,10,8,222,253);comparison(f,242,8,230,253);cluster(f,482,8,228,253)
  f.p("M232 127 H239",arrow=True);f.p("M472 127 H479",arrow=True);convergence(f,8,270,415,156);f.p("M432 274 V419",GRID);score_example(f,444,273,266);f.t(449,399,"이론 비교 기회, 실측 정확도/시간 아님",10,False,SUB)
 else:
  f=F(w,1176,"CDP 매칭 점수, 분할 비교, 군집화");weights(f,10,8,330,253,True);score_example(f,12,266,326);f.p("M175 377 V387",arrow=True);comparison(f,10,391,330,280,True);f.p("M175 671 V679",arrow=True);cluster(f,10,683,330,292,True);convergence(f,10,984,330,176);f.t(175,1170,"이론 비교 기회, 실측 정확도/시간 아님",10,False,SUB,"middle")
 return f
for w in (720,350):
 for n,fun in [("lbm",lbm),("cdp",cdp)]:fun(w,w==350).save(n+("-mobile" if w==350 else "")+".svg")
