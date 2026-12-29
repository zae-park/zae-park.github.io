# Phase 5 추가 독립 검수 — 9e13b42 / #341

기존 독립 검수와 READY 판정을 유지한다. 이 검수에서 실제 [공개 DEV](https://zae-park.github.io/dev/2026/12/29/zae-vis-phase5-handoff/)에 접속, 7/7 DRAFT, 4개 Figure/캡션 및 각주/표, 4개 확대·닫기를 직접 확인했다. Claude 인라인 아이콘 자체가 확대 모달을 여는 기존 FAIL을 독립 재현했다. 구현 SHA의 SVG를 별도로 Inkscape 720/350/320px 래스터화하고 350/320을 직접 판독했다. 최소 글자 21/560×320=12px, 시각상 겹침·잘림 없음. 기존 보고와 동일한 네 해시. 실제 모바일 브라우저 터치 및 다크 모드는 이 검수에서 미실행, 전체 CI 재실행 없음. #341 build/deploy 성공을 직접 확인했다.

## 추가 보완 범위
- **Figure 4 (필수):** 실제 화면에서 Claude Code 경계 3건 화살표가 B 수락 r5/f2에 연결된다. 누적 5건 재현도 수락과 동일 행이다. [실증 절차](https://github.com/zae-park/zae-vis/blob/a9e341e4b142866570a5a084698272c40d863aad/docs/v2/phase5-product-proof.md)는 B 수락 및 새 checkpoint → 원본 SHA·남은 작업으로 구성한 B prompt → Claude Code 호출 → 결과 중계·등록/재검사 → 완료 r7 순서다. 수락과 제품 응답 등록을 구분하여 화살표가 실제 결과 등록에 도착하도록 수정. 독립 재현은 사후 검증 역할로 명확히 유지. 기존 4종/3열 역할과 공용 엔진을 유지하며 필요한 경우 세로 공간만 확보.
- **본문 (필수):** [ADR 0006](https://github.com/zae-park/zae-vis/blob/a9e341e4b142866570a5a084698272c40d863aad/docs/v2/adr/0006-task-revision-handoff.md)과 [TaskClient _settle](https://github.com/zae-park/zae-vis/blob/a9e341e4b142866570a5a084698272c40d863aad/backend/src/zaevis/interfaces/task_client_v12.py#L638-L692)에서 완료 조건은 모든 criterion passed 및 유효한 artifact version 근거, blocker 없음으로 확인. 가상 v4 가격표에서 어떤 항목을 재검사하고 근거를 붙여야 완료할 수 있는지, B가 과거 checkpoint와 최신 Context를 대조하고 수정할 권한을 확인하는 과정 설명 추가. P1 작업 모델, P4 Context, P5 권한/클라이언트 연결 관계와 프로필(인증된 작업 주체), 정확한 Task/operation Grant를 쉬운 말로 소개. 실제 배송비 사례에서는 모델이 JSON만 생성, 사용자 승인 도구가 Git과 TaskClient 호출, B prompt는 기존 대화가 아니라 zae-vis에서 구성했다는 설명 복원. 실제 입력 5건을 재계산했으며 5000에서만 <= 오식 결과가 바뀜: 원고 수치 PASS. 반복 분량 채우기 금지.
- **Figure 2:** 글자, 정렬 및 stale 거절은 PASS. 오른쪽 '고정 기록'에 '담당 유지'와 '소유권 해제'가 들어가 있어 현재 상태와 불변 기록이 섞인다. 체크포인트/상태 효과의 의미를 라벨·배치로 분리.
- **Figure 3:** 경로/기하 PASS. _settle은 expired/rejected/revoked receipt를 READ_ONLY로 반환하고 정상 결과에서 재조회를 진행하므로, 왼쪽 분기는 성공 시 현재 상태 재조회와 거절/만료의 확정 결과 보존을 구별하거나 캡션으로 명확화. 재시도 박스가 중단 열 하단까지 차지하는 시각적 모호성도 확인.
- **Figure 1 PASS:** 메모와 판본별 검수 상태가 선명하고 320px에서도 판독 가능. 재생성 필요 없음. Phase 4 연결/결말, 가상과 실제 예제, 증거 한계 PASS.
- 아이콘 수정은 기존 리뷰가 지정한 data-no-zoom 사용. 기존 게시물은 변경하지 않고 해당 Phase 5에서 확대 대상/탭 순서 제외 여부와 일반 Figure 확대를 재검사.

제작 담당 Codex가 보완 후 결과/CI/시각 증거를 등록하고 REVIEW로 반환. 운영 반영 금지. 기존 READY 인계와 동일 작업이며 추가 워커를 시작하지 않는다.
