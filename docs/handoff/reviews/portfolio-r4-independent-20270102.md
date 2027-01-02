# Portfolio R4 독립 검수 (2027-01-02 KST)

## 판정

**독립 시각 검수 PASS / DEV 공개 주소 확인 PASS.** 구현 재요청이 필요한 차단 결함은 확인하지 않았다. 운영 승격은 소유자 승인 대기. 실제 모바일 기기에서의 독립 pinch 및 pan 재실행은 미확인으로 남긴다.

- 검수 기준 구현: fe0a7b2c0ea830f1793cc12b31d8e9d756071f3b
- 증빙 커밋: 6e8f7993f4b7ee228d10b7bb0e7e12cb5dfee668
- [DEV](https://zae-park.github.io/dev/portfolio-preview/) / [구현자 검수](portfolio-r4/README.md) / [Pages #385](https://github.com/zae-park/zae-park.github.io/actions/runs/53250356126)

## 독립 검수

1. 공개 DEV 목록 및 프로젝트 직접 상세 15/15 HTTP 200. 상세별 네 핵심 항목(문제, 핵심 접근, 본인 기여, 검증 및 결과), 상세 보기 원자료 링크 15/15 HTTP 200, 상세 원문 가운뎃점 없음(HTML 검사). LBM/CDP는 기존 공유 CDP 원자료를 의도적으로 사용한다.
2. 공개 자산의 Git blob SHA 직접 계산 및 승인 원본과 대조: LBM b123a54157d8854d6b56c3b8525ea7822ff92ee0, CDP f6d4cd62a47ee9e5e7cb44911e3c774103d97a08, BTL 4a8963d918cc32194656123da82f934507a042d3. 세 자산 모두 바이트 일치.
3. 공개 DEV 실제 데스크톱 브라우저에서 CDP, LBM, BTL 패널 렌더링 확인. 헤더 상세 보기 및 닫기, 4항목 순서, 대표 Figure, 설명, 관련 프로젝트 전환을 확인. CDP 이미지 확대 버튼 및 Escape로 닫기와 원래 확대 링크로 포커스 복귀 확인. LBM 설계 및 실험 상세 펼침 확인. 목록 스크롤 상태에서 sticky 내비게이션 확인.
4. LBM: 이벤트/파라미터 벡터화, 토큰 입력, Time-aware PE, Transformer Encoder, CLS 다중 과제 및 MASK 복원 손실 구조 승인본 그대로. 본문과 일치한다. CDP: 회원 2건, 비회원 주문 1건, 별도 고객 1건 및 파티션 재배치, DBSCAN 분포와 증분 ID 통합, 작은 차트 제목과 커버리지 곡선을 확인. 본문에서 커버리지의 이론 확률 및 가상 예시를 명시하고 실측 성과와 구분한다. BTL: 기존 Conv1~9 출력 자료, 학습 조건 및 오차 영상 설명을 확인.
5. 구현자가 기록한 320px 좌우 대조 3종, 350px 라이트 실제 패널 3종, 320px 다크 확대 3종과 sticky 목록을 독립 시각 확인. 좁은 화면의 SVG/JPEG 내부 글자는 작지만 내용 손실 없이 확대되는 구조이며 캡처상 헤더 버튼과 본문 줄바꿈에 겹침 없음. 실제 모바일 기기에서 pinch/pan 실재생은 아직 못 했다. 구현자의 150 조합 및 174 확대 검사와 구분한다.
6. GitHub Actions #385 build, deploy 모두 success 확인. 검수 대상 변경은 preview UI, 상세, LBM/CDP 자산 및 인계 문서 범위. main 및 기존 운영 페이지는 수정하지 않았다.

## 후속

현재 UI/자산 유지 권고. 추가 재설계는 필요하지 않다. 운영 전환은 소유자가 승인할 때 별도 처리하고 기존 운영 페이지 및 다른 포스트를 보존한다.
