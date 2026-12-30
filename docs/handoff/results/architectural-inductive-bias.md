# Issue #19 심화 1/2, DONE

[최신 R2 검수 및 전후 비교](../reviews/aib/r2/README.md). 아래 첫 구현 기록은 R1 기준이며 R2 인계는 문서 마지막 절에 있다.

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

## R2, REVIEW

[수정 1ba0892](https://github.com/zae-park/zae-park.github.io/commit/1ba0892b9b0fee2ccd99572d177f17d2d7fab68f), [DEV #361 빌드 및 배포 성공](https://github.com/zae-park/zae-park.github.io/actions/runs/52865197989), [판독 및 계산 근거](../reviews/aib/r2/README.md).

도입부의 별표 노출을 수정하고 네 가지 발생 지점과 구조적 가정 다섯 가지를 구분했다. Figure 8의 회전은 도형 중심을 고정하고 위치 변화는 별도 패널에 남겼다. 원본 단위 분할과 회전 증강 노출 여부도 명시했다. #18, Figure 1–7, R1 패키지, 공통 엔진, 테마와 뷰어는 변경하지 않았다.

npm run build, npm run check, npm run build:preview, BLOG_PREVIEW=1 npm run check 성공. 운영 HTML 및 전용 SVG 제외 확인. verify.py, r2/rotate.py, SHA256SUMS, compare.mjs, geometry.mjs, check.mjs 통과. 720/350/320px 두 테마에서 여덟 그림 48조건, 수식 15개 가로 넘침, 개론 링크 대상과 파일 존재, 강조 태그와 본문 별표 미노출 확인. 모바일의 작은 글씨 경고는 이전과 동일하며 확대 검수했다. 로컬 Chromium과 터치 에뮬레이션 결과다. 공개 DEV 요청은 배포 후 재시도에서도 HTTP 403이어서 실제 공개 페이지는 독립 검수에서 확인해야 한다.


## 독립 R2 종료

[독립 검수 PASS](../reviews/architectural-inductive-bias-independent.md). 공개 DEV 최신 원고/그림과 CI #361 성공 확인, R2의 세 보완 사항 수용. 모바일은 에뮬레이션 근거 및 캡처 판독으로 확인, 실기기 재실행은 미실행. DEV DONE, 운영 배포 별도 승인 대기.
