# Phase 5 · 독립 검수 보완 · aded75d

Chromium 로컬 DEV 빌드. 본문 열은 전체 페이지, 그림 열은 확대 후 이동한 화면이다. 원래 크기는 아래 표를 참조한다.

| 테마 | 본문 | 그림 1 | 그림 2 | 그림 3 | 그림 4 |
|---|---|---|---|---|---|
| light | [1440](light-1440-page.png) | [확대](light-1440-memo-vs-task-r1.svg-pinch.png) | [확대](light-1440-ownership-timeline-r1.svg-pinch.png) | [확대](light-1440-receipt-recovery-r1.svg-pinch.png) | [확대](light-1440-product-relay-r1.svg-pinch.png) |
| dark | [1440](dark-1440-page.png) | [확대](dark-1440-memo-vs-task-r1.svg-pinch.png) | [확대](dark-1440-ownership-timeline-r1.svg-pinch.png) | [확대](dark-1440-receipt-recovery-r1.svg-pinch.png) | [확대](dark-1440-product-relay-r1.svg-pinch.png) |
| light | [390](light-390-page.png) | [확대](light-390-memo-vs-task-r1.svg-pinch.png) | [확대](light-390-ownership-timeline-r1.svg-pinch.png) | [확대](light-390-receipt-recovery-r1.svg-pinch.png) | [확대](light-390-product-relay-r1.svg-pinch.png) |
| dark | [390](dark-390-page.png) | [확대](dark-390-memo-vs-task-r1.svg-pinch.png) | [확대](dark-390-ownership-timeline-r1.svg-pinch.png) | [확대](dark-390-receipt-recovery-r1.svg-pinch.png) | [확대](dark-390-product-relay-r1.svg-pinch.png) |
| light | [360](light-360-page.png) | [확대](light-360-memo-vs-task-r1.svg-pinch.png) | [확대](light-360-ownership-timeline-r1.svg-pinch.png) | [확대](light-360-receipt-recovery-r1.svg-pinch.png) | [확대](light-360-product-relay-r1.svg-pinch.png) |
| dark | [360](dark-360-page.png) | [확대](dark-360-memo-vs-task-r1.svg-pinch.png) | [확대](dark-360-ownership-timeline-r1.svg-pinch.png) | [확대](dark-360-receipt-recovery-r1.svg-pinch.png) | [확대](dark-360-product-relay-r1.svg-pinch.png) |

| 본문 내 폭 | 그림 1 | 그림 2 | 그림 3 | 그림 4 |
|---|---|---|---|---|
| 720px | [기본](zae-vis-phase5-handoff-1440-0.png) | [기본](zae-vis-phase5-handoff-1440-1.png) | [기본](zae-vis-phase5-handoff-1440-2.png) | [기본](zae-vis-phase5-handoff-1440-3.png) |
| 350px | [기본](zae-vis-phase5-handoff-390-0.png) | [기본](zae-vis-phase5-handoff-390-1.png) | [기본](zae-vis-phase5-handoff-390-2.png) | [기본](zae-vis-phase5-handoff-390-3.png) |
| 320px | [기본](zae-vis-phase5-handoff-360-0.png) | [기본](zae-vis-phase5-handoff-360-1.png) | [기본](zae-vis-phase5-handoff-360-2.png) | [기본](zae-vis-phase5-handoff-360-3.png) |

[기본 측정](inline.json) · [확대 측정](results.json) · [재현 스크립트](check.mjs)

파일명 pinch는 기존 캡처 규칙이다. 360·390은 두 손가락 터치 에뮬레이션, 1440은 확대 버튼과 방향키를 사용했다. 확대 시 화면 밖 영역은 이동해 읽는다.
