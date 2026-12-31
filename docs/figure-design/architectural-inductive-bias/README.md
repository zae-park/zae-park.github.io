# Architectural Inductive Bias (#19) — reference R1

상태: **PENDING (실제 시안 사용자 승인 전)**. 설계 담당: ChatGPT 독립 설계 세션, 2026-12-31. #19의 승인된 주제 및 8개 Figure 구상에 따른 신규 실제 렌더. 원고 구현/DEV 배포 승인이 아니다. #18의 검수 상태 및 main을 변경하지 않는다.

[720px 전체 시안](contact-720.png) | [320px 전체 시안](contact-320.png) | [본문 설계](ARTICLE.md) | [계산 데이터](data.json) | [생성 소스](generate.py) | [렌더 명령](render.py) | [SHA256](SHA256SUMS)

각 표의 SVG는 실제 기준 원본이다. 미리보기의 Figure 번호는 게시 순서, ID는 기존 #19의 stable ID이다. 이 index의 각 행 및 ARTICLE.md의 해당 절이 개별 Figure reference record를 구성한다.

| 번호 / ID | 실제 SVG | 핵심 시각 관계, caption/alt 의도 |
|---|---|---|
| 1 / f-bias-map | [bias-origin.svg](bias-origin.svg) | 동일 신호 검출에 구조, objective, optimization, 이전 학습이 각각 작용하며 함께 존재 가능. update 경로는 개념 예시, 실측 아님. 발생 지점과 restriction/preference는 다른 축. |
| 2 / f-locality-sharing | [locality-sharing.svg](locality-sharing.svg) | Input 5, Output 3, 15/9/3 weights. local은 출력마다 색, CNN은 offset마다 색, 동일 색은 공유. 3개 패널의 연결과 수를 대조. stride1 valid, single channel, bias 없음. |
| 3 / f1 | [task-symmetry.svg](task-symmetry.svg) | 7×7 L input, 오른쪽 90° 회전, 아래/오른쪽 이동. Class L은 유지, mask는 같이 변환, 방향 class는 회전 시 변화. 합성 픽셀 데이터, 회전 불변 class라는 명시적 task 가정. |
| 4 / f2 | [group-convolution.svg](group-convolution.svg) | 3×3 kernel 하나의 4개 회전 복사본, 5×5 input, 3×3 valid correlation map. CNN은 0° 채널만, C4 lifting은 4개. 회전 전 k → 회전 후 k+1 modulo 4 및 map 공간 회전. |
| 5 / f3 | [deep-sets.svg](deep-sets.svg) | 순서만 다른 [1,2,4]와 [4,1,2]에 공유 φ(x)=(x,x²,1), sum=(7,21,3), ρ=identity. mean의 count 손실 반례. |
| 6 / f4 | [graph-relations.svg](graph-relations.svg) | feature=1, Path/Triangle 이웃 합 (1,2,1)/(2,2,2), set sum은 3. a→b,b→c,c→a relabel 시 동일 graph이고 결과 벡터도 (1,1,2)로 순열됨. |
| 7 / f5 | [attention-permutation.svg](attention-permutation.svg) | Q,K,V shared projection, S=QKᵀ, row-softmax A, AV; a,b,c → c,a,b에서 양 행렬의 행/열과 V/output 행이 대응. 실제 산술, 소수점 둘째 자리 표시. 위치/고정 mask 없는 조건. |
| 8 / f6 | [experiment-plan.svg](experiment-plan.svg) | 위치/회전 OOD, set permutation 및 unseen size, graph relabeling 및 unseen size의 평가 설계. 등변 오차와 task 성능을 별도 측정. 결과 미측정. |

## Rendering and implementation contract
- 원본 720 viewBox, 각 asset의 고유 높이. 흰 바탕, Arial/Noto Sans CJK KR/sans-serif; 색은 관계별 직접 인코딩. 범례 중복 금지, 가운뎃점 금지. 확대 UX 유지. 실제 본문의 caption은 외부에 배치.
- Python 3 표준 라이브러리로 generate.py 실행, Inkscape 및 Pillow로 render.py 실행. contact PNG는 원본 SVG를 720/320px에서 렌더 후 2열로 배치한 검토용 캡처이다(128색 압축). 파일마다 SHA256 기록. 각 시안의 개별 720/320 PNG도 동일 명령으로 재현 가능. 350px 및 실제 light/dark 본문은 통합 검수에서 추가한다.
- 정적 비교가 핵심이므로 이번 R1은 static. 여러 변환 상태를 동시에 읽고 비교하기 좋게 설계. 상호작용 추가 요구 시 기존 정적 기준 유지, 별도 프로토타입/계산/대체 상태와 접근성 검증 후 승인.
- 720px 및 320px 사전 시각 검토는 Inkscape raster 결과에 한정; 320px 밀집 패널은 확대 필요. 브라우저 통합, dark theme, 터치 확대, 독립 검수, 공개 DEV는 미검증. 모바일에서 작은 숫자와 긴 라벨을 특히 확인할 것.
- REUSE가 기본. ADAPT는 기존 Figure viewer/테마/반응형 호환성, 글자 크기 및 여백 등 제한적 개선만; 개념/데이터/시각적 관계/순서 변경 시 REQUEST DESIGN CHANGE. 720/350/320 및 확대 비교, 의도적 차이 기록. #18 검수 종료 및 본 패키지 승인 전 구현 READY 전환 금지.
