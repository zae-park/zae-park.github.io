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
# LBM desktop. The timelines share scale and show identical order but different time gaps.
f=Fig(720,585)
heading(f,720,"페이지 행동과 시간 간격을 함께 학습하는 LBM","빈도만으로 놓치는 방문 순서와 실제 경과 시간을 반영")
f.rect(16,62,688,118,"#f8fafc","#d2dde5")
f.t(28,82,"동일한 페이지 순서, 서로 다른 방문 간격",13,True)
legend(f,522,82)
timeline(f,28,116,662,[0,12,24],"Session A")
timeline(f,28,145,662,[0,45,90],"Session B")
f.t(360,170,"세션 시작 후 경과 시간 (초), 설명용 예시",11,False,SUB,"middle")
# actual data route
f.t(16,202,"페이지 벡터",13,True);f.t(16,217,"이벤트 빈도 + 세부 요소",11,False,SUB)
for i,c in enumerate([BLUE,GREEN,ORANGE]):
 f.t(16,242+i*27,f"P{i+1}",11,True,c)
 f.vector(42,229+i*27,[c,"#cfdfeb",c,"#e3eaf0","#a6c0d5"],15,18,3)
f.t(16,318,"CLS 추가, 일부 Masking",10,True,SUB);f.path("M139 258 H168")
f.rect(174,207,176,100,PALE,"#b6cddd")
f.t(262,225,"Input Projection",14,True,BLUE,"middle")
f.t(262,244,"+ Time-aware PE",14,True,BLUE,"middle")
f.t(262,265,"경과 시간 기반 위치 표현",11,False,SUB,"middle")
f.t(262,285,"방문 순서와 실제 간격 반영",11,True,SUB,"middle")
f.path("M350 257 H379")
f.rect(385,207,177,100,PALE,"#b6cddd")
f.t(473.5,225,"Transformer Encoder",14,True,BLUE,"middle")
for yy in [243,265,287]:
 for y2 in [243,265,287]:f.path(f"M411 {yy} L536 {y2}",False,"#b7cadb")
for yy in [243,265,287]:
 f.rect(404,yy-6,17,12,"#8bb8d6","none",2);f.rect(528,yy-6,17,12,"#437fac","none",2)
f.path("M562 257 H575 V223 H586")
f.rect(591,204,113,66,SAGE,"#b5d0bf")
f.t(647.5,225,"CLS 표현",13,True,GREEN,"middle")
f.vector(613,233,["#619b81","#a1c2b0","#457f66","#c0d6c7","#6caa8c"],10,17,3)
f.t(647.5,286,"세션 임베딩",12,True,GREEN,"middle")
# Train heads (two distinct branches)
f.path("M474 307 V322 H186 V336")
f.path("M474 322 H525 V336")
f.rect(16,340,336,84,CREAM,"#d8b588")
f.t(30,359,"Token Head",14,True,ORANGE);f.t(30,379,"가려진 Page Vector 복원",12,True)
f.t(30,398,"전후 페이지 맥락에서 행동 표현을 학습",11,False,SUB)
f.rect(369,340,335,84,SAGE,"#bbd2c2")
f.t(383,359,"CLS Head",14,True,GREEN);f.t(383,379,"구매, 로그인, 모바일 접속, 재방문",12,True)
f.t(383,398,"여러 과제로 범용적인 세션 표현을 유도",11,False,SUB)
f.t(360,446,"두 학습 목표를 결합한 Multi-task Learning",12,True,INK,"middle")
f.rect(16,460,688,104,"#f7f9fb","#d2dde5")
f.t(28,479,"임베딩의 검증과 적용",13,True)
for x,title,sub in [(28,"HDBSCAN / Silhouette","군집 분리도 평가"),(250,"Active Learning","어려운 사례 보완"),(480,"LoRA / Transfer","고객사별 적응")]:
 f.block(x,490,208,52,title,sub,"#fff",INK)
f.t(360,557,"활용: 오디언스 추출, 비회원 추천, CDP 보조 정보",11,True,SUB,"middle")
f.t(360,579,"토큰, 시간 값, 벡터 및 연결선은 설명용이며 실제 모델 크기를 나타내지 않음",10,False,SUB,"middle")
f.save("lbm.svg")
# LBM portrait. Separate time example makes small-width reading practical.
f=Fig(350,777)
heading(f,350,"시간 간격을 반영하는 LBM","페이지 행동의 문맥과 경과 시간 학습")
f.rect(12,60,326,111,"#f8fafc","#d2dde5")
f.t(22,78,"같은 방문 순서, 다른 시간 간격",13,True);legend(f,176,94)
timeline(f,22,119,305,[0,12,24],"A")
timeline(f,22,146,305,[0,45,90],"B")
f.t(175,164,"경과 시간 (초), 가상 예시",10,False,SUB,"middle")
f.t(16,194,"Page Vector",13,True);f.t(16,211,"이벤트 빈도 + 세부 요소",11,False,SUB)
for i,c in enumerate([BLUE,GREEN,ORANGE]):
 f.t(16,235+i*27,f"P{i+1}",11,True,c)
 f.vector(42,222+i*27,[c,"#cfdfeb",c,"#e3eaf0","#a6c0d5"],13,18,3)
f.path("M126 258 H144")
f.rect(150,215,184,86,PALE,"#b6cddd")
f.t(242,237,"입력 구성",13,True,BLUE,"middle")
f.t(242,255,"CLS 추가 + Masking",13,True,BLUE,"middle")
f.t(242,276,"가려진 페이지를 복원하도록",11,False,SUB,"middle")
f.path("M242 301 V313 H175 V323")
for i,(name,c,fc) in enumerate([("CLS",GREEN,SAGE),("P1",BLUE,PALE),("MASK",ORANGE,CREAM),("P3",BLUE,PALE)]):f.token(16+i*81,327,75,name,c,fc)
f.path("M175 353 V367")
f.rect(16,371,318,55,PALE,"#b6cddd");f.t(175,389,"Input Projection + Time-aware PE",12,True,BLUE,"middle");f.t(175,414,"Transformer Encoder",14,True,BLUE,"middle");f.path("M175 394 V400")
f.path("M175 426 V439 H93 V450");f.path("M175 439 H257 V450")
f.rect(16,454,154,78,CREAM,"#d8b588");f.t(93,474,"Token Head",13,True,ORANGE,"middle");f.t(93,493,"Masked Vector 복원",11,True,INK,"middle");f.t(93,511,"주변 행동 맥락 이용",10,False,SUB,"middle")
f.rect(180,454,154,78,SAGE,"#bbd2c2");f.t(257,474,"CLS Head",13,True,GREEN,"middle");f.t(257,491,"구매, 로그인, 모바일,",11,True,INK,"middle");f.t(257,507,"재방문 4종 과제",11,True,INK,"middle")
f.t(175,551,"Multi-task Learning",12,True,INK,"middle");f.path("M334 399 H343 V588 H335")
f.rect(16,563,318,50,SAGE,"#bbd2c2");f.t(175,582,"학습된 CLS → 세션 임베딩",13,True,GREEN,"middle");f.t(175,599,"Token Head 출력과 구분",10,False,SUB,"middle")
f.rect(16,626,318,118,"#f7f9fb","#d2dde5")
for yy,title,sub in [(647,"HDBSCAN / Silhouette","군집 품질 평가"),(676,"Active Learning","어려운 사례 보완"),(705,"LoRA / Transfer","고객사별 적응")]:
 f.t(25,yy,title,12,True);f.t(326,yy,sub,11,False,SUB,"end")
f.t(175,731,"활용: 오디언스, 비회원 추천, CDP",11,True,SUB,"middle")
f.t(175,765,"가상 토큰 및 시간 예시, 실제 모델 크기 아님",10,False,SUB,"middle")
f.save("lbm-mobile.svg")
# CDP: example graph with one overlapped record, merged connected components.
def local(f,x,y,w,label,ids,noise=False):
 f.rect(x,y,w,86,"#f7faf8","#afcdbb")
 f.t(x+10,y+18,label,12,True,GREEN)
 xs=[x+32+i*42 for i in range(len(ids))]
 f.path(f"M{xs[0]} {y+43} H{xs[-1]}",False,"#7ba58f")
 for xx,lab in zip(xs,ids):
  f.dot(xx,y+43,10,ORANGE if lab=="C" else GREEN)
  f.t(xx,y+47,lab,11,True,"white","middle")
 if noise:
  f.dot(x+w-24,y+65,9,"#adb8c1");f.t(x+w-24,y+69,"E",10,True,"white","middle")
 f.t(x+10,y+76,"Local cluster",10,False,SUB)
f=Fig(720,551)
heading(f,720,"고객 매칭을 분산 처리하고 통합 ID를 갱신하는 CDP","속성 유사도, 증분형 DBSCAN, 파티션 간 군집 연결")
for i,(label,sub) in enumerate([("회원 정보","식별 속성"),("주문 정보","수신 정보"),("행동 로그","보조 정보")]):
 y=65+i*47;f.block(16,y,151,42,label,sub,"#f7f9fb",INK)
 # sub at y+39 fits 42
f.path("M167 86 H184 V132 H194",True);f.path("M167 133 H194");f.path("M167 180 H184 V133",False)
f.rect(199,65,250,136,PALE,"#b7cddd")
f.t(324,87,"속성별 매칭 거리 정의",15,True,BLUE,"middle")
f.t(214,109,"이메일, 전화번호, 이름 등",12,True)
f.t(214,128,"식별력에 따라 가중치를 다르게 적용",11,False,SUB)
f.t(214,151,"행동 임베딩은 보조 비교 근거",12,True)
f.t(214,172,"파티션 내 비교에 사용할 거리 기준",11,False,SUB)
f.t(214,190,"식별 정보 부족 및 우연한 일치에 대응",11,False,SUB)
f.path("M449 132 H467")
f.rect(472,65,232,136,"#f7f9fb","#ccd8e1")
f.t(588,87,"증분 입력 구성",15,True,INK,"middle")
f.block(484,99,208,44,"기존 고객의 대표 기록","기존 매핑 유지","#fff",INK)
f.block(484,150,208,44,"신규 / 미매핑 기록","추가 탐색 대상","#fff",INK)
f.path("M588 201 V218 H360 V230")
f.rect(16,234,688,168,"#f7faf8","#afcdbb")
f.t(28,254,"Partitioned DBSCAN",15,True,GREEN)
f.t(690,254,"공통 기록 C를 통한 군집 연결 (가상 예시)",11,False,SUB,"end")
local(f,28,266,197,"Partition 1",["A","B","C"])
local(f,244,266,197,"Partition 2",["C","D"],noise=True)
f.path("M225 309 H244",False,ORANGE,True)
f.path("M126 352 V360 H580 V354");f.path("M342 352 V360",False)
f.rect(467,266,225,86,"#fff","#afcdbb")
f.t(479,284,"Global cluster",12,True,GREEN)
for i,lab in enumerate(["A","B","C","D"]):
 xx=489+i*39;f.dot(xx,310,10,ORANGE if lab=="C" else GREEN);f.t(xx,314,lab,11,True,"white","middle")
f.path("M489 327 H606",False,GREEN);f.t(548,343,"연결된 고객 후보",10,False,SUB,"middle")
f.t(28,373,"파티션 내부에서 비교 범위를 줄이고, 중복 포함된 기록과 연결 관계로 경계 누락을 보완",11,True)
f.t(28,389,"E처럼 연결되지 않은 기록은 별도의 신규 고객 후보로 처리",11,False,SUB)
f.path("M360 402 V418")
f.rect(16,422,688,96,"#f7f9fb","#ccd8e1")
f.t(28,442,"통합 고객 ID 갱신",13,True)
for x,lab,sub in [(28,"기존 고객 확장","새 기록 연결"),(252,"신규 고객 생성","기존 매칭 없음"),(476,"필요 시 재매핑","군집 관계 변경")]:f.block(x,452,216,53,lab,sub,"#fff",INK)
f.t(360,539,"활용: 고객 단위 RFM, 방문, 구매 및 이탈 예측",12,True,SUB,"middle")
f.save("cdp.svg")
f=Fig(350,760)
heading(f,350,"분산 고객 매칭과 통합 ID 갱신","Partitioned / Incremental DBSCAN")
for x,label,sub in [(12,"회원","식별 속성"),(122,"주문","수신 정보"),(232,"행동","보조 정보")]:f.block(x,61,106,49,label,sub,"#f7f9fb",INK)
f.path("M65 110 V125 H175 V137",False);f.path("M175 110 V137");f.path("M285 110 V125 H175",False)
f.rect(12,141,326,94,PALE,"#b7cddd")
f.t(175,162,"속성별 매칭 거리 정의",15,True,BLUE,"middle")
f.t(175,181,"식별력에 따라 가중치를 다르게 적용",12,True,INK,"middle")
f.t(175,199,"행동 임베딩은 보조 비교 근거",12,True,INK,"middle")
f.t(175,219,"파티션 내 비교에 적용",11,False,SUB,"middle")
f.path("M175 235 V249")
f.block(12,253,158,52,"기존 대표 기록","매핑 유지","#f7f9fb",INK)
f.block(180,253,158,52,"신규 / 미매핑","추가 탐색 대상","#f7f9fb",INK)
f.path("M91 305 V317 H175 V330");f.path("M259 305 V317 H175",False)
f.rect(12,334,326,241,"#f7faf8","#afcdbb")
f.t(175,354,"Partitioned DBSCAN",14,True,GREEN,"middle")
f.t(175,370,"공통 기록 C로 연결, 가상 예시",11,False,SUB,"middle")
local(f,20,379,150,"Partition 1",["A","B","C"])
local(f,180,379,150,"Partition 2",["C","D"],True)
f.path("M170 422 H180",False,ORANGE,True)
f.path("M95 465 V478 H175 V488");f.path("M255 465 V478 H175",False)
f.rect(20,490,310,45,"#fff","#afcdbb")
f.t(32,507,"Global cluster",12,True,GREEN)
for i,lab in enumerate(["A","B","C","D"]):
 xx=195+i*35;f.dot(xx,512,10,ORANGE if lab=="C" else GREEN);f.t(xx,516,lab,11,True,"white","middle")
f.t(175,550,"비교 범위를 줄이고 파티션 경계를 보완",11,True,INK,"middle")
f.t(175,566,"E는 연결되지 않은 신규 고객 후보",10,False,SUB,"middle")
f.path("M175 575 V590")
f.rect(12,594,326,133,"#f7f9fb","#ccd8e1")
f.t(175,614,"통합 고객 ID 갱신",14,True,INK,"middle")
for yy,label,sub in [(642,"기존 고객 확장","새 기록 연결"),(674,"신규 고객 생성","기존 매칭 없음"),(706,"필요 시 재매핑","군집 관계 변경")]:
 f.t(24,yy,label,13,True);f.t(326,yy,sub,11,False,SUB,"end")
f.t(175,748,"활용: RFM, 방문, 구매 및 이탈 예측",11,True,SUB,"middle")
f.save("cdp-mobile.svg")
