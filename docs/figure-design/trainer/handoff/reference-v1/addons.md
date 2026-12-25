# Add-ons · v1 · addons.svg
- 목적: 클래스 확장과 메서드 위임의 대응 관계.
- 시안과 동일: Trainer → Restore → TrainerWithStateManager → WandBLogger, 아래로 확장하며 오른쪽 들여쓰기. 왼쪽 선은 확장 방향이지 UML 상속 표기가 아니다.
- logging: WandBLogger → Trainer; check_better: TrainerWithStateManager → Trainer. 위쪽 화살표는 super() 위임이며 번호는 실제 진입 순서. 빈 행은 구현 없음. 반환 이후 전송/저장 실행 순서는 생략한다.
- 클래스와 메서드 구현은 같은 행. 파랑 기본, 녹색 확장, 주황 첫 진입. 코드 글꼴과 일반 글꼴 구분. 강제 글자 압축 금지. 정렬/여백/선/화살촉 조정 가능, 구조 변경 금지.
- 캡션: 클래스는 아래로 확장되고 메서드는 파생 클래스에서 기본 클래스 방향으로 위임된다. 각 열의 숫자는 실제 메서드 진입 순서다.
