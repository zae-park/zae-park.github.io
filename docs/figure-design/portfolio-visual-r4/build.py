from pathlib import Path
from html import escape
R=Path(__file__).parent
def start(w,h):
 return [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7z" fill="#64748b"/></marker></defs><rect width="100%" height="100%" rx="9" fill="#fff"/>']
def rect(x,y,w,h,fill="#f1f5f9",stroke="#cbd5e1",rx=6): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}"/>'
def tx(x,y,t,size=14,weight=400,color="#172d42",anchor="start"): return f'<text x="{x}" y="{y}" font-family="Noto Sans CJK KR, sans-serif" font-size="{size}" font-weight="{weight}" fill="{color}" text-anchor="{anchor}">{escape(t)}</text>'
def line(x,y,x2,y2,arrow=True,dash=False): return f'<path d="M{x} {y} L{x2} {y2}" stroke="#64748b" stroke-width="1.5" fill="none"'+(' marker-end="url(#arrow)"' if arrow else '')+(' stroke-dasharray="4 3"' if dash else '')+'/>'
def box(x,y,w,h,title,sub=None,fill="#f1f5f9"):
 a=[rect(x,y,w,h,fill),tx(x+w/2,y+22,title,14,700,anchor="middle")]
 if sub:a.append(tx(x+w/2,y+41,sub,12,400,anchor="middle"))
 return a
def write(name,a): (R/name).write_text('\n'.join(a+['</svg>']))
# LBM: meaningful token and embedding marks, not generic homogeneous cards.
a=start(720,460)
a += [tx(22,29,"행동 로그에서 범용 사용자 표현까지",19,700),tx(22,52,"Page tokenization + Transformer 기반 표현 학습",12,color="#526579")]
# source
a += [tx(24,86,"웹 세션",15,700),tx(24,105,"25 events, 21 elements",11,color="#526579")]
for j, (lab,seq) in enumerate([("Page 1",["조회","클릭","스크롤"]),("Page 2",["검색","클릭"]),("Page 3",["상품","장바구니"])]):
 y=120+j*65
 a += [rect(22,y,170,52,"#f6f8fa"),tx(30,y+17,lab,11,700)]
 for k,event in enumerate(seq):
  x=30+k*48;a += [rect(x,y+23,45,21,"#e0eaf4","#bdd0e3",3),tx(x+22.5,y+37,event,10,anchor="middle")]
a += [tx(106,113,"",11,anchor="middle"),line(192,145,222,145),line(192,210,222,210),line(192,275,222,275),tx(237,86,"Page tokens",15,700)]
for j,c in enumerate(["#8bb7dc","#6a9ac4","#3d7cae"]):
 for k in range(5): a += [rect(232+k*12,124+j*65,10,42,c,"none",2)]
 a += [line(291,145+j*65,316,145+j*65,True)]
a += [rect(319,111,185,176,"#eaf2fa","#aec8df"),tx(411,137,"Transformer",16,700,anchor="middle")]
# sequence connections demonstrate inter-page attention
for y in [161,200,239]:
 for yy in [161,200,239]: a += [f'<line x1="354" y1="{y}" x2="470" y2="{yy}" stroke="#b8cadb" stroke-width="1"/>']
for y in [161,200,239]:
 a += [rect(340,y-9,27,18,"#79a8ce","none",3),rect(460,y-9,27,18,"#497eae","none",3)]
a += [tx(411,272,"페이지 간 문맥 학습",12,anchor="middle"),line(504,201,536,201), tx(617,86,"Session / User",15,700,anchor="middle")]
for k,c in enumerate(["#507da5","#86a7bd","#b3c8d7","#5e90b7","#b7cee1","#719bb8","#396f97"]):a += [rect(548+19*k,182,16,38,c,"none",2)]
a += [tx(617,237,"행동 임베딩",13,700,anchor="middle"),tx(617,259,"개념 표현",11,color="#60758c",anchor="middle"),tx(22,318,"학습, 검증, 고객사별 적용",12,700)]
a += box(22,327,193,62,"MLM + 4종 MTL","여러 고객사 데이터","#f5f8fb")
a += box(231,327,271,62,"HDBSCAN / Silhouette","Entropy sampling, active learning","#eef5ef")
a += box(518,327,180,62,"LoRA / Transfer","고객사별 적응","#f1f5f9")
a += [tx(360,421,"활용: 행동 기반 오디언스, 비회원 추천, CDP 매칭",14,700,anchor="middle"),tx(360,442,"품질 평가와 고객사 적응은 임베딩 학습/활용 단계의 개념적 요약",11,color="#526579",anchor="middle")]
write("lbm.svg",a)
# CDP: sources, similarity, clustering and downstream analysis.
a=start(720,460)
a += [tx(22,29,"흩어진 고객 기록을 하나의 고객 단위로",19,700),tx(22,52,"식별 속성 + 행동 임베딩, Partitioned / Incremental DBSCAN",12,color="#526579")]
for y,title,sub in [(88,"회원 정보","이메일, 전화번호, 이름"),(153,"주문 정보","수신자, 배송지, 매장 주문"),(218,"행동 로그","LBM session vector")]:
 a += box(22,y,166,51,title,sub,"#f1f5f9");a += [line(188,y+25,217,y+25)]
a += [rect(220,88,217,181,"#edf4fa","#b8cddd"),tx(328,111,"속성별 유사도",15,700,anchor="middle")]
for y,l,r in [(137,"이메일 일치","+5"),(160,"전화번호 일치","+4"),(183,"이름 일치","+1"),(206,"행동 벡터","cosine similarity")]:
 a += [tx(231,y,l,12),tx(426,y,r,12,700,anchor="end")]
a += [line(232,216,425,216,False),tx(328,238,"가중 합산",14,700,anchor="middle"),tx(328,256,"확인된 사례로 가중치 최적화",11,anchor="middle"),line(437,178,462,178)]
a += [rect(467,88,231,181,"#f3f6f2","#bad1bf"),tx(582,111,"Partitioned DBSCAN",15,700,anchor="middle")]
# Concept clusters: two clusters and new point.
for cx,cy in [(513,156),(626,184)]:
 a += [f'<ellipse cx="{cx}" cy="{cy}" rx="36" ry="30" fill="#c7e3ce" fill-opacity=".65" stroke="#94b39a" stroke-dasharray="4 3"/>']
 for dx,dy in [(-14,-8),(7,-13),(17,9),(-8,15)]: a += [f'<circle cx="{cx+dx}" cy="{cy+dy}" r="5" fill="#4e8562"/>']
a += [f'<circle cx="563" cy="131" r="6" fill="#d68a42"/>',line(557,134,538,147,True,True),tx(576,135,"새 기록",11,color="#92561d"),tx(582,238,"기존 군집에 증분 반영",13,700,anchor="middle"),tx(582,256,"군집은 설명용 개념 예시",11,anchor="middle"),line(582,269,582,300)]
a += [rect(22,309,676,122,"#f5f7f9","#cbd5e1"),tx(42,334,"통합 고객 데이터",15,700)]
for x,l,s in [(42,"중복 계정 정리","계정 ID"),(258,"주문 연결","회원, 비회원, 매장 주문"),(474,"고객 단위 분석","RFM, 방문/구매/이탈 예측")]:a += box(x,348,204,60,l,s,"#fff")
a += [tx(360,449,"가상 레코드 및 군집의 모양은 원리 설명용이며 실제 고객 데이터가 아닙니다.",11,color="#526579",anchor="middle")]
write("cdp.svg",a)
# Portrait alternatives: same facts, larger labels and flow adapted to 350px.
a=start(350,590)
a += [tx(14,25,"행동 로그 → 사용자 표현",17,700),tx(14,45,"25 events, 21 elements",12,color="#526579")]
for j,(lab,seq) in enumerate([("Page 1",["조회","클릭","스크롤"]),("Page 2",["검색","클릭"]),("Page 3",["상품","장바구니"])]):
 y=61+j*41
 a += [rect(14,y,244,35,"#f1f5f9"),tx(22,y+22,lab,12,700)]
 for k,event in enumerate(seq):
  x=89+k*51;a += [rect(x,y+7,48,21,"#e0eaf4","#bdd0e3",3),tx(x+24,y+22,event,11,anchor="middle")]
 a += [line(259,y+17,273,y+17)]
 for k in range(4): a += [rect(278+k*12,y+7,9,22,["#8bb7dc","#6a9ac4","#3d7cae"][j],"none",2)]
a += [tx(175,195,"Page tokens (events + parameters)",12,anchor="middle"),line(175,201,175,220)]
a += box(45,223,260,60,"Transformer","페이지 간 문맥 학습","#eaf2fa")
a += [line(175,283,175,304),tx(175,322,"Session / User embedding",14,700,anchor="middle")]
for k,c in enumerate(["#507da5","#86a7bd","#b3c8d7","#5e90b7","#b7cee1","#719bb8","#396f97"]):a += [rect(110+19*k,332,16,26,c,"none",2)]
a += [tx(175,377,"학습, 검증, 고객사별 적용",13,700,anchor="middle")]
for y,l,s,fc in [(389,"MLM + 4종 MTL","여러 고객사 데이터","#f5f8fb"),(450,"HDBSCAN / Silhouette","Entropy sampling, active learning","#eef5ef"),(511,"LoRA / Transfer","고객사별 적응","#f1f5f9")]:
 a += box(14,y,322,54,l,s,fc)
a += [tx(175,582,"오디언스, 비회원 추천, CDP 매칭",12,700,anchor="middle")]
write("lbm-mobile.svg",a)
a=start(350,625)
a += [tx(14,25,"분산 고객 기록 → 통합 고객",17,700),tx(14,45,"Partitioned / Incremental DBSCAN",12,color="#526579")]
for x,title,sub in [(14,"회원","식별 정보"),(124,"주문","수신자, 주소"),(234,"행동","LBM vector")]:
 a+=box(x,58,102,53,title,sub)
a += [line(65,112,65,127,False),line(175,112,175,127,False),line(285,112,285,127,False),line(65,127,285,127,False),line(175,127,175,142)]
a += [rect(14,146,322,164,"#edf4fa","#b8cddd"),tx(175,168,"속성별 유사도",15,700,anchor="middle")]
for y,l,r in [(190,"이메일 일치","+5"),(211,"전화번호 일치","+4"),(232,"이름 일치","+1"),(253,"행동 벡터","cosine similarity")]:
 a += [tx(28,y,l,12),tx(322,y,r,12,700,anchor="end")]
a += [line(29,265,321,265,False),tx(175,286,"가중 합산, 확인 사례로 최적화",13,700,anchor="middle"),line(175,310,175,326)]
a += [rect(14,330,322,150,"#f3f6f2","#bad1bf"),tx(175,351,"Partitioned DBSCAN",15,700,anchor="middle")]
for cx,cy in [(90,396),(250,412)]:
 a += [f'<ellipse cx="{cx}" cy="{cy}" rx="38" ry="29" fill="#c7e3ce" fill-opacity=".65" stroke="#94b39a" stroke-dasharray="4 3"/>']
 for dx,dy in [(-14,-8),(7,-13),(17,9),(-8,15)]: a += [f'<circle cx="{cx+dx}" cy="{cy+dy}" r="5" fill="#4e8562"/>']
a += [f'<circle cx="145" cy="374" r="6" fill="#d68a42"/>',line(139,377,117,390,True,True),tx(156,379,"새 기록",11,color="#92561d"),tx(175,459,"기존 군집에 증분 반영 (개념 예시)",12,700,anchor="middle"),line(175,480,175,497)]
a += [rect(14,501,322,103,"#f5f7f9","#cbd5e1"),tx(175,524,"통합 고객 데이터",15,700,anchor="middle"),tx(175,550,"중복 계정 정리, 주문 연결",14,anchor="middle"),tx(175,576,"RFM, 방문/구매/이탈 예측",13,anchor="middle"),tx(175,618,"원리 설명용, 실제 고객 데이터 아님",11,color="#526579",anchor="middle")]
write("cdp-mobile.svg",a)
