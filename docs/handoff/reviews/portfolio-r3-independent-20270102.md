# Portfolio R3 독립 검수 및 R4 UI 수정 요청
- 검수 기준 dev 26df7481f5f50595283972f11c86771c73915930 (구현 5d8229d2d12a91fff4f3c6cae1e8865cb446bc61).
- R2 요청 보완 범위 PASS: 15개 1440 light 대표 자료 캡처 직접 확인, 모바일 상세 일부 확인. CDP 캡션 사실 오류 수정, 광고 합성 결과/ECG 심박 모델/PhysioNet 아키텍처/zae-engine Trainer/zae-labeler 계약/zae-vis 개념 예시 교체 확인. 공개 DEV 상세 15/15 응답 및 brief 소스 일치, CDP 캡션 실제 HTML 확인. 120조합, 확대 28건, 전환 20회의 자동 검사 및 Pages #384 성공은 작업자 기록으로 확인; 이번 독립 검수에서 브라우저 재실행하지 않음.
- R4는 사용자의 새로운 개선 요청. 기존 포트폴리오 운영 페이지와 다른 포스트, 공용 테마 변경 금지. dev preview만.

## R4 구현 READY 범위 (UI 및 기존 BTL 원본 재사용)
1. 목록 헤더 sticky: 큰 소개 영역 전체를 고정해 모바일 화면을 잠식하지 않도록 기존 헤더 중 작은 내비게이션/식별 행을 sticky로 유지, 스크롤 시 높이 최소화. 카테고리 anchor scroll-margin-top, 키보드 포커스, safe area 확인. 상세 drawer 헤더도 현재처럼 고정.
2. 15개 상세의 하단 고정 `drawer-actions` 및 “독립 페이지로 열기”, 하단 “목록으로 돌아가기” 버튼 제거. 데스크톱 오른쪽 패널, 모바일 전체 높이 상세 패널 유지(모바일 하단에서 올라오는 bottom sheet 금지). 기존 X, Escape, 브라우저 뒤로/앞으로, 포커스 복원 유지. 상세 HTML 직접 URL과 JS 없는 fallback은 삭제하지 않고 노출용 독립 페이지 링크만 제거.
3. 원자료 링크를 상세 헤더 우측 “상세 보기” 버튼으로 이동, X와 구분. 산업 프로젝트 /portfolio/projects/..., 대학원 /portfolio/grad/..., 개인 /projects/... 기존 실제 목적지 그대로. LBM/CDP는 동일 원자료. drawer.js에서 실제 원자료 링크를 명시적 data 속성으로 읽어 15개 모두 올바른 절대 URL로 설정하고 로딩/실패 시 stale 링크 제거. 원자료 버튼을 하단에 중복 표시하지 않음. 관련 프로젝트, GitHub, 서비스 링크는 기존 유지. 직접 접근한 preview 상세 HTML도 헤더 버튼 동일하게 적용. 외부 서비스 링크로 바꾸지 않음.
4. 320/350/390/768/1440px 다크/라이트 검수. 한국어 word-break: keep-all, 긴 영문과 URL은 필요한 경우 overflow-wrap, 텍스트 영역 min-width:0, 실제 제목/짧은 역할/날짜를 구분하여 자연스러운 줄바꿈. 좁은 폭에서 버튼과 닫기 버튼을 겹치지 않게 헤더 grid/flex 재배치, 화살표/수치/단위 어색한 줄바꿈, 가로 스크롤/잘림/고정 헤더 가림 확인. 본문, 제목, 역할, 캡션, UI 생성 문자열 중 가운데점(·) 전부 쉼표 또는 적합한 구분으로 변경. 원본 Figure/고유 명칭 훼손 금지.
5. 혼합 전이학습 대표 Figure는 기존 실제 btl_featuremap.jpg로 변경. [원본 및 캡션 명세](../../figure-design/portfolio-visual-r4/README.md). 기존 혼합 비율 및 epoch 결과는 펼친 상세에 보조 배치; 대학원 연구 구분 유지.
6. 기존 Figure와 서류 평가자용 4항목 구조 유지. 15개 모두 실제 브라우저 회귀 검사 및 대응하는 캡처, 빌드, DEV 배포, REVIEW 인계. main 금지.

## 이후 Figure 추가 수정 (PENDING, 승인 먼저)
- LBM/CDP 전체 과정 시안 [R4 참조 패키지](../../figure-design/portfolio-visual-r4/README.md) desktop/mobile 실제 캡처 및 SVG 제공. 사용자가 실제 시안을 시각 승인하기 전 구현 금지, UI 작업은 먼저 진행 가능. 승인 후 해당 커밋을 고정해 기존 좁은 예시를 보조 자료로 이동, 시각적 동등성/캡션/원자료/확대 재검수.
