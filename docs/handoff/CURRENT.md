# Current work

- Task: [#21 zae-vis 7편 R1](tasks/zae-vis-series-followup-r1.md)
- State: REVIEW
- [R2 설계 재검수](reviews/zae-vis-series-r2-design-20270101.md): 정적 시안 PASS(Phase 5 F4 연결 간격 보완), 12개 SVG 해시 및 720/350/320/280px 렌더 확인. 실제 시안 승인 및 구현 후 통합 검수 PENDING.
- [R2 복원 설계 및 실제 비교 시안](../../docs/figure-design/zae-vis/series-followup-r2/README.md), [R2 수정 명세](tasks/zae-vis-series-followup-r2.md): 6개 PC/모바일 시안과 Phase 2 원본 화면 복원 범위 준비 완료, 실제 시안 승인 PENDING. 승인 전 작업 claim 금지, main 미변경.
- [구현자 재검수 및 전후 비교](reviews/vis21/recheck/README.md) — R1 설계 FAIL 유지. Memory F7 전체 구성도 링크 중복 추가 확인. R2 범위와 실제 시안 승인 대기.
- [검수 인계](results/zae-vis-series-followup-r1.md), [36개 대응표와 캡처](reviews/vis21/figures.md), [DEV CI #370 성공](https://github.com/zae-park/zae-park.github.io/actions/runs/52949283152), 848a249. [독립 시각 재검수 FAIL](reviews/zae-vis-series-r1-independent-20261231.md): 구현 충실도 확인, 설계 퇴행(특히 Memory F2/F7). 공개 DEV SVG 직접 대조 확인. 소유자와 R2 범위 확정 전 REVIEW 유지, 운영 배포 보류.
- Executor: Codex, 2d0eec5990644e1ab6bc0bc1b4b71879dc380684, 2026-12-31T10:20:13Z

## Previous
- Task: [#18 개론 R10](https://github.com/zae-park/zae-park.github.io/issues/18), [#19 심화 1/2](https://github.com/zae-park/zae-park.github.io/issues/19)
- State: DONE (독립 원고 검수 PASS, 운영 배포 CI 별도 확인)
- #18 [R10 독립 검수 PASS](reviews/inductive-bias-introduction-independent.md), [작업자 검수](reviews/ib/r10/README.md), [결과](results/inductive-bias-introduction.md), [DEV CI #363](https://github.com/zae-park/zae-park.github.io/actions/runs/52869175610).
- #19 [R2 독립 검수 PASS](reviews/architectural-inductive-bias-independent.md), [결과](results/architectural-inductive-bias.md), [DEV CI #361](https://github.com/zae-park/zae-park.github.io/actions/runs/52865197989).
- Owner authorized release conditional on PASS. 두 원고를 source/_posts로 승격하며 Figure 및 본문은 변경하지 않는다. dev→main PR 및 운영 CI로 배포 상태를 확인한다.
- 심화 2/2 미등록, 이후 별도 기획/승인.
