from pathlib import Path
from html import escape
R=Path(__file__).parent
INK="#213749"; SUB="#54697b"; LINE="#9bafbf"; BLUE="#3979a8"; GREEN="#3c8267"; ORANGE="#bc762e"; PALE="#edf4fa"; SAGE="#edf5ef"; CREAM="#fcf3e7"
class Fig:
 def __init__(self,w,h):
  self.a=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs><marker id="arr" markerWidth="6" markerHeight="6" refX="5.5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6z" fill="{SUB}"/></marker></defs><rect width="100%" height="100%" fill="white"/>']
 def t(self,x,y,s,n=14,b=False,c=INK,a="start"):
  self.a.append(f'<text x="{x}" y="{y}" font-family="Noto Sans CJK KR, sans-serif" font-size="{n}" font-weight="{700 if b else 400}" fill="{c}" text-anchor="{a}">{escape(s)}</text>')
 def rect(self,x,y,w,h,f="#f5f8fa",s=LINE,r=5):
  self.a.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" stroke="{s}"/>')
 def path(self,d,arrow=True,s=SUB,dash=False):
  self.a.append(f'<path d="{d}" fill="none" stroke="{s}" stroke-width="1.4"'+(' stroke-dasharray="4 3"' if dash else '')+(' marker-end="url(#arr)"' if arrow else '')+'/>')
 def dot(self,x,y,r=5,c=BLUE):
  self.a.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>')
 def block(self,x,y,w,h,title,sub="",f=PALE,c=BLUE):
  self.rect(x,y,w,h,f,LINE);self.t(x+w/2,y+21,title,14,True,c,"middle")
  if sub:self.t(x+w/2,y+39,sub,11,False,SUB,"middle")
 def vector(self,x,y,colors,w=13,h=18,gap=3):
  for i,c in enumerate(colors):self.rect(x+i*(w+gap),y,w,h,c,"none",2)
 def token(self,x,y,w,label,c=BLUE,f=PALE):
  self.rect(x,y,w,26,f,c,3);self.t(x+w/2,y+17,label,11,True,c,"middle")
 def save(self,name):
  (R/name).write_text("\n".join(self.a+["</svg>"]))
def heading(f,w,title,sub):
 f.t(16,26,title,18,True);f.t(16,47,sub,11,False,SUB)
def timeline(f,x,y,w,positions,name,show_labels=True):
 f.t(x,y+4,name,12,True)
 start=x+65; end=x+w-12
 f.path(f"M{start} {y} H{end}",False,"#bac8d3")
 for i,v in enumerate(positions):
  xx=start+(end-start)*v/90; f.dot(xx,y,5,[BLUE,GREEN,ORANGE][i])
  if show_labels:f.t(xx,y-10,f"{v}",10,False,SUB,"middle")
def legend(f,x,y):
 for i,(lab,c) in enumerate([("P1",BLUE),("P2",GREEN),("P3",ORANGE)]):
  f.dot(x+i*52,y-4,4,c);f.t(x+8+i*52,y,lab,10,False,SUB)
from math import log, ceil
PURPLE="#8063ae"; MAGENTA="#a96691"
def label(f,x,y,t,n=12,c=INK): f.t(x,y,t,n,True,c)
def outline(f,x,y,w,h,stroke="#cbd9e3"): f.rect(x,y,w,h,"#fff",stroke)
def event_card(f,x,y,w,title,sub,c):
 f.rect(x,y,w,57,"#f8fafc",LINE);f.t(x+9,y+18,title,12,True,c)
 f.t(x+9,y+38,sub,11,False,SUB)
def components(f,x,y,w,small=False):
 # all vector segment lengths are diagrammatic; actual field schema not represented.
 gap=5;group=(w-2*gap)/3
 colors=[BLUE,GREEN,PURPLE];labels=["Event 통계","대상/요소","Parameter 특징"]
 for i,(c,lab) in enumerate(zip(colors,labels)):
  xx=x+i*(group+gap);f.t(xx+group/2,y,lab,11 if small else 12,True,c,"middle")
  for j in range(4):
   cw=(group-9)/4
   f.rect(xx+3+j*(cw+1),y+9,cw-1,24,[c,"#dfebf2",c,"#bdc9d4"][j],"none",2)
 f.t(x+w/2,y+48,"한 페이지를 나타내는 feature vector / token",11 if small else 12,True,INK,"middle")
# LBM desktop, hierarchy, NLP analogy, time and training.
f=Fig(720,706)
heading(f,720,"이벤트와 파라미터를 페이지의 의미 단위로 표현하는 LBM","계층화된 행동 로그 → feature token → 시간 인식 표현 학습")
f.rect(16,62,688,100,"#f7f9fb","#d2dde5")
f.t(28,82,"자연어 처리와 유사한 전처리 관점",13,True)
f.t(28,104,"NLP",13,True,BLUE)
f.token(85,87,184,"상품을 자세히 봤다",BLUE,PALE)
f.path("M269 100 H297");f.t(305,104,"조사 정리, 형태소/기본형 토큰화",11,False,SUB);f.path("M509 100 H527")
for i,lab in enumerate(["상품","자세히","보다"]):f.token(532+i*52,87,48,lab,BLUE,PALE)
f.t(28,138,"LBM",13,True,GREEN)
f.token(85,121,184,"페이지 내 Event + Parameter",GREEN,SAGE)
f.path("M269 134 H297");f.t(305,138,"관련 요소 선택 및 수치/범주 인코딩",11,False,SUB);f.path("M509 134 H527")
f.token(532,121,152,"Page feature token",GREEN,SAGE)
f.t(360,154,"개념적 유사성: 실제 자연어 토크나이저를 사용한다는 뜻은 아님",9.5,False,SUB,"middle")
# actual hierarchy
f.t(16,184,"Session 안의 Page, Page 안의 Event, Event 안의 Parameter",14,True)
f.rect(16,195,688,160,"#f8fafc","#cbd9e3")
f.t(27,214,"Session",12,True)
for i,(name,c) in enumerate([("Page 1",BLUE),("Page 2",GREEN),("Page 3",ORANGE)]):f.token(103+i*117,200,107,name,c,SAGE if i==1 else PALE)
f.t(464,217,"페이지 순서 보존",10,False,SUB)
f.path("M273 226 V236 H360",False,GREEN)
f.path("M360 236 H137 V245",True,GREEN)
f.path("M360 236 V245",True,GREEN)
f.path("M360 236 H583 V245",True,GREEN)
for x,title,sub,c in [(27,"Event: 조회","Parameter: 대상, 유형",BLUE),(250,"Event: 클릭","Parameter: UI 요소",GREEN),(473,"Event: 스크롤","Parameter: 위치, 수치",PURPLE)]:event_card(f,x,248,220,title,sub,c)
f.t(360,325,"사용할 속성 선택, Event 및 요소 구분, Parameter 특징 인코딩",11,True,SUB,"middle")
f.t(360,344,"예시는 가상 이벤트/속성, 실제 서비스 필드 명세 아님",10,False,SUB,"middle")
f.path("M360 355 V369")
components(f,27,388,666)
f.rect(16,444,688,86,"#f7f9fb","#d2dde5")
f.t(28,463,"같은 방문 순서라도 경과 시간이 다르다",13,True)
legend(f,522,463)
timeline(f,28,489,662,[0,12,24],"Session A")
timeline(f,28,514,662,[0,45,90],"Session B")
f.t(690,525,"초 (가상)",10,False,SUB,"end")
# pipeline condensed; mask and time are input to encoder
f.rect(16,548,197,48,PALE,"#b6cddd")
f.t(114.5,567,"[CLS] + Masking",13,True,BLUE,"middle")
f.t(114.5,584,"+ Time-aware PE",12,True,BLUE,"middle")
f.path("M213 572 H234")
f.block(239,548,225,48,"Transformer Encoder","페이지 간 문맥과 시간 간격",PALE,BLUE)
f.path("M464 572 H485")
f.block(490,548,214,48,"CLS → Session embedding","학습된 세션 표현",SAGE,GREEN)
f.path("M351 596 V608 H169 V619")
f.path("M351 608 H535 V619")
f.block(16,623,334,48,"Token Head","가려진 Page Vector 복원",CREAM,ORANGE)
f.block(370,623,334,48,"CLS Head","여러 세션 분류 과제",SAGE,GREEN)
f.t(360,692,"검증 및 활용: HDBSCAN, Silhouette, 고객사별 적응, 추천 및 CDP",11,True,SUB,"middle")
f.save("lbm.svg")
# Mobile focal view, deliberately compact two-part figure.
f=Fig(350,1004)
heading(f,350,"페이지의 의미를 학습하는 LBM","Event, Parameter, Page의 계층적 표현")
f.rect(12,60,326,128,"#f7f9fb","#d2dde5")
f.t(22,80,"자연어 처리와의 개념적 대응",13,True)
f.t(22,100,"NLP",11,True,BLUE);f.t(74,100,"상품을 자세히 봤다",12,True)
f.path("M175 105 V115");f.t(175,127,"상품 / 자세히 / 보다",12,False,BLUE,"middle")
f.t(22,149,"LBM",11,True,GREEN);f.t(74,149,"Event와 Parameter → Feature token",11,True)
f.t(175,169,"불필요한 요소 정리와 의미 단위 인코딩 비교",10,False,SUB,"middle")
f.t(175,181,"NLP 토크나이저와 동일 알고리즘은 아님",9,False,SUB,"middle")
f.rect(12,201,326,213,"#f8fafc","#cbd9e3")
f.t(22,221,"Session",12,True)
for i,(name,c) in enumerate([("Page 1",BLUE),("Page 2",GREEN),("Page 3",ORANGE)]):f.token(22+i*101,229,96,name,c,SAGE if i==1 else PALE)
f.path("M171 255 V267")
for y,title,sub,c in [(272,"Event: 조회","Parameter: 대상, 유형",BLUE),(315,"Event: 클릭","Parameter: UI 요소",GREEN),(358,"Event: 스크롤","Parameter: 위치, 수치",PURPLE)]:
 f.rect(22,y,306,38,"#fff",LINE);f.t(31,y+15,title,11,True,c);f.t(318,y+26,sub,11,False,SUB,"end")
f.t(175,407,"가상 이벤트 및 속성 예시",10,False,SUB,"middle")
f.path("M175 415 V429")
f.t(175,445,"관련 속성 선택 및 인코딩",13,True,INK,"middle")
components(f,18,465,314,True)
f.rect(12,522,326,112,"#f7f9fb","#d2dde5")
f.t(22,540,"같은 방문 순서, 다른 시간 간격",13,True)
legend(f,176,554)
timeline(f,22,580,305,[0,12,24],"A");timeline(f,22,608,305,[0,45,90],"B")
f.t(175,627,"세션 시작 후 경과 시간 (초), 가상 예시",10,False,SUB,"middle")
f.block(16,650,318,50,"[CLS] + Masking + Time-aware PE","Feature token과 시간 위치를 입력",PALE,BLUE)
f.path("M175 700 V711")
f.block(16,715,318,50,"Transformer Encoder","페이지 간 문맥과 시간 간격 학습",PALE,BLUE)
f.path("M175 765 V778 H92 V790");f.path("M175 778 H257 V790")
f.rect(16,794,153,58,CREAM,LINE);f.t(92,815,"Token Head",13,True,ORANGE,"middle");f.t(92,834,"Page Vector 복원",11,False,SUB,"middle")
f.rect(181,794,153,58,SAGE,LINE);f.t(257,815,"CLS Head",13,True,GREEN,"middle");f.t(257,834,"세션 분류 과제",11,False,SUB,"middle")
f.path("M334 738 H342 V881 H335")
f.block(16,866,318,50,"CLS → Session embedding","Token Head 출력과 구분",SAGE,GREEN)
f.rect(16,930,318,60,"#f7f9fb","#d2dde5");f.t(175,951,"HDBSCAN / Silhouette",13,True,INK,"middle");f.t(175,969,"고객사별 적응, 추천 및 CDP 활용",11,False,SUB,"middle");f.t(175,983,"실제 필드, 차원, 시각값을 나타내지 않음",9,False,SUB,"middle")
f.save("lbm-mobile.svg")

# CDP: permutation grid. Highlight the candidate pair A/H across rounds.
# Candidate co-location, not cluster match; each round repeats a random balanced partition.
def rounds(f,x,y,w,vertical=False):
 rows=[list("ABCDEFGHIJKL"),list("AEIHBFJLCDGK"),list("ABJKEHCIDFGL")]
 # letters A..L each once
 assert all(sorted(r)==list("ABCDEFGHIJKL") for r in rows)
 states=["다른 파티션: 미비교","같은 파티션: 비교 후보","다른 파티션: 이전 비교 기회 누적"]
 for i,r in enumerate(rows):
  yy=y+i*42
  f.t(x,yy+17,f"회차 {i+1}",12,True)
  start=x+55
  bw=(w-55-2*5)/3
  for j in range(3):
   xx=start+j*(bw+5);f.rect(xx,yy,bw,27,["#ecf3f8","#ebf3ed","#f7f0e5"][j],"#ced9e1",4)
   for k,lab in enumerate(r[j*4:j*4+4]):
    px=xx+bw*(k+.5)/4
    if lab in "AH":
     f.dot(px,yy+13.5,8,ORANGE);f.t(px,yy+17,lab,10,True,"#fff","middle")
    else:f.t(px,yy+17,lab,10,False,SUB,"middle")
  if vertical:f.t(start,yy+39,states[i],10,False,SUB)
 # desktop states drawn outside rows by caller if needed
 return states
def chart(f,x,y,w,h,mobile=False):
 # x/y are plot top-left, w/h plot dimensions.
 colors=[BLUE,GREEN,ORANGE];sizes=[5,10,20]
 for q in [0,.25,.5,.75,1]:
  yy=y+h*(1-q);f.path(f"M{x} {yy} H{x+w}",False,"#d9e2e8")
  f.t(x-7,yy+4,f"{int(q*100)}%",10,False,SUB,"end")
 for r in [0,10,20,30,40,50,60]:
  xx=x+w*r/60;f.path(f"M{xx} {y+h} V{y+h+4}",False,LINE)
  f.t(xx,y+h+17,str(r),10,False,SUB,"middle")
 f.path(f"M{x} {y} V{y+h} H{x+w}",False,SUB)
 for m,c in zip(sizes,colors):
  p=(m-1)/99
  pts=[(x+w*r/60,y+h*(1-(1-(1-p)**r))) for r in range(61)]
  d="M"+" L".join(f"{a:.2f} {b:.2f}" for a,b in pts)
  f.a.append(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="2.3"/>')
 # dashed 90% guide and calculated markers
 q=.9;yy=y+h*(1-q);f.path(f"M{x} {yy} H{x+w}",False,"#8a9aa7",True)
 for m,c in zip(sizes,colors):
  r=ceil(log(.1)/log(1-(m-1)/99))
  xx=x+w*r/60
  f.dot(xx,y+h*(1-(1-(1-(m-1)/99)**r)),3.5,c)
 f.t(x+w/2,y+h+34,"독립 재분할 회차",11,True,INK,"middle")
def chartlegend(f,x,y):
 for i,(m,c) in enumerate([(5,BLUE),(10,GREEN),(20,ORANGE)]):
  f.path(f"M{x+i*94} {y-4} h16",False,c);f.t(x+i*94+20,y,f"m = {m}",11,True,c)
# desktop chart is central rather than pipeline.
f=Fig(720,589)
heading(f,720,"반복 재분할로 매칭 기회를 누적하는 CDP","Partitioned DBSCAN, Lazy 증분 처리: 신규/미매핑 기록과 기존 고객 대표 기록")
f.rect(16,63,688,175,"#f8fafc","#d2dde5")
f.t(28,82,"동일한 두 기록 A, H가 모든 회차에 함께 들어가지는 않는다",13,True)
states=rounds(f,28,93,462)
for i,s in enumerate(states):f.t(504,110+i*42,s,11,True if i==1 else False,ORANGE if i==1 else SUB)
f.t(28,233,"12개 가상 기록, 크기 4의 파티션 3개. 일치 여부는 거리 및 군집화 과정에서 별도로 판정.",10,False,SUB)
f.t(16,263,"최소 한 번 같은 파티션에서 비교할 기회가 생길 확률",15,True)
f.t(16,282,"가상 모형: N=100, 매 회 균등 무작위 재분할, m=파티션 크기",11,False,SUB)
chartlegend(f,420,282)
chart(f,67,308,610,180)
f.t(16,540,"90% 비교 기회 도달: m=5 약 56회, m=10 약 25회, m=20 약 11회",12,True,INK)
f.t(16,559,"큰 파티션은 회차당 비교 기회가 늘지만 연산 비용도 증가할 수 있다.",11,False,SUB)
f.t(16,577,"이론적 후보 발견 모델, 실제 군집화 정확도/병합률/실행 시간 측정값이 아님.",11,True,ORANGE)
f.save("cdp.svg")
# Mobile chart, same theoretical curves and all same assumptions; round rows separated.
f=Fig(350,637)
heading(f,350,"재분할로 매칭 기회를 누적하는 CDP","Lazy 증분 처리: 신규/미매핑 + 기존 대표 기록")
f.rect(12,60,326,188,"#f8fafc","#d2dde5")
f.t(22,79,"같은 기록 A, H가 만나는 기회",13,True)
rounds(f,22,88,305,True)
f.t(22,232,"12개 가상 기록, 크기 4의 파티션",10,False,SUB)
f.t(22,243,"후보 비교와 실제 병합 판정은 구분",10,False,SUB)
f.t(14,272,"한 번 이상 비교 기회가 생길 확률",14,True)
f.t(14,291,"N=100, 균등 무작위 독립 재분할",11,False,SUB)
chartlegend(f,14,312)
chart(f,50,331,277,174,True)
f.t(14,554,"90% 도달 회차 (이론값)",12,True)
f.t(14,573,"m=5: 56회, m=10: 25회, m=20: 11회",11,True)
f.t(14,591,"큰 파티션은 회차당 비교 기회/비용을 증가시킴",10,False,SUB)
f.t(14,612,"실제 매칭률, 군집 정확도, 실행 시간과 다름",11,True,ORANGE)
f.t(14,628,"m = 파티션 크기",10,False,SUB)
f.save("cdp-mobile.svg")
# Secondary visualization: original published illustrative initial feature score, not live weights.
def weightplot(f,w,h):
 heading(f,w,"속성별 식별력을 반영한 초기 점수","기존 공개 포트폴리오의 초기 점수 6개 예시")
 data=[("이메일",5),("전화번호",4),("거주지",2),("배송지 중복",1.4),("이름",1),("기념일 일치",.6)]
 start=116; length=w-start-33; row=26 if w==350 else 28
 for i,(s,v) in enumerate(data):
  yy=70+i*row
  f.t(14,yy+14,s,12,True,INK)
  f.rect(start,yy,length,18,"#eef2f5","none",3)
  f.rect(start,yy,length*v/5,18,BLUE if i<2 else "#95b6cd","none",3)
  f.t(start+length*v/5+5,yy+14,str(v),11,True,SUB)
 f.t(14,70+row*len(data)+12,"최신 운영 가중치 및 정답률, 중요도 측정치가 아님",10,False,SUB)
f=Fig(720,260);weightplot(f,720,260);f.save("cdp-weights.svg")
f=Fig(350,252);weightplot(f,350,252);f.save("cdp-weights-mobile.svg")
