# Portfolio R4 — layered architecture and compact CDP

2027-01-02 KST. 신규 실제 렌더 승인 PENDING. [이전 compact 시안](../portfolio-visual-r4-compact/README.md)의 원고 근거와 시각 예시를 유지하되 대표 이미지의 텍스트/중복 요소를 줄인다. UI/BTL READY 유지, 기존 페이지 및 main 변경 없음.

- LBM: 위에서 아래로 Page Vectorization, Tokenizer, Time-aware PE, Transformer Encoder, CLS의 MTL Head 및 MASK의 Token Head를 단일 layer architecture로 배치한다. Vectorization과 Tokenizer의 layer는 논리적 데이터 준비 단계이며 훈련 가능한 레이어라는 단정은 아님. 벡터 색/차원, 연결, 시간 값은 설명용. 실제 Time-aware PE 적용은 사용자 확인. 4개 MTL 과제는 기존 공개 근거의 구매/로그인/모바일/재방문. 사용자가 제외 요청한 임베딩 평가/활용 문구는 Figure에 넣지 않는다.
- CDP: 입력 속성 4개의 공개 초기 점수 예시만 표시(이메일 +5/0, 전화 +4/0, 기념일 +0.6/−0.6, 성별 0/−10). [원자료 Table 2](../../../source/Portfolio_PSJ.pdf)에서 확인. 추가 점수 예 및 설명은 상세 문장/원자료로 이동. 비교 행렬의 재분할, 합성 DBSCAN 군집 및 독립 재분할 이론 곡선만 유지. 실제 최신 운영 가중치/매칭률/시간은 아님.
- 흰 배경, 가는 선, Inter와 Noto Sans CJK KR fallback, 보통 굵기 중심. 큰 제목 및 장식 카드/반복 문단 제외. 새 렌더 승인 전 구현 PENDING.

## Actual reference
| Project | Desktop | Mobile | SVG |
|---|---|---|---|
| LBM | [720px](lbm-720.png) | [350px](lbm-350.png) | [desktop](lbm.svg), [mobile](lbm-mobile.svg) |
| CDP | [720px](cdp-720.png) | [350px](cdp-350.png) | [desktop](cdp.svg), [mobile](cdp-mobile.svg) |

LBM: Page 내부 Event/Parameter를 의미 있는 Page Vector로 표현하고 Tokenizer에서 CLS 및 Mask를 구성한다. Time-aware PE 후 Transformer Encoder로 학습, MASK 복원과 CLS의 4가지 과제로 공동 학습. 개념상 데이터 준비 레이어와 신경망을 분리하며 실제 최종 모델 필드, 차원 및 attention weights를 단정하지 않는다. 인접 본문에 NLP 토큰화의 개념적 비유와 다양한 feature를 설명한다. 대표 Figure에는 임베딩 평가/활용 텍스트를 넣지 않는다.

CDP: 초기 공개 일치/불일치 점수 4개 예시는 [원자료 Table 2](../../../source/Portfolio_PSJ.pdf). 매 회 무작위 후보 비교 기회와 DBSCAN을 통해 군집 생성/확장 및 ID 갱신을 설명. 2D Euclidean 합성 예시는 eps=.18, min_samples=3(자기 자신 포함), 신규 기록 포함 재계산 결과 C1에 속함. 실제 CDP 설정이나 고객 데이터, 증분 모델의 측정 결과 아님. 비교 행렬의 행/열은 같은 순서. N=100, m=5/10/20, 회차별 독립 균등 재분할의 후보 비교 기회 이론값 1−(1−(m−1)/(N−1))^r이며 90% 도달 최소 56/25/11회. 실측 매칭률이나 wall time으로 해석하지 않는다. Lazy 증분의 실제 반복/비용 Trade-off는 인접 본문에서 설명. 이전 파티션, 점수 예시는 자세한 원자료 링크/문장으로 보존.

## 검수
Python build.py 후 Inkscape로 원폭 PNG 생성. 4개 SVG 파싱, PNG 치수, SHA256 일치 확인. 720/350px 실제 렌더 전부 직접 확인. Inter + Noto Sans CJK KR, 400/500 중량 사용. 9.8~10.7px 보조 라벨은 확대 및 상세 패널 실제 배치에서 경고 확인 필요. 운영/DEV 배치 및 320px 실제 줌/테마는 구현 후 검수. 이 원본으로 재현(REUSE)하며 다른 layout이나 여분 문구 추가하지 않는다.
