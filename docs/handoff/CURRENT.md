# Current work

- Task: [Portfolio R4 preview UI and final Figures](reviews/portfolio-r3-independent-20270102.md)
- State: REVIEW (R4 편집 보완 구현 완료, 편집 보완분 독립 검수 대기)
- 운영 전환: 소유자가 2027-01-02 운영 배포를 명시적으로 승인. source/portfolio-preview를 source/portfolio로 이동해 /portfolio/에서 제공하고 /dev/portfolio-preview/는 종료(대신 /dev/portfolio/). 기존 상세 페이지 11개 주소는 유지. 이전 기록의 "dev 전용"과 "운영 전환 보류"는 이 승인 이전 상태다.
- [편집 보완 결과와 캡처](reviews/portfolio-r4-editorial-result/README.md): 구현 cf54156a0f369e29be61e10b4c3c5f764a11d3e8. 우선 수정 5건, 목록과 15개 패널 정리. 이후 소유자 요청으로 개인 프로젝트 3개는 패널 없이 프로젝트 페이지로 연결(패널 12개). 승인 Figure 바이트 일치, 로컬 검사 통과. main 변경 없음.
- Executor: Claude Code, 293ee95fecbdf5800862556bef59231ace6c6958, 2027-01-02T06:36:53Z. 소유자 요청으로 Codex 담당분을 인수(Codex 2348e35, 05:35:25Z 기록 이후 푸시된 결과 없음).
- [운영 전 정보 구조 및 원고 검수](reviews/portfolio-r4-editorial-20270102.md): 목록 줄바꿈/정보 구조, 15개 패널 펼침 중복, 원자료 14개 고유 페이지 검토 완료. BTL epoch 대비 시간 표현 수정 필수, CDP 결과 분모/LBM 표현, 이기종 ECG 정밀도, 개인 프로젝트 상태 보완. 승인 대표 Figure 유지. 사용자 승인 이후 보완 구현, 운영 전환 보류.
- [R4 독립 검수 PASS](reviews/portfolio-r4-independent-20270102.md): 공개 DEV 15/15 상세 및 원자료 HTTP 200, 승인 LBM/CDP SVG 및 BTL 원본 바이트 일치, 실제 데스크톱 패널/확대 확인 및 모바일 캡처 검토. 추가 구현 차단 결함 없음. 실제 모바일 pinch/pan 독립 재실행 미확인. main 변경 없음.
- [R4 결과, 검수 및 비교 캡처](reviews/portfolio-r4/README.md)  |  [DEV](https://zae-park.github.io/dev/portfolio-preview/)  |  [Pages #385](https://github.com/zae-park/zae-park.github.io/actions/runs/53250356126)
- dev fe0a7b2c0ea830f1793cc12b31d8e9d756071f3b build 및 deploy 성공. 150조합, 확대 174회, 원자료 링크 및 전환 통과. 공개 주소 재확인은 HTTP 403으로 보류. main 변경 없음.
- Executor: Codex, 68d2e35904cb55057ab2867dc5600d0f598cfafd, 2027-01-02T04:43:03Z
- [R3 독립 검수 및 R4 UI/BTL 작업 명세](reviews/portfolio-r3-independent-20270102.md)
- LBM: [승인된 논문형 원본](https://github.com/zae-park/zae-park.github.io/tree/c361afbe970b3dec046bcff45d8c5e8d6cfb972f/docs/figure-design/portfolio-visual-r4-paper-examples)에서 LBM만 REUSE. CDP: [최종 승인 기준](https://github.com/zae-park/zae-park.github.io/tree/5390382424c9061d32924f33bfac25cd3b603f68/docs/figure-design/portfolio-visual-r4-cdp-approved) REUSE. 원민님이 구성을 승인하고 제목 크기만 축소하도록 위임했으며 실제 수정 렌더 확인. 레이아웃/내용/데이터 재설계 금지. 기존 R4 UI/BTL 명세와 15개 회귀 검수, 720/350/320px 및 실제 패널 확대/다크/라이트 검수 유지. CDP 비교 커버리지는 캡션에서 이론값 명시; 원본/상세 링크 유지. Codex는 작업 착수 시 RUNNING claim, 수행 후 REVIEW, main 금지.
- [보완 결과와 전후 비교](reviews/portfolio-r3/README.md) · [DEV](https://zae-park.github.io/dev/portfolio-preview/) · [Pages #384](https://github.com/zae-park/zae-park.github.io/actions/runs/53166773688)
- dev 5d8229d2d12a91fff4f3c6cae1e8865cb446bc61 build/deploy success. 로컬 120조합 및 확대 28건 통과. 공개 CDP 요청은 실행 환경에서 403, 독립 재확인 필요. main 변경 없음.
- Executor: Codex, 1fc881962115589a9fcd96e14ee0afbf8b19f5e1, 2027-01-01T16:30:10Z
- [R2 독립 재검수 및 수정 요청](reviews/portfolio-r2-independent-20270102.md): 공개 DEV 상세 15/15 확인, CDP 캡션 사실 오류 및 프로젝트별 대표 Figure 선정 보완 필요. 기존 승인 Figure 원본 및 운영 페이지 유지, DEV preview only.
- [구현·검수 기록과 240장 캡처](reviews/portfolio-r2/README.md) · [DEV](https://zae-park.github.io/dev/portfolio-preview/) · [Pages #383](https://github.com/zae-park/zae-park.github.io/actions/runs/53151163476)
- dev d387ae5f02a7e4d69285f3307142dc3d3e77db47 build/deploy success. 15개 상세 120조합, 20회 연속 전환, 직접 진입 및 독립 페이지 통과. 구현자 환경 CONNECT 403이었으나 독립 검수에서 공개 DEV 상세 15/15 응답 및 원문 대조 일치 확인. main 변경 없음.
- Executor: Codex, 9c2d0e2ee9e08fcd2db4de918dfa0a695ac4ba00, 2027-01-01T14:14:50Z
- [독립 검수 및 수정 명세](reviews/portfolio-r1-independent-20270101.md): 시안 충실도 확인 범위 PASS, 서류평가 관점 정보 구조 FAIL. 기존 Figure 유지, 핵심 역할/문제/접근/기여/결과 우선 노출. DEV preview only.
- [검수 기록 및 시안 대조](reviews/portfolio-r1/README.md) · [DEV](https://zae-park.github.io/dev/portfolio-preview/) · [Pages #382](https://github.com/zae-park/zae-park.github.io/actions/runs/53147417427)
- dev a2fba763b09656214e08505617ac4a798bcb2db2 build/deploy success. 구현 시 공개 주소 CONNECT 403, 독립 검수에서 공개 DEV 접속 확인. 이전 검수 기준본.
- Executor: Codex, 7ab1ea9ee332ee18328f4cffc2dd01f23ac05e92, 2027-01-01T13:44:32Z
- Owner approved the [immutable 15-project visual package](https://github.com/zae-park/zae-park.github.io/tree/8e396fbad4b1e39e6d979404efa9c75518016ba7/docs/figure-design/portfolio-visual-r1) in the implementation request. DEV portfolio-preview only.

## Previous review
- Task: [#21 zae-vis 7편 R2](tasks/zae-vis-series-followup-r2.md)
- State: REVIEW
- [R2 인계](results/zae-vis-series-followup-r2.md) · [비교 캡처](reviews/vis21/r2/figures.md) · [CI #371 성공](https://github.com/zae-park/zae-park.github.io/actions/runs/53095367743) · e1c1553. 공개 DEV 7편 및 승인 SVG 12개 직접 확인 완료. [독립 재검수](reviews/zae-vis-series-r2-independent-20270101.md): 시각 PASS, 별도 브라우저 인터랙션 재실행 PENDING.
- Owner approved the final R2 reference package on 2027-01-01 KST after design preflight PASS. [Immutable approved package](https://github.com/zae-park/zae-park.github.io/tree/271932c4d26c79a597b59149c4d06284124e16a7/docs/figure-design/zae-vis/series-followup-r2), [SHA256 manifest](https://github.com/zae-park/zae-park.github.io/blob/271932c4d26c79a597b59149c4d06284124e16a7/docs/figure-design/zae-vis/series-followup-r2/SHA256SUMS), [설계 재검수](reviews/zae-vis-series-r2-design-20270101.md).
- Scope: 6 desktop/mobile Figure pairs and Phase 2 original screenshot integration, retain other figures and existing body improvements. DEV only. Implementation and local checks complete. Independent visual review passed on captured evidence; independent mobile pinch replay pending (live desktop F2 zoom/fit/close verified). Owner explicitly approved production release on 2027-01-01 KST; [release PR #22](https://github.com/zae-park/zae-park.github.io/pull/22). DEV CI #372 passed before synchronization; preserve main-only CV/portfolio corrections.
- Executor: Codex, 27671689c39e1820e7f3ffc61415544c663a699f, 2027-01-01T05:29:55Z
- Prior R1: [독립 시각 검수 FAIL](reviews/zae-vis-series-r1-independent-20261231.md), [구현자 재검수](reviews/vis21/recheck/README.md), [R1 결과](results/zae-vis-series-followup-r1.md). R1 operational promotion blocked; R2 replaces the active correction task.

## Previous
- Task: [#18 개론 R10](https://github.com/zae-park/zae-park.github.io/issues/18), [#19 심화 1/2](https://github.com/zae-park/zae-park.github.io/issues/19)
- State: DONE (독립 원고 검수 PASS, 운영 배포 CI 별도 확인)
- #18 [R10 독립 검수 PASS](reviews/inductive-bias-introduction-independent.md), [작업자 검수](reviews/ib/r10/README.md), [결과](results/inductive-bias-introduction.md), [DEV CI #363](https://github.com/zae-park/zae-park.github.io/actions/runs/52869175610).
- #19 [R2 독립 검수 PASS](reviews/architectural-inductive-bias-independent.md), [결과](results/architectural-inductive-bias.md), [DEV CI #361](https://github.com/zae-park/zae-park.github.io/actions/runs/52865197989).
- Owner authorized release conditional on PASS. 두 원고를 source/_posts로 승격하며 Figure 및 본문은 변경하지 않는다. dev→main PR 및 운영 CI로 배포 상태를 확인한다.
- 심화 2/2 미등록, 이후 별도 기획/승인.
