# Issue 21 · zae-vis R2 자체 검수

[승인 시안 271932c](https://github.com/zae-park/zae-park.github.io/tree/271932c4d26c79a597b59149c4d06284124e16a7/docs/figure-design/zae-vis/series-followup-r2) / [구현 e1c1553](https://github.com/zae-park/zae-park.github.io/commit/e1c15530029228eafb3284df17a814c759bad65e) / [기존 36개 대응표와 캡처](figures.md) / [검사 결과 인계](../../../results/zae-vis-series-followup-r2.md)

## 시각 검수

아래 PC와 모바일 비교에서 왼쪽은 R1 게시 화면, 가운데는 승인된 SVG를 Chromium에서 같은 폭으로 렌더링한 결과, 오른쪽은 이번 로컬 DEV 본문이다. SVG 12개의 원본과 게시본은 동일하다. 이미지 캡처의 높이는 본문 배치에 따라 최대 1px 차이가 있었다. 픽셀 단위 동일성을 판정 기준으로 삼지 않았다.

|그림|PC|모바일|독자가 따라갈 수 있는 관계와 자체 판정|
|---|---|---|---|
|Memory F2|[720](memory-f2-720.png)|[320](memory-f2-320.png)|수용. 카드마다 아이콘과 전체 이름, 질문, 예가 함께 읽힌다. PC 두 열에서 모바일 한 열로 바뀌어도 여섯 관점의 순서는 같다. 한 작업이라는 전제는 제목과 캡션에 남겼다.|
|Memory F3|[720](memory-f3-720.png)|[320](memory-f3-320.png)|수용. 네 역할 중 WAL 추정에서만 관리 항목으로 내려온다. 모바일에서 선이 근거 자료의 바깥을 돌아 아래로 들어간다. 질문형 설명과 검증 전 상태를 함께 읽을 수 있다.|
|Memory F7|[720](memory-f7-720.png)|[320](memory-f7-320.png)|수용. 여러 AI 아래의 공통 인터페이스와 세 검사, 공유 기록이 하나의 구조로 보인다. 앞 문단의 WAL 제안은 요청 예시로 유지했다. 중복 구성도 링크 두 개는 제거했다.|
|Evolution F3|[720](evolution-f3-720.png)|[320](evolution-f3-320.png)|수용. 가로 또는 세로 시간축에서 K-014와 정확도 0.90이 같다. null은 새 조회 화면에만 있고 Stable Core에 적용 범위와 권한까지 남는다.|
|Evolution F5|[720](evolution-f5-720.png)|[320](evolution-f5-320.png)|수용. 서로 다른 쓰임이 검토 지점으로 모이고 사용자 결정 뒤 두 개념으로 갈라진다. 정의 바로 뒤에 두고, 승인한 세 건에 D가 추가되는 경우는 본문에서 별도로 다룬다.|
|Phase 5 F4|[720](phase5-f4-720.png)|[320](phase5-f4-320.png)|수용. B 요청 구성에서 Claude Code로 향하는 선과 결과가 돌아오는 화살표를 구분할 수 있다. 일반 입력 두 건과 경계 세 건은 독립 재현 영역에 한 번씩 나온다. 5,000센트는 배송비 0이다.|

**Phase 2**의 [F4](phase2-f4.png)와 [F6](phase2-f6.png)는 각각 이전 PC 발췌, R2 PC 전체 화면, R2 모바일 발췌 순이다. PC에서는 메뉴와 선택한 패널을 함께 보고, 모바일에서는 원문과 후보 또는 승인 상태와 계획을 차례로 확인한다. 합성 자료의 크기 42는 검토 요청 전이고, Registry 1→2 계획은 승인 후 적용 전이며 기존 기록 영향은 0건이다. 발췌는 각각 확대되며 전체 화면 원본 링크가 별도로 있다. [640/641px 전환 및 원본 링크 확인](phase2.json).

## 7편의 본문 흐름

각 링크는 수정 후 PC 및 모바일의 본문 캡처다. [제목, 문단 수, 캡션, 수식과 각주 검사](prose.json)도 함께 남겼다.

- Memory [PC](after/1-pc.jpg) / [모바일](after/1-320-light.jpg). 백업 메모에서 질문과 지식 후보를 구분하고, 늦은 요청을 거절하는 이유에서 공통 구조로 연결된다. F1과 F4–6은 유지했다.
- Evolution [PC](after/0-pc.jpg) / [모바일](after/0-320-light.jpg). 저장 형식 변경과 의미 분리를 구분하고 검토 중 대상이 바뀌면 승인만으로 적용하지 않는 이유를 설명한다. F4의 보류는 제3의 의미가 아니다.
- Phase 1 [PC](after/2-pc.jpg) / [모바일](after/2-320-light.jpg). 같은 실행의 정정과 새 실행, 담당자 변경과 수정본 변경을 구분한다. [표](guard-320.png)에서 2/8은 두 조건만 통과한다. 선택 교환과 스냅샷 복원 설명을 보존했다.
- Phase 2 [PC](after/3-pc.jpg) / [모바일](after/3-320-light.jpg). 실제 UI와 가상 계산, 고정 응답 검증을 분리했다. [모바일 수식](math-320.png)에서 4/5와 4/6의 분모가 다르며 줄바꿈이 식을 가르지 않는다.
- Phase 3 [PC](after/4-pc.jpg) / [모바일](after/4-320-light.jpg). 현재 및 과거 값 조회에서 제안과 승인 권한, 재시도 결과로 이어진다. [프로필](roles-320.png)과 [실제 확인 범위](clients-320.png)를 구분했다.
- Phase 4 [PC](after/5-pc.jpg) / [모바일](after/5-320-light.jpg). 필수 맥락을 담고 남은 292바이트에서 400 제외와 200 포함을 대조한다. 새 계획 확인과 세션이 저장한 참조의 차이를 보존했다.
- Phase 5 [PC](after/6-pc.jpg) / [모바일](after/6-320-light.jpg). 가격표는 가상 사례이고 배송비는 사용자가 응답을 중계한 실증이다. F1–3의 소유권 및 응답 유실 경로를 변경하지 않았다.

## 자동 검사와 제약

- [신규 SHA-256](SHA256SUMS) / [화면에 사용한 전체 자산](published.sha256). [표시 폭과 실제 선택 파일, 최소 및 최대 글자 크기](after.json)는 글 번호, 본문 폭, 테마, 표시 이미지 순번, 파일명, 내부 폭, 최소 및 최대 CSS px 순이다. 번호는 Evolution, Memory, Phase 1–5 순으로 0부터 센다.
- 기존 36개 중 Phase 1의 표 전환을 유지해 현재 35개 Figure다. 데스크톱 35장, 모바일 4폭에서 각 37장, 두 테마로 366건을 검사했다. 페이지 가로 넘침, 확대 원본, 키보드와 탭, 닫기와 복귀를 확인했다. Chromium 터치 에뮬레이션으로 320px 본문 다크에서 핀치와 이동, 280px에서는 각 글 마지막 이미지의 핀치 후 닫기를 확인했다. [다크 검사](dark.json) / [두 빌드 경로의 JS 비활성 검사](static.json). 실기기 측정은 아니다.
- [글자 상자 검사](ink.json)는 38개 SVG의 686개 text를 대상으로 했다. 기존 5개 그림의 인접 행과 모바일 Memory F3의 두 쌍은 글자 상자가 교차했다. F3의 실제 글리프 세로 간격 추정치는 2, 1단위로, [화면](after/1-320-light-3.png)에서도 줄이 분리된다. 등록 그림 기하 검사 오류는 0건이었다. 모바일 280px에서 R2 최소 글자는 8.8–9.5px로 경고 대상이다. 시안의 글자 크기와 자간은 그대로 유지했다. 보조 주석과 UI 세부값은 확대해서 읽는 편이 좋다.

## 재현

저장소 루트에서 npm install 후 아래를 실행한다. Python Pillow, Playwright와 Chromium을 사용한다. [재검사 절차](replay.sh)는 기존 R1 검사에서 보이는 이미지만 선택하고 Phase 2의 반응형 개수 차이를 반영한다. 새 브라우저 캡처와 JSON은 스크립트가 출력하는 임시 폴더에 생성된다.

```sh
export CHROMIUM_PATH=/usr/bin/chromium
npm run build:preview && BLOG_PREVIEW=1 npm run check
npm run build && npm run check
node --test tools/figures/core.test.mjs
node tools/figures/verify-generated.mjs && node tools/figures/validate.mjs && node tools/figures/manifest.mjs
t=$(mktemp -d)
ln -s "$PWD/public-preview" "$t/dev"
python -m http.server 8021 --bind 127.0.0.1 -d "$t" &
python -m http.server 8022 --bind 127.0.0.1 -d dist &
bash docs/handoff/reviews/vis21/r2/replay.sh
```
