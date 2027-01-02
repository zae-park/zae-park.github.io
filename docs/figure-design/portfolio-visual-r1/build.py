"""Portable visual design reference, not production implementation.
Run from repository root: python docs/figure-design/portfolio-visual-r1/build.py.
Only standard library. Existing assets are linked by exact repository path.
"""
from pathlib import Path
from html import escape
import hashlib, json
D=Path(__file__).resolve().parent
ROOT=D.parents[2]
def img(path,caption):
    return f'<figure class="asset"><img src="../../../source/{path}" alt="{escape(caption)}"><figcaption>{escape(caption)}</figcaption></figure>'
def chart(rows,maximum,unit,desc):
    out=f'<div class="chart" role="img" aria-label="{escape(desc)}"><div class="scale"><span>0</span><span>{maximum:g}{unit}</span></div>'
    for label,value,series in rows:
        out+=f'<div class="barrow"><span>{escape(label)}</span><div class="track"><i class="{series}" style="width:{100*value/maximum:.4f}%"></i></div><b>{value:g}{unit}</b></div>'
    return out+'</div>'
def pair(left,right): return f'<div class="pair">{left}{right}</div>'
def pill(x): return f'<span class="token">{escape(x)}</span>'
def tokenline(label,items):return f'<div class="seq"><b>{label}</b><div>{"".join(pill(x) for x in items)}</div></div>'
def textnotes(items):return '<dl class="takeaways">'+''.join(f'<div><dt>{escape(h)}</dt><dd>{escape(t)}</dd></div>' for h,t in items)+'</dl>'
def frame(title,eyebrow,body,caption,notes,link):
    return f'<section class="project" id="{link}"><header><div><p class="eyebrow">{eyebrow}</p><h1>{title}</h1></div><span class="close" aria-hidden="true">×</span></header><main><div class="visual">{body}</div><p class="caption">{caption}</p>{textnotes(notes)}<p class="original"><a href="../../../source/portfolio-preview/{link}/index.html">기존 상세 설명 및 원자료</a></p></main></section>'
def labeled(h,b): return f'<div class="visual-block"><h2>{h}</h2>{b}</div>'
def stat(name,val):return f'<div class="stat"><b>{val}</b><span>{name}</span></div>'
F='portfolio/figs/'
G='portfolio/grad/figs/'
rows=[]
def add(slug,title,group,question,body,caption,notes,sources):
    rows.append(dict(slug=slug,title=title,group=group,question=question,body=body,caption=caption,notes=notes,sources=sources))
# 01: actual execution graph with contextual annotation alongside, no fabricated performance.
add('agent','멀티모달 광고 영상 에이전트','산업 프로젝트','여러 변형 요청을 어떻게 실행하고 검증하는가?',
    pair(img(F+'crea_dag.png','실제 운영 UI의 작업 DAG'),labeled('실행과 검증', '<ol class="steps"><li><b>Advisor</b><span>자연어 요청을 명시적 지시로 정제</span></li><li><b>Planner</b><span>Typed tool DAG 생성, 병렬 실행</span></li><li><b>Supervisor</b><span>결과 조건 검사, 실패 단계 재실행</span></li></ol><div class="mini">실패가 계속되면 계획 또는 요청 해석으로 복귀</div>')),
    '실제 작업 그래프와 실행 제어의 역할을 나란히 표시합니다. 성능 측정 자료가 아닌 구현 자료입니다.',
    [('모델 선택','도구별 Beta-Binomial posterior, Thompson sampling'),('재사용','성공 요청과 계획을 RAG로 참조'),('구현 범위','영상, 음성, 이미지 도구 및 운영 UI. 정량 성과 미측정')],[F+'crea_dag.png',F+'crea_bandit.webp'])
# 02: meaningful difference; synthetic sequences with equal totals.
lbm='<div class="sequence-comparison"><div class="subhead">동일한 이벤트 집계, 서로 다른 행동 순서 <small>설명용 예시</small></div>'+tokenline('세션 A',['조회','검색','클릭','장바구니'])+tokenline('세션 B',['검색','조회','장바구니','클릭'])+'<div class="equal">집계: 조회 1, 검색 1, 클릭 1, 장바구니 1</div></div>'
lbm+= '<div class="embedding"><div><strong>페이지 단위 토큰</strong><div class="vectors"><i></i><i></i><i></i><i></i></div><small>이벤트/파라미터 인코딩</small></div><span class="arr">→</span><div class="model"><strong>Transformer</strong><small>MLM + 4종 과제</small></div><span class="arr">→</span><div><strong>세션 임베딩</strong><div class="vectors output"><i></i><i></i><i></i><i></i></div><small>행동 맥락 표현</small></div></div>'
add('lbm','Large Behavior Model (LBM)','산업 프로젝트','집계형 데이터와 행동 임베딩의 차이는 무엇인가?',lbm,'같은 이벤트를 집계하면 두 세션을 구분하지 못합니다. 순서와 페이지 맥락을 학습하는 구조를 표현한 예시이며 실제 벡터나 로그는 아닙니다.', [('입력','25종 이벤트, 21종 세부 요소'),('검증','HDBSCAN 기반 평균 silhouette ≥ 0.6 (군집 분리도)'),('활용','오디언스, 추천, 계정 비교. 고객사별 LoRA 적용')],[])
# 03: synthetic records + distinct outcome measures, no accuracy inference.
cdp='<div class="subhead">분산 고객 기록을 연결하는 예시 <small>가상 레코드</small></div><div class="recordgrid"><div><b>회원 A</b><code>email: a@example.test</code><code>phone: 010-••••-1234</code></div><div><b>회원 B</b><code>email: a@example.test</code><code>phone: —</code></div><div><b>주문 C</b><code>email: —</code><code>phone: 010-••••-1234</code></div></div><div class="matchline"><span>A–B: email +5</span><span>A–C: phone +4</span></div><div class="grouped"><b>통합 후보 고객</b><span>A</span><span>B</span><span>C</span><small>가중 유사도와 DBSCAN으로 병합 판단</small></div>'
cdp+=pair(stat('기존 고객 계정 통합 (최대)','5.2%'),stat('회원 ID 없는 주문 연결 (최대)','16.8%'))
add('cdp','CDP 계정 매칭','산업 프로젝트','분리된 식별자와 주문을 어떻게 하나의 고객으로 연결하는가?',cdp,'강한 식별 속성에 높은 점수를 부여하고, 행동 벡터는 부족한 식별 정보의 보조 근거로 사용합니다. 예시의 그룹은 실제 매칭 결과가 아닙니다.', [('모델','속성별 가중 유사도, cosine similarity, DBSCAN'),('운영','신규 계정 증분 비교, partitioned DBSCAN'),('성과 해석','두 비율은 각각 다른 분모의 통합/연결 비율이며 정확도가 아님')],[])
# 04: genuine signal/architecture as evidence; visual-first wider.
add('ecg-beat','심박 검출 및 분류','산업 프로젝트','QRS 분할 이후 왜 R peak 회귀가 필요한가?',
    img(F+'beat_example_wide.jpg','실제 검출 결과: 필터 신호(좌), 원신호(우), R peak 위치(붉은 점)')+pair(labeled('모델 및 손실 함수',img(F+'beat_method.jpg','Segmentation 구조와 topological loss')),labeled('검출 / 분류 결과',stat('심박 검출 정확도','99.5%')+stat('이상 심박 분류 정확도','95%'))),
    '신호의 peak를 먼저 확인한 뒤 QRS 분할 구조와 연결 오류를 줄이는 손실을 확인합니다.',
    [('설계','Segmentation → 구간당 R peak 하나 회귀'),('평가','Bijective Metric으로 예측과 정답 심박을 일대일 대응'),('적용','부정맥 진단 서비스 메인 모델')],[F+'beat_example_wide.jpg',F+'beat_method.jpg',F+'beat_metric.jpg'])
add('physionet-2021','PhysioNet Challenge 2021','산업 프로젝트','처음 보는 병원 데이터에서 모델을 어떻게 검증했는가?',
    pair(labeled('LODO 데이터셋 일반화 점수',chart([('개선 전',.384,'base'),('개선 후',.483,'accent')],1,'','LODO 점수 0.384에서 0.483')),labeled('숨겨진 테스트셋 순위','<div class="rankgrid">'+''.join(f'<div><b>{c}ch</b><span>{rank}위</span></div>' for c,rank in [(12,2),(6,1),(4,1),(3,2),(2,2)])+'</div><small>39개 팀, 채널별 평가</small>'))+img(F+'physio_arch.jpg','Wide ResNet, SE block 및 나이/성별 입력 경로'),
    '데이터셋 단위 hold-out의 점수와 실제 대회 순위를 구분합니다. 공개 검증셋은 15위였습니다.',
    [('실험','6개 데이터셋의 leave-one-dataset-out'),('학습','Mixup, distillation, SE Wide ResNet'),('결과','6/4채널 1위, 12/3/2채널 2위')],[F+'physio_arch.jpg'])
add('ad-diffusion','Diffusion 광고 이미지 생성','산업 프로젝트','실제 상품을 보존하면서 광고 구도를 어떻게 바꾸는가?',
    pair(img(F+'ad_result_inter.jpg','Interactive: 인물이 상품을 드는 구도'),img(F+'ad_result_noninter.jpg','Non-interactive: 인물과 상품 병치'))+img(F+'ad_controlnet.jpg','기본 이미지(좌), ControlNet 미사용(중), 사용(우)'),
    '두 template의 실제 결과와 ControlNet의 구도 제어 비교입니다. 상품은 생성하지 않고 실제 SKU 이미지를 합성합니다.',
    [('조건','Prompt, CFG, denoise strength, edge/depth/skeleton'),('처리','SKU 분할 및 affine 변환, inpainting 경계 보정'),('구현','ComfyUI node 조합 및 JSON 공유')],[F+'ad_result_inter.jpg',F+'ad_result_noninter.jpg',F+'ad_controlnet.jpg'])
add('ecg-devices','이기종 ECG 분류','산업 프로젝트','목표 기기 데이터가 적을 때 contrastive 학습이 유리한가?',
    pair(labeled('Patch 데이터 소량',chart([('일반 학습',.696,'base'),('Contrastive',.722,'accent')],1,'','F1 소량: 0.696, 0.722')),labeled('Patch 데이터 전체',chart([('일반 학습',.792,'base'),('Contrastive',.747,'accent')],1,'','F1 전체: 0.792, 0.747')))+img(F+'ecgcls_arch.jpg','동일 class의 병원 ECG와 patch ECG, 공유 backbone과 학습 손실'),
    '동일한 0–1 F1 축에서 비교하면 데이터가 부족한 조건에서만 contrastive 학습이 유리함을 확인할 수 있습니다.',
    [('문제','병원 12채널, wearable 단일 채널 간 domain 차이'),('방법','SimSiam 계열 representation loss + 분류 손실'),('해석','목표 데이터가 충분하면 일반 학습이 더 높음')],[F+'ecgcls_arch.jpg'])
add('ecg-captioning','ECG 파형 Captioning','산업 프로젝트','ECG에서 파형의 순서를 어떻게 표현하는가?',
    img(F+'wave_example.jpg','실제 ECG 신호, 파형 label 및 출력 token 순서')+'<div class="subhead">모델의 출력 형태 <small>설명용 token 예시</small></div>'+tokenline('순서',['P','R','T','_','P','R','T'])+pair(stat('Token accuracy (PoC)','70%'),stat('BLEU (PoC)','60')),
    '실제 라벨 예시와 생성할 token의 형식을 연결합니다. P/R/T의 순서 표현을 목표로 하며 임상 진단 정확도는 아닙니다.',
    [('입력','병원 ECG, patch ECG'),('모델','SK-convolution embedding, 중심 구간 생성'),('학습','Non-autoregressive, weighted cross-entropy')],[F+'wave_example.jpg'])
add('blended-transfer','혼합 전이학습 (BTL)','대학원 연구','원천 데이터를 점차 줄이는 학습이 동일 오차 도달에 도움이 되는가?',
    '<div class="subhead">원천/목표 데이터 혼합 비율 (Y/K)</div><div class="schedule">'+''.join(f'<div><b>{label}</b><div class="mix"><i style="width:{100*y/(1+y):.4f}%"></i></div><span>{y:g} : 1</span></div>' for label,y in [('초기',1),('10 epoch',.5),('20 epoch',.25),('30 epoch 이후',0)])+'</div><div class="legend"><span><i class="accent"></i> Y-data (원천)</span><span><i class="base"></i> K-data (목표)</span></div>'+labeled('동일 오차 도달에 필요한 목표 학습 epoch (사전학습 10/20/50)',chart([('10 / TL',80,'base'),('10 / BTL',28,'accent'),('20 / TL',26,'base'),('20 / BTL',9,'accent'),('50 / TL',3,'base'),('50 / BTL',1,'accent')],80,'','TL BTL 목표 epoch: 80/28, 26/9, 3/1'))+img(G+'btl_recon.jpg','실제 4배 및 8배 가속 MRI 복원, 오차 영상 비교'),
    '혼합 비율 변화와 동일 오차 도달 epoch를 연결해 보여줍니다. 사전학습 및 혼합 연산을 포함한 총 소요 시간 비교는 아닙니다.',
    [('데이터','K-data 8명/2,016장, Y-data 32명/5,220장'),('설계','Residual U-net, Y/K 비율 단계적 감소'),('결과','SL 대비 NMSE 3~8% 감소')],[G+'btl_recon.jpg',G+'btl_featuremap.jpg'])
add('slim-net','Slim-net: MRI 경량화','대학원 연구','구조를 줄이면 연산 비용과 복원 오차는 어떻게 달라지는가?',
    labeled('U-net 대비 Slim-net (U-net = 100%)',chart([('파라미터',12.1,'accent'),('학습 시간',51.9,'accent'),('NMSE',98.6,'accent')],100,'%','파라미터 12.1%, 시간 51.9%, NMSE 98.6%'))+img(G+'slimnet_arch.jpg','Slim-net 실제 제안 구조'),
    '기준 대비 세 지표를 동일한 축에 표시합니다. NMSE는 낮을수록 좋으며 0.986배입니다.',
    [('변경','3×3 convolution 2회 → 5×5 1회, bilinear upsampling, 깊이 5 → 4'),('검증','각 구성 요소 ablation, AF 2/3/4/8 복원 비교'),('결과','파라미터 87.9%, 학습 시간 48.1% 감소')],[G+'slimnet_arch.jpg',G+'btl_arch.jpg'])
add('ct-mar','치과 CT 재구성','대학원 연구','실제로 얻기 어려운 금속 유무 학습 쌍을 어떻게 생성하는가?',
    img('resource/ct_mar/dataset.png','가상 금속 보철물과 CT simulation으로 생성한 학습 쌍')+img(G+'ct_sparse_strip.jpg','실제 5°, 10° 투영 간격 sparse-view 복원 비교'),
    '학습 입력의 생성 과정과 측정량을 줄였을 때의 복원 결과를 구분합니다.',
    [('데이터','가상 보철물, 재질별 HU, forward projection, FBP'),('모델','Residual U-net으로 artifact 성분 추정'),('검증','후보 weight의 임상 ROI 비교, 협력사 기기 적용')],['resource/ct_mar/dataset.png',G+'ct_sparse_strip.jpg','resource/ct_mar/test.png'])
add('mri-workflow','병렬영상 MRI 학습 Workflow','대학원 연구','채널별 complex 데이터를 사용하면 왜 오차가 줄어드는가?',
    pair(labeled('평균 NMSE (낮을수록 좋음)',chart([('WF1',6.363,'base'),('WF2',5.455,'base'),('WF3 보정 후',5.24,'accent')],7,'','6.363, 5.455, 5.240')),labeled('WF3 k-space 보정 전후',chart([('보정 전',5.702,'base'),('보정 후',5.24,'accent')],7,'','5.702에서 5.240')))+img(G+'workflow_wf3.jpg','WF3: 채널별 complex 학습 후 SENSE 합성'),
    '측정 k-space를 이용한 보정과 입력 표현의 차이를 동일한 NMSE 축으로 확인합니다.',
    [('비교','합성 magnitude / 채널별 magnitude / 채널별 complex'),('보정','WF3만 측정값 기반 correction 가능'),('결과','WF1 대비 NMSE 17.6% 감소, 미발표 비교 실험')],[G+'workflow_wf3.jpg',G+'mri_pipeline.jpg'])
add('zae-engine','zae-engine','개인 프로젝트','공통 데이터에서 다른 task용 학습 데이터를 어떻게 구성하는가?',
    img('diagrams/zae-engine/ecg.svg','기존 포스트 Figure: ECG task에 따른 데이터 형태')+img('diagrams/zae-engine/trainer-hierarchy.svg','기존 포스트 Figure: Trainer 실행 계층'),
    '승인된 포스트 그림을 원본 그대로 활용합니다. 데이터 처리와 Trainer의 공통화가 구체적으로 보이도록 배치합니다.',
    [('전처리','Task별 데이터와 label 형태를 분리'),('학습','Trainer, Add-ons로 공통 실행 및 확장'),('추론','Inference 실행 흐름 제공')],['diagrams/zae-engine/ecg.svg','diagrams/zae-engine/trainer-hierarchy.svg'])
add('zae-labeler','zae-labeler','개인 프로젝트','동일 입력에서 annotation의 표현은 어떻게 달라지는가?',
    img('diagrams/zae-labeler/representations.svg','기존 포스트 Figure: 동일 대상에 대한 annotation 표현 비교')+img('diagrams/zae-labeler/task-single.svg','기존 포스트 Figure: Single classification의 입력, annotation, label'),
    '기존 승인된 Figure로 입력, 표현, 결과 label 간 관계를 보여줍니다.',
    [('뷰어','데이터 유형별 표현'),('Annotation','Classification, segmentation 등 태스크별 label'),('검증','공통 상태와 검증 로직, 태스크별 확장')],['diagrams/zae-labeler/representations.svg','diagrams/zae-labeler/task-single.svg'])
add('zae-vis','zae-vis','개인 프로젝트','에이전트가 바뀌어도 어떻게 작업 맥락을 이어가는가?',
    img('diagrams/zae-vis-phase5/phase5-file-continuity-r1.svg','기존 포스트 Figure: 파일 및 작업 맥락의 연속성'),
    '기존 Phase 5 Figure를 그대로 활용하고, 기술 포스트로 연결해 상세 연동 및 검증 내용을 확인하도록 합니다.',
    [('Knowledge','지식의 근거, 적용 범위, 이력'),('Handoff','Checkpoint와 작업 상태를 다른 에이전트로 전달'),('연동','단계별 에이전트 연동 및 검증 범위는 기술 포스트 참조')],['diagrams/zae-vis-phase5/phase5-file-continuity-r1.svg'])
css="""
*{box-sizing:border-box}body{margin:0;background:#e9e8e3;color:#25272b;font:15px/1.5 'Noto Sans CJK KR','Noto Sans KR',system-ui,sans-serif;word-break:keep-all;overflow-wrap:anywhere}a{color:#95430e}nav{max-width:900px;margin:15px auto;display:flex;gap:8px;flex-wrap:wrap;padding:12px}nav a{font-size:13px}.project{background:#f6f5f1;max-width:900px;margin:24px auto;border:1px solid #d6d6d0;overflow:hidden}header{background:#17191c;color:#eee;padding:18px 24px;display:flex;align-items:start;justify-content:space-between;gap:15px}.eyebrow{font-size:12px;color:#ffab79;margin:0 0 4px;font-weight:600}h1{font-size:26px;line-height:1.25;margin:0}.close{border:1px solid #555;border-radius:5px;width:40px;height:40px;flex:none;text-align:center;line-height:36px;font-size:26px}main{padding:20px 22px}.visual{background:white;border:1px solid #dcdedb;padding:16px;border-radius:6px;display:grid;gap:15px}.pair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start}.asset{min-width:0;margin:0;text-align:center}.asset img{width:100%;height:auto;max-height:450px;object-fit:contain;display:block;background:#fff}.asset figcaption{text-align:left;font-size:12px;color:#555c63;margin-top:6px;line-height:1.45}.visual-block{min-width:0}h2,.subhead{font-size:15px;font-weight:700;margin:0 0 8px;color:#25272b}.subhead small{font-size:12px;color:#697078;font-weight:500;margin-left:8px}.caption{font-size:13px;color:#596168;margin:10px 0 17px;line-height:1.5}.takeaways{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0;padding-top:12px;border-top:1px solid #d7d9d5}.takeaways dt{font-weight:700;font-size:13px;color:#a34511;margin-bottom:3px}.takeaways dd{font-size:13px;margin:0;line-height:1.55}.original{font-size:12px;margin:14px 0 0}.steps{padding:0;list-style:none;margin:0}.steps li{border-left:3px solid #c16725;padding:6px 10px;margin:8px 0;background:#f5f3ef;display:grid;gap:3px}.steps span,.mini{font-size:13px;color:#555}.mini{padding:5px;border:1px dashed #c6c1b7}.stat{display:flex;flex-direction:column;align-items:flex-start;padding:10px 12px;border-left:3px solid #c36a2c;background:#f4f1ec;margin:5px 0}.stat b{font-size:24px;font-variant-numeric:tabular-nums;color:#963c0b}.stat span{font-size:12px;color:#5d625e}.chart{margin:8px 0;display:grid;gap:6px}.scale{display:flex;justify-content:space-between;margin:0 52px 0 110px;border-bottom:1px solid #ccc;color:#61666b;font-size:10px}.barrow{display:grid;grid-template-columns:100px minmax(0,1fr) 49px;gap:10px;align-items:center;font-size:12px;font-variant-numeric:tabular-nums}.barrow b{text-align:right;font-weight:600}.track{background:#eee;height:14px}.track i{display:block;height:100%}.base{background:#788b9d}.accent{background:#b55a20}.rankgrid{display:flex;gap:5px;flex-wrap:wrap}.rankgrid div{display:grid;min-width:56px;flex:1;gap:4px;padding:8px;background:#f0f1f0;text-align:center}.rankgrid span{color:#9c4310;font-weight:700}.visual small{font-size:12px;color:#60656a}.seq{display:grid;grid-template-columns:84px 1fr;gap:8px;align-items:center;padding:6px 0}.seq>div{display:flex;flex-wrap:wrap;gap:6px}.token{display:inline-block;padding:6px 12px;background:#eaf0f4;color:#283b4b;border:1px solid #c6d4df;border-radius:3px;font-size:13px;font-weight:600}.equal{margin-top:7px;padding:9px;color:#565c63;background:#f5f4f0;font-size:13px;text-align:center}.embedding{display:grid;grid-template-columns:minmax(0,1fr) 24px minmax(0,1fr) 24px minmax(0,1fr);gap:6px;align-items:center;text-align:center;border-top:1px solid #ddd;padding-top:13px}.embedding>div{display:grid;gap:6px}.embedding strong{font-size:14px}.vectors{display:flex;justify-content:center;gap:4px}.vectors i{width:23px;height:35px;background:#92acbf}.vectors i:nth-child(2){background:#d3b08a}.vectors i:nth-child(3){background:#63899f}.vectors i:nth-child(4){background:#b8c2cc}.output i{height:10px;width:15px}.model{background:#f2efe9;padding:9px}.arr{font-size:22px;color:#a94b16}.recordgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.recordgrid>div{background:#f1f3f4;border-top:3px solid #7892a2;padding:9px;min-width:0}.recordgrid b{display:block;margin-bottom:5px}.recordgrid code{display:block;font-size:12px;word-break:break-all}.matchline{display:flex;justify-content:center;gap:30px;margin:0;color:#94430f;font-size:13px}.grouped{display:flex;align-items:center;justify-content:center;gap:10px;background:#f4ede3;padding:10px;flex-wrap:wrap}.grouped span{border:1px solid #a55b2a;background:white;padding:4px 10px;border-radius:4px}.grouped small{flex-basis:100%;text-align:center}.schedule{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.schedule>div{display:grid;gap:6px}.schedule b,.schedule span{font-size:12px}.mix{height:34px;background:#788b9d}.mix i{display:block;background:#b55a20;height:100%}.legend{display:flex;gap:14px;font-size:11px;color:#52575e}.legend i{display:inline-block;width:10px;height:10px;margin-right:4px}.legend span{display:inline-flex;align-items:center}
@media(max-width:650px){.project{margin:0 auto 16px}header{padding:14px 15px}h1{font-size:20px}main{padding:13px}.visual{padding:11px;gap:11px}.pair,.takeaways{grid-template-columns:1fr;gap:10px}.takeaways div{display:grid;grid-template-columns:68px 1fr;gap:6px}.takeaways dt{margin:0}.embedding{grid-template-columns:1fr}.embedding .arr{transform:rotate(90deg);font-size:18px}.recordgrid{grid-template-columns:1fr}.matchline{justify-content:flex-start;gap:13px}.schedule{grid-template-columns:repeat(2,minmax(0,1fr))}.seq{grid-template-columns:1fr;gap:5px}.token{padding:5px 8px}.barrow{grid-template-columns:88px minmax(0,1fr) 45px;gap:6px}.scale{margin-left:94px;margin-right:51px}.asset img{max-height:unset}}
@media(prefers-color-scheme:dark){body{background:#121417;color:#e4e4e1}.project{background:#17191c;border-color:#333}.caption,.takeaways dd{color:#bcbfc5}.takeaways{border-color:#383c42}.takeaways dt,a{color:#f8a16e}.visual{box-shadow:none}}
"""
nav='<nav aria-label="시안 목록">'+''.join(f'<a href="#{r["slug"]}">{r["title"]}</a>' for r in rows)+'</nav>'
heads='<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Portfolio visual reference R1</title><style>'+css+'</style></head><body>'
(D/'reference.html').write_text(heads+nav+''.join(frame(r['title'],r['group'],r['body'],r['caption'],r['notes'],r['slug']) for r in rows)+'</body></html>')
ledger=['# Portfolio visual R1 — design only','', 'Status: PENDING owner acceptance. Existing DEV and production portfolio remain unchanged. Existing figures reuse original source; newly composed visuals are proposals, not approved production assets. No action on CURRENT handoff.','', 'Reference: [HTML source](reference.html), generated by [build.py](build.py). Open in repository checkout (links target exact existing assets); run `python docs/figure-design/portfolio-visual-r1/build.py` from root. Desktop 900px and mobile 390px captures in captures/. Capture color scheme is light, with dark shell supported. Chart extents derive directly from values in build.py; no synthetic measured results. Existing assets preserve full aspect ratio.','', '| Project | Reader question | Desktop | Mobile |','|---|---|---|---|']
for r in rows: ledger.append(f'| {r["title"]} | {r["question"]} | [reference](captures/{r["slug"]}-900.jpg) | [reference](captures/{r["slug"]}-390.jpg) |')
for r in rows:
    ledger+=['',f'## {r["slug"]}',f'- Claim: {r["question"]}',f'- Caption: {r["caption"]}', '- Construction: source-first responsive composition, original raster/SVG with its original proportions; HTML/CSS analytical bars/records/labels according to the exact data in build.py. Bars start at 0, shared axis within a comparison. Synthetic sequences/records are marked explanatory, not observations.', '- Existing detail evidence: `source/portfolio-preview/'+r['slug']+'/index.html`. Existing image paths and SHA256:']
    for a in r['sources']:
        p=ROOT/'source'/a
        assert p.is_file(),p
        ledger.append(f'  - `source/{a}` — `{hashlib.sha256(p.read_bytes()).hexdigest()}`')
    if not r['sources']:ledger.append('  - No original graphic; diagram is explicitly illustrative and based on existing detail text.')
    ledger+=['- Existing page decision: retain original evidence, revise placement/hierarchy, add only the claim-specific visual. No redesign of accepted source figures. Existing full detail stays linked; new visual acceptance required before production integration.']
(D/'README.md').write_text('\n'.join(ledger)+'\n')
