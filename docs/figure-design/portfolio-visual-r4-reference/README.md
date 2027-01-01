# Portfolio R4 — 사용자 제공 채팅 시안 복원

2027-01-02 KST. 새 렌더 확인 대기(PENDING). 사용자가 채팅의 LBM 및 CDP 그림을 캡처로 직접 제공했으므로 그 구도 및 시각적 의미를 대표 Figure로 복원한다. 캡처 원본은 개인 대화 UI를 포함하므로 공개 저장하지 않는다. 동일 내용을 SVG로 다시 그리며 채팅 다크 배경 대신 기존 포트폴리오 라이트 배경과 유사한 색상 역할을 사용한다. 사용자의 시각 승인 전 구현에 착수하지 않는다.

## 구성 및 판단

- LBM 대표: 3개 Page Vector 행, CLS/P1/MASK/P3 입력, 아래 Encoder, Token/CLS Head 분기, CLS Session Embedding 및 군집 평가를 캡처와 같은 세로형 구도로 유지. 사용자 확인된 Time-aware PE는 입력에 짧게 추가한다. 벡터의 칸 수, 색, 마스킹 위치는 가상. 세션 임베딩은 Encoder CLS 표현이며 분류 Head 출력 자체가 아니다. 모델 내부를 별도 추정하지 않는다.
- LBM 보조: 펼친 상세에서 Page 안 Event 및 Parameter의 예를 정렬된 표와 feature strip으로 표현. NLP 문장 내 의미 단위 분리/조사 정리/토큰화에 해당하는 비유는 설명 문장으로만 유지. 실제 NLP 알고리즘 및 최종 모델 feature schema를 나타내지 않는다.
- CDP 대표: 캡처의 Day 1, Day 2 8×8 비교 행렬과 Shuffle 화살표, 2개 단위 대각 블록을 유지. 두 행/열 순서가 각 Day에서 동일하게 바뀐다. Day 2 순서는 1,8,3,7,5,6,2,4. 셀은 거리 계산 대상으로 볼 수 있는 쌍이지 실제 매칭이 아니다. 신규 비교쌍을 짧게 직접 주석. 예시에서는 Day 2의 4쌍 중 3쌍이 새롭다.
- CDP 보조: 펼친 상세에 별도 독립 재분할 이론 곡선. 기존 공개 초기 속성별 점수 차트는 [이전 패키지](../portfolio-visual-r4-lazy/README.md)의 실제 자산 재사용, 대표 Figure와 경쟁하지 않도록 보조 증거로 배치. 실측 수렴 및 실행 시간으로 오인하지 않도록 명시.
- 원고는 [이전 R4-Lazy 설계 의도](../portfolio-visual-r4-lazy/README.md)를 참고하되 이 시안에서 시각 구성만 대체. 기존 R4 UI 및 BTL 원본 재사용 범위 READY 유지. 운영 페이지 및 main 변경 금지.

## 실제 시안 및 구현 계약

| Stable ID | Desktop | Mobile | SVG |
|---|---|---|---|
| LBM architecture | [720px](lbm-720.png) | [350px](lbm-350.png) | [desktop](lbm.svg), [mobile](lbm-mobile.svg) |
| LBM features (상세) | [720px](lbm-features-720.png) | [350px](lbm-features-350.png) | [desktop](lbm-features.svg), [mobile](lbm-features-mobile.svg) |
| CDP partition comparison | [720px](cdp-720.png) | [350px](cdp-350.png) | [desktop](cdp.svg), [mobile](cdp-mobile.svg) |
| CDP probability (상세) | [720px](cdp-convergence-720.png) | [350px](cdp-convergence-350.png) | [desktop](cdp-convergence.svg), [mobile](cdp-convergence-mobile.svg) |
| CDP initial feature scores (상세, 원본 유지) | [720px](../portfolio-visual-r4-lazy/cdp-weights-720.png) | [350px](../portfolio-visual-r4-lazy/cdp-weights-350.png) | [desktop](../portfolio-visual-r4-lazy/cdp-weights.svg), [mobile](../portfolio-visual-r4-lazy/cdp-weights-mobile.svg) |

**LBM 대표 캡션**: 페이지 내 Event 및 Parameter에서 추출한 행동 특징을 Page Vector로 구성합니다. CLS 토큰을 추가하고 일부 Page Vector를 MASK로 바꿔 Time-aware Positional Encoding과 Transformer Encoder를 적용합니다. 가려진 Page Vector 복원과 4종 세션 분류 과제를 함께 학습하며, Encoder의 CLS 표현을 Session Embedding으로 활용합니다. 실제 모델 차원과 시간 인코딩 상세 수식은 생략했습니다.

**LBM 보조 캡션 및 인접 문장**: 페이지 단위로 이벤트 종류, 대상/요소 및 파라미터 특징을 의미 있게 구조화했습니다. 문장의 조사 등을 정리하고 단어/형태소 단위로 토큰화하는 자연어 처리와 비슷한 관점입니다. 동일 NLP 토크나이저를 쓰는 것은 아닙니다. 이벤트와 벡터는 가상 예시입니다.

**CDP 대표 캡션**: 파티션 내 비교 후보만 탐색하면 매 회차에서 모든 쌍을 비교하지 않아도 됩니다. Day 2에는 행과 열 모두 새로운 순서로 재배열되어, Day 1에서 함께 비교하지 않았던 1–8, 3–7, 2–4에 추가 비교 기회가 생깁니다. 같은 파티션은 후보 비교 범위이며 실제 매칭 성공을 의미하지 않습니다. 가상 기록 8개로 설명한 예시입니다. 실제 시스템의 신규/미매핑 및 기존 대표 기록을 활용한 Lazy 증분 처리, 공통 기록 등을 통한 군집 연결 및 ID 갱신과 함께 설명합니다.

**CDP 보조 캡션**: 고정 기록 N=100, 파티션 크기 m=5/10/20, 매 회 독립 균등 재분할 가정에서 특정 두 기록의 r회 내 한 번 이상 비교 기회 확률은 1−(1−(m−1)/(N−1))^r. 90%에 처음 도달하는 반복 횟수는 각각 56/25/11. 실측 매칭률이나 군집 수렴 또는 실행 시간이 아니며, 큰 파티션이 실제 시간 기준 빠르다는 뜻도 아니다. 실제 성능 곡선으로 대체할 경우 통제된 반복 실측 및 근거 필요.

## 렌더 검사
- `python build.py`, Inkscape SVG 원래 폭 PNG export, 8개의 캡처 직접 확인. 양쪽 행렬의 축 및 순서, 파티션 내 셀, 새 비교쌍, CLS/MASK/헤드 분기, 이론 곡선 수치, 폰트/겹침 확인. 일부 보조 글자/눈금은 모바일 10–11px로 확대 필요할 수 있어 실제 배치 검수에서 경고 확인. 블로그 내 320px, 다크모드 및 확대/패널 검증은 구현 이후 수행.
- 실제 원본 캡처의 구도를 바꾸지 않고 포트폴리오 라이트 표현으로 옮겼으므로 완전히 동일한 픽셀 복제는 아님. 원본과 차이: PE 주석, CDP 행 라벨 및 새 비교 쌍 추가. 정확한 표시 구도는 위 렌더 사용.
- 대표 Figures를 보조 설명으로 대체하지 말 것. 새 렌더 승인 후 source-first REUSE, 기존 UI/BTL 독립 READY 유지. 기존 대표/보조 비교 시안은 기록 보존.
