# Issue #19 심화 1/2, REVIEW

- [DEV](https://zae-park.github.io/dev/2026/12/31/architectural-inductive-bias/), [구현 eb23fd0](https://github.com/zae-park/zae-park.github.io/commit/eb23fd0c2b37e4160d1ef28d01251e885b216d7e), [#359 build 및 deploy 성공](https://github.com/zae-park/zae-park.github.io/actions/runs/52863207860)
- [원고](../../../source/_drafts/architectural-inductive-bias.md), [8개 시안 비교 및 48개 조건의 캡처와 재현법](../reviews/aib/README.md)
- 원본 a7338c0의 PENDING 기록은 그대로 유지했다. 사용자가 채팅에서 “R1 시안 8개 승인, DEV 구현 진행”을 선택했다. #18은 R9 로컬 독립 검수 수용 및 #357 성공 후 공개 SVG 재확인 대기다. 사용자 지시에 따라 다음 글을 진행했으며 #18의 독립 PASS를 대신 기록하지 않았다.

## 구현

개론의 외삽 예에서 심박 위치 정답의 이동으로 연결했다. 편향이 발생하는 지점과 가설을 제한하거나 선호하는 방식의 차이, 5→3 연결 계산, 90도 회전과 군 위의 변수 치환, 다중집합 요약의 반례, 그래프와 Attention의 순열 대응을 다뤘다. 증강으로 이미 본 변환과 보지 않은 원본을 구분했다. 수치 예시만 검산했으며 분류 성능은 측정하지 않았다.

본문은 source/_drafts에 두었다. scripts/prepare-assets.mjs의 운영 제외 대상을 정적 초안 전용 SVG까지 확장했다. 공개 글에서 참조하는 그림은 유지한다. 공통 엔진, 확대 뷰어, 테마, #18 본문과 그림, main은 변경하지 않았다.

## 확인 및 한계

- R1 SHA256SUMS와 게시용 해시 확인. verify.py에서 F2–7 산술 검산. compare.mjs에서 F4 라벨 두 개의 정렬 외 차이 없음. geometry.mjs로 8개 SVG의 글자 잘림 및 상호 겹침 확인.
- npm run build 및 npm run check 성공. dist의 HTML과 전용 SVG 경로에서 초안 제외 확인. npm run build:preview 및 BLOG_PREVIEW=1 npm run check 성공. 새 정적 시안은 기존 엔진의 자동 생성 대상이 아니므로 전용 테스트를 별도로 실행했다.
- 첫 320px 렌더에서 넘친 다섯 수식을 줄바꿈하고 개론 링크 경로를 바로잡았다. 최종 HTML의 KaTeX 135개 중 별도 수식 15개, 각주 5개. check.mjs에서 8개 캡션 순서와 원본 경로, 6개 화면 조건별 수식 및 페이지 가로 넘침, 확대, 이동, 스크롤과 포커스 복귀 확인. 터치 에뮬레이션 사용. 모바일의 보조 문구와 행렬 숫자는 작아서 확대가 필요하다.
- 공개 DEV URL 직접 요청은 재시도에도 HTTP 403이었다. GitHub 배포 성공과 구분한다. 독립 검수에서 공개 페이지의 실제 조작, 개론 링크, F4의 두 라벨, 수식과 설명의 흐름을 재확인한다. 운영 승인은 별도다.
