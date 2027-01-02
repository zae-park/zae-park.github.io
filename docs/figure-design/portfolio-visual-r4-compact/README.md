# Portfolio R4 — compact technical representative figures
2027-01-02 KST. 시안 PENDING. [사용자 지정 원본](../portfolio-visual-r4-intent/lbm-720.png)의 가로 architecture 및 [채팅 복원 시안](../portfolio-visual-r4-reference/README.md)의 Page Vector, CLS/MASK, partition matrix를 융합한다. 기존 시안 기록 보존, UI/BTL READY 유지, main 및 운영 페이지 변경 없음.
- LBM: Page Vector 내부 event/parameter 예와 feature strip, Token sequence 내부 3개 Page Vector와 CLS/P1/MASK/P3 및 시간 위치, Transformer Encoder 내부 token 관계와 출력 벡터, 학습 Head와 CLS embedding. 작은 기술 라벨과 얇은 선. Mobile은 같은 단계들을 세로로 배치.
- CDP: 공개 초기 점수의 일치/불일치 부호를 직접 표시. Day 1/Day 2의 block-diagonal partition 행렬 유지. DBSCAN 2D 합성 예시로 이웃과 군집, 신규 후보, noise 표시. 하단 이론 후보 비교 기회 곡선은 실제 군집 수렴/실행 시간과 구분.
- [Portfolio_PSJ.pdf](../../../source/Portfolio_PSJ.pdf) CDP Table 2: 이름 +1/0, 거주지 +2/0, 전화번호 +4/0, 이메일 +5/0, 기념일 +0.6/−0.6, 성별 0/−10. 수신자 중복 +1, 배송지 중복 +1.4, 행동 벡터 cosine similarity. 최신 운영 가중치 아님. 부분 점수 예시는 실제 병합 판정 아님.
- Time-aware PE 적용 사용자 확인. 모델 차원과 attention 값, 실제 최신 수식은 비공개/미확정.

## Actual reference
| Project | Desktop | Mobile | SVG |
|---|---|---|---|
| LBM | [720px](lbm-720.png) | [350px](lbm-350.png) | [desktop](lbm.svg), [mobile](lbm-mobile.svg) |
| CDP | [720px](cdp-720.png) | [350px](cdp-350.png) | [desktop](cdp.svg), [mobile](cdp-mobile.svg) |

LBM caption: 페이지 안의 Event와 Parameter로 Page Vector를 구성합니다. Page Vector에 CLS/MASK를 포함한 토큰 입력 및 Time-aware PE를 적용하고 Transformer Encoder에서 페이지 간 문맥을 학습합니다. MASK의 복원 목표와 CLS의 여러 분류 목표를 공동 학습하며 Encoder의 CLS 표현을 임베딩으로 활용합니다. 그림의 12개 칸, 임베딩 값, self-attention 연결 및 시간은 개념 예시로 최신 모델의 차원, weight, 실제 세션 값이 아닙니다. 인접 본문에서 자연어의 조사 정리, 단어/형태소 단위 토큰화와 개념적으로 비교하되 실제 NLP 토크나이저를 적용한 것으로 쓰지 않습니다.

CDP caption: 속성에 따라 일치/불일치 점수를 다르게 부여합니다. Lazy 증분 처리에서 파티션 구성에 따라 매회 비교할 후보가 달라지며, 이후 처리에서 추가 비교 기회가 생깁니다. 군집은 밀도 기반의 이웃 관계를 통해 구성하고 공통 기록을 통한 군집 연결 및 필요에 따라 ID를 갱신합니다. 우측 예시는 독립적인 합성 2D Euclidean DBSCAN 데이터와 eps=0.18, min_samples=3(자기 자신 포함)로 계산한 예시이며, 실제 CDP 거리 함수/설정 및 고객 기록이 아닙니다. 신규 기록을 포함해 재계산한 예시에서 C1에 포함되며, 운영의 증분 동작을 실제로 측정한 결과는 아닙니다. 부분 점수 A(+9)/B(−5)는 표시한 두 항목 합계일 뿐 매칭 여부를 판단하는 임계값이 아닙니다. 가중치는 기존 공개 초기 점수로 최신 운영값을 확정하지 않습니다.

이론 곡선: N=100개 고정 기록, m=5/10/20, 균등 독립 무작위 재분할 가정. 한 쌍이 r회 내 동일 파티션에서 비교 기회를 얻을 확률 1−(1−(m−1)/(N−1))^r. 90% 도달 최소 r=56/25/11; 실제 군집 수렴, 매칭 정확도, 병합률, 실행 시간과 구분. 큰 파티션의 회차당 확률과 회차당 연산 비용 trade-off는 본문에서 설명. 기존 실적은 기존 요약 유지.

## 검수 및 구현
Python build.py 및 Inkscape SVG 원래 폭으로 PNG 생성, SVG 4개 파싱, PNG 치수 및 SHA256 일치 확인. Desktop/mobile 실렌더 4장 직접 확인 후 모바일 행렬 하단 테두리와 보조 라벨 간섭 수정. 일부 plot tick/보조 라벨은 9.5~10.5 SVG px로 모바일 11.5px 경고 범위, 실제 상세 배치 및 확대 판독성은 구현 단계에서 검증. 320px 및 실제 페이지의 light/dark/zoom도 이후 검증. 레이아웃은 이전 통합 패키지 대신 이 원본 기준으로 REUSE. 새 참조 승인 전 구현 PENDING.
