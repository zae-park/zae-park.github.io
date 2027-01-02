# Portfolio R4 대표 자료 시안 (사용자 시각 승인 대기)

R3의 좁은 예시를 프로젝트 전체의 방법/평가/적용을 설명하는 자료로 교체하는 후보. 기존 원본은 수정하지 않는다. LBM/CDP 신규 시안은 사용자 시각 승인 전 PENDING이며 구현에 사용하지 않는다. BTL은 사용자가 요청한 기존 원본 재사용.

| 프로젝트 | Desktop 720px | Mobile 350px | 소스 |
|---|---|---|---|
| LBM | [시안](lbm-720.png) | [시안](lbm-350.png) | [SVG](lbm.svg), [mobile](lbm-mobile.svg) |
| CDP | [시안](cdp-720.png) | [시안](cdp-350.png) | [SVG](cdp.svg), [mobile](cdp-mobile.svg) |
| 혼합 전이학습 | [기존 원본](../../../source/portfolio/grad/figs/btl_featuremap.jpg) | 같은 원본 확대 | [기존 연구 원문](../../../source/portfolio/grad/blended-transfer/index.html) |

## 근거와 캡션
- LBM: [기존 CDP/LBM 원문](../../../source/portfolio/projects/cdp/index.html), 기존 LBM preview. 25종 이벤트, 21종 세부 요소, 페이지별 tokenization, Transformer, MLM + 4종 multi-task, HDBSCAN/silhouette 및 entropy sampling, LoRA/transfer learning, 오디언스/비회원 추천/CDP 매칭. 페이지 3개, 이벤트, attention 연결 및 벡터 셀은 개념 표현이며 실제 모델 차원/레이어 수, 관측값 또는 성과가 아니다. 하단 세 블록은 독립적인 학습, 평가/개선, 적응 단계의 요약이지 순차 실행 그래프가 아니다. 캡션: “페이지 안의 이벤트와 세부 속성을 토큰으로 표현하고, Transformer로 방문 순서와 맥락을 학습합니다. 임베딩 품질을 군집화로 평가하고 고객사별 모델에 적응시켜 오디언스, 추천, 계정 매칭에 활용했습니다.”
- CDP: [기존 원문](../../../source/portfolio/projects/cdp/index.html), [공개 Portfolio_PSJ.pdf](../../../source/Portfolio_PSJ.pdf)의 CDP User Match 2개 페이지. 세 가지 저장소, 초기 속성 점수 예시(이메일 5, 전화번호 4, 이름 1) 및 LBM cosine similarity, 확인된 매칭 사례 가중치 최적화, partitioned/incremental DBSCAN, RFM/KDE를 통한 방문/구매/이탈 예측. 도형은 가상 군집이며 모든 점이 자동 병합된다는 주장이 아니다. 캡션: “회원, 주문, 행동 로그의 정보를 속성별 유사도로 비교하고, 새 기록을 증분형 DBSCAN으로 기존 고객 군집에 반영합니다. 통합한 고객 데이터를 기반으로 RFM 및 방문, 구매, 이탈 예측을 제공했습니다.” 계정 5.2%와 주문 16.8%의 분모는 요약에서 각각 유지. 가상 A/B/C는 추가 설명으로 이동 가능.
- BTL: 원본 btl_featuremap.jpg SHA256 bd90c1e8b80b19e97b614bb187fea4ab0f3d17c309b9cb57be6ef9cb61e7aeec. Conv1~9 채널 평균 출력. 위부터 SL 100/200 epoch, TL 40, BTL 40(TL/BTL 사전학습 50 epoch). label은 초기 재구성 영상과 정답의 오차 영상. “일반 학습(SL) 100 epoch에서는 주로 큰 구조가 나타나는 반면 TL과 BTL은 목표 데이터 40 epoch에서도 고주파 세부 구조를 표현합니다. 두 전이학습은 사전학습 50 epoch을 포함합니다.” TL보다 BTL이 내부 표현이 명확히 더 좋다고 단정하지 않는다. 기존 비율/epoch 차트는 펼친 실험 상세로 이동. 모바일 원본 전체 확대/가로 스크롤 가능, 임의 자르기 금지.

## 사용
`python build.py`로 SVG 생성. Inkscape export-width=720/350으로 캡처. 캡처와 원본은 같은 의미를 유지. 720/350 렌더를 각각 직접 검사함. 320px에서 본문 배치 및 읽기/확대는 구현 후 재검수. 신규 그림은 승인 이후 정확한 SVG 재사용 또는 호환성만 조정. 외부 링크/스크립트 없음.
