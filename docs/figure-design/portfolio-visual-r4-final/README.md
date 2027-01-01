# Portfolio R4 — 대표 Figure 1장씩 통합 시안

2027-01-02 KST. 사용자 제공 채팅 원본을 복원한 [시안](../portfolio-visual-r4-reference/README.md)을 바탕으로, 각각의 상세 화면에서 보여줄 **단일 대표 Figure**를 설계한다. 대표 이미지 안에서 시각 영역은 나뉘되 별도 동급 Figure로 반복하지 않는다. 새 통합 렌더는 사용자 승인 PENDING. 이전 시안은 보존; 기존 UI/BTL READY와 운영 페이지/main 유지.

- LBM: 페이지 단위 Event/Parameter 및 Feature Vector를 왼쪽, 원본 구도의 CLS/MASK/Transformer/Token Head/CLS Head 아키텍처를 오른쪽. 모바일에서는 왼쪽 설명→세로 모델. NLP 대응은 짧은 주석으로 보완하며 실제 알고리즘과 동일하다는 뜻 아님. 벡터 값/차원은 가상.
- CDP: 원본 구도의 Day 1/Day 2 비교 행렬을 큰 상단 영역, 하단에 이론 수렴 곡선과 공개 초기 가중치 예시를 나란히 배치. 모바일은 행렬→곡선→가중치의 순서. CDP 성과 숫자는 Figure 밖의 요약에 유지. 실제 성능 곡선이 아니며 파티션 내부는 후보 비교 기회일 뿐.
- 기존 SVG의 모양과 좌표를 직접 재사용/합성하여 그림의 내용/의미를 임의로 바꾸지 않는다. 세로/가로 전용 레이아웃은 같은 의미를 유지한다. Light 배경 그대로, 최종 패널 배치는 승인 후 검수한다.

## 실제 시안
| 프로젝트 | Desktop | Mobile | SVG |
|---|---|---|---|
| LBM | [720px](lbm-final-720.png) | [350px](lbm-final-350.png) | [desktop](lbm-final.svg), [mobile](lbm-final-mobile.svg) |
| CDP | [720px](cdp-final-720.png) | [350px](cdp-final-350.png) | [desktop](cdp-final.svg), [mobile](cdp-final-mobile.svg) |

상세의 Figure 캡션 및 원고 근거는 [직전 원본 복원 패키지](../portfolio-visual-r4-reference/README.md)에 따라 통합. NLP 단위 비유를 LBM 인접 원고에, CDP 독립 재분할 이론 가정(100개 기록, m=5/10/20), 비교 기회와 실제 매칭 구분 및 계산 비용의 Trade-off를 인접 원고에 유지한다. 초기 점수는 공개 자료에서 선택한 예시, 최신 운영 가중치 아님.

렌더 명령: `python build.py`로 기존 포트폴리오 SVG 벡터를 합성한 뒤 Inkscape로 원본 폭 PNG 출력. 4장 모두 직접 검사하고 SHA256 및 SVG/PNG 폭과 높이 일치 확인. 기존 Component의 10~11px 보조/눈금 라벨은 모바일 확대 및 실제 패널 검수에서 경고 확인 필요. 320px, 실제 테마, 확대 UX는 구현 후 검수. 이 파일은 구현 READY가 아니라 소유자 시각 확인용.
