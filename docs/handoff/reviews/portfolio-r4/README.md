# R4 포트폴리오 DEV 검수

[DEV 목록](https://zae-park.github.io/dev/portfolio-preview/) / [작업 기준](../portfolio-r3-independent-20270102.md) / [구현 fe0a7b2](https://github.com/zae-park/zae-park.github.io/commit/fe0a7b2c0ea830f1793cc12b31d8e9d756071f3b) / [Pages #385](https://github.com/zae-park/zae-park.github.io/actions/runs/53250356126)

## 승인 자료와 구현 대조

세 자료 모두 REUSE로 처리했다. [SHA256](sha256.txt)은 게시 경로의 원본 파일 기준이다. LBM과 CDP는 각 승인 커밋의 build.py를 독립 임시 폴더에서 실행하고 출력 SVG와 승인 SVG를 cmp로 대조했다. 게시 파일과 로컬 DEV 서버의 응답도 승인 원본과 바이트 단위로 일치한다. PNG는 검수에만 사용했다.

- [LBM c361afb](https://github.com/zae-park/zae-park.github.io/tree/c361afbe970b3dec046bcff45d8c5e8d6cfb972f/docs/figure-design/portfolio-visual-r4-paper-examples)의 lbm.svg만 사용했다. 페이지 표현과 시간차, 반복 인코더, CLS의 네 가지 이진 분류와 MASK 복원 갈래를 유지했다. 예시 벡터를 실측값으로 해석하지 않는다.
- [CDP 5390382](https://github.com/zae-park/zae-park.github.io/tree/5390382424c9061d32924f33bfac25cd3b603f68/docs/figure-design/portfolio-visual-r4-cdp-approved)의 cdp.svg를 그대로 사용했다. [의미 명세](../../../figure-design/portfolio-visual-r4-cdp-partition-detail/README.md)에 따라 대표 2와 기록 3의 비교, 선택 파티션과 산점도의 연결, 전역 ID 변화를 확인했다. 곡선은 독립 무작위 등분할에서 고정된 두 기록에 비교 기회가 생길 확률이다. 실측 재현율이나 처리 시간이 아님을 바로 앞에서 구분했다. A, B, C 가상 예시는 별도 상세에 있다.
- [BTL 원본](../../../../source/portfolio/grad/figs/btl_featuremap.jpg)은 기존 대학원 연구 경로를 사용한다. Conv1부터 Conv9의 평균 출력과 오른쪽 오차 영상, 사전학습과 목표 학습 조건을 구분했다. 두 전이학습의 상대적 우열을 주장하지 않는다. 혼합 비율 및 epoch 비교는 펼친 상세에서 볼 수 있다.

각 링크의 왼쪽은 승인 자료이고 오른쪽은 실제 패널 내부의 이미지 캡처다. 720과 350에서는 승인 PNG를, 별도 PNG가 없는 320에서는 승인 SVG를 동일 폭으로 렌더링했다. BTL은 모든 폭에서 원본 JPEG와 비교했다. 폭은 이미지의 CSS 픽셀 기준이다. 뷰포트 전체 폭별 캡처는 아래에 별도로 수록했다.

|프로젝트|720px|350px|320px|상세 펼침|확대|
|---|---|---|---|---|---|
|lbm|[대조](comparison/lbm-720-pair.png)|[대조](comparison/lbm-350-pair.png)|[대조](comparison/lbm-320-pair.png)|[모바일](390-light/lbm-extra.jpg)|[PC](1440-light/lbm-zoom.jpg) / [모바일](320-dark/lbm-zoom.jpg)|
|cdp|[대조](comparison/cdp-720-pair.png)|[대조](comparison/cdp-350-pair.png)|[대조](comparison/cdp-320-pair.png)|[모바일](390-light/cdp-extra.jpg)|[PC](1440-light/cdp-zoom.jpg) / [모바일](320-dark/cdp-zoom.jpg)|
|blended-transfer|[대조](comparison/blended-transfer-720-pair.png)|[대조](comparison/blended-transfer-350-pair.png)|[대조](comparison/blended-transfer-320-pair.png)|[모바일](390-light/blended-transfer-extra.jpg)|[PC](1440-light/blended-transfer-zoom.jpg) / [모바일](320-dark/blended-transfer-zoom.jpg)|

## 실제 패널과 목록

각 폴더에 15개 프로젝트의 open 캡처가 있다. scroll은 대표 Figure까지 이동한 화면이다.

|뷰포트 폭|라이트|다크|고정 내비게이션|
|---|---|---|---|
|1440px|[패널](1440-light/)|[패널](1440-dark/)|[목록](1440-light/sticky.jpg)|
|768px|[패널](768-light/)|[패널](768-dark/)|[목록](768-light/sticky.jpg)|
|390px|[패널](390-light/)|[패널](390-dark/)|[목록](390-light/sticky.jpg)|
|350px|[패널](350-light/)|[패널](350-dark/)|[목록](350-light/sticky.jpg)|
|320px|[패널](320-light/)|[패널](320-dark/)|[목록](320-light/sticky.jpg)|

## 화면과 동작 검수

- 목록 소개 영역은 스크롤되며 작은 카테고리 행만 고정된다. 좁은 화면에서는 3열 두 줄이다. 상단 안전 영역을 CSS env로 확보하고, 좁은 폭에서 끊기던 대학원 기간과 수치 단위를 묶었다. [키보드 검사](keyboard.mjs)에서 320, 350, 390, 651, 768, 1440px의 여섯 카테고리가 모두 고정 행 아래에 나타났다.
- [패널 검사](check.mjs)는 각 항목의 원자료 주소, 같은 주소의 중복 여부, 역할, 네 항목 순서, 본문 폭, 확대 원본과 배율 변화, 닫은 후 포커스 복귀를 검사한다. PC는 우측, 모바일은 전체 높이의 패널이다. 모바일 첫 행에 분류, 상세 보기와 X를 두고 다음 행부터 제목과 소속, 기간, 역할을 표시한다. 고정 하단 동작과 독립 페이지로 보내는 링크는 제거했다.
- [내비게이션 검사](nav.mjs)에서 빠른 닫기와 다른 항목 열기 20회, 관련 프로젝트, 뒤로 및 앞으로, hash 직접 진입, Escape, X를 확인했다. 503 응답을 지연시켜 로딩 중과 실패 후에 원자료 링크가 남지 않는지 확인했다. LBM과 CDP의 목적지는 같은 CDP 원자료다.
- [직접 접근 검사](direct.mjs)에서 JS를 비활성화하고 320px로 15건 모두 상세 보기를 클릭해 목적지와 펼침을 검사했다. [LBM](direct-lbm.jpg), [CDP](direct-cdp.jpg), [혼합 전이학습](direct-blended-transfer.jpg)의 독립 상세 헤더도 확인할 수 있다. 관련 프로젝트, GitHub, 웹 서비스는 별도의 보조 링크로 유지했다.
- [같은 폭 비교](compare.mjs)에서 SVG의 화살표, 표의 행 정렬과 범례를 대조했다. 브라우저와 승인 PNG의 글꼴 가장자리 및 선 렌더링에는 미세한 차이가 있다. LBM의 CLS와 MASK 분기, CDP의 파티션에서 산점도로 향하는 화살표가 그대로 보인다. 320px와 350px에서는 표와 축 내부 글자가 작다. 확대 상태에서 원본을 이동해 읽을 수 있도록 기존 확대 기능을 유지했다. BTL은 네 행과 양쪽 입력 및 오차 영상을 자르지 않았다.
- 캡처는 높이 900px의 로컬 Chromium 기준이다. 패널 캡처는 외부 글꼴 요청을 차단하고 터치를 에뮬레이션했다. 실제 노치가 있는 기기, 다른 브라우저 및 운영 환경 전체를 시험한 것은 아니다.

## 재현

저장소 루트에서 의존성을 설치한 후 다음 명령을 실행한다. 검수 스크립트는 기존 캡처와 report.json을 갱신한다.

```sh
npm run build:preview && BLOG_PREVIEW=1 npm run check
site=$(mktemp -d)
ln -s "$PWD/public-preview" "$site/dev"
python3 -m http.server 8056 --bind 127.0.0.1 --directory "$site"
# 별도 터미널
export CHROMIUM_PATH=/usr/bin/chromium
q=docs/handoff/reviews/portfolio-r4
sha256sum -c "$q/sha256.txt"
node "$q/keyboard.mjs" && node "$q/nav.mjs" && node "$q/direct.mjs"
node "$q/compare.mjs" && node "$q/check.mjs"
```

## 결과와 인계

- DEV 빌드 및 정적 검사 통과. 15개 프로젝트 × 5개 폭 × 두 색상 모드 150조합 통과. 확대 174회는 각 조합의 대표 이미지 및 390 라이트의 보조 이미지를 포함한다. 화면 캡처 211장과 Figure 단독 캡처 9장, 좌우 대조 9장을 등록했다.
- 검사 초기에 패널 이동 중 서로 다른 프레임의 좌표를 비교해 버튼 간격 판정이 불안정했다. 같은 프레임에서 측정하도록 수정하고 150조합을 다시 통과했다. 최소 버튼 간격은 10 CSS px이다. 동일 폭 비교는 패널 테두리와 여백을 포함해 실제 이미지 너비가 지정값과 일치하는지 별도로 검사했다.
- GitHub Pages #385 build 및 deploy 성공. 배포 9018134332, ref dev, SHA fe0a7b2c0ea830f1793cc12b31d8e9d756071f3b. 공개 URL 요청은 실행 환경에서 HTTP 403이 반환돼 최종 화면을 확인하지 못했다. 독립 검수에서 공개 DEV의 링크와 실기기 화면을 확인할 필요가 있다. REVIEW 대기이며 main과 운영 포트폴리오는 변경하지 않았다.
