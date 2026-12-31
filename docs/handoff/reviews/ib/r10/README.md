# #18 R10, 개론과 심화 편 연결 검수

[편집 83eedd7](https://github.com/zae-park/zae-park.github.io/commit/83eedd7e9a0db00c403032b6ca766c5a7b0fc274), [인덱스 줄바꿈 3a5f878](https://github.com/zae-park/zae-park.github.io/commit/3a5f878e371279fe72b10f1eb704a5119f488e85), [전체 화면과 그림별 캡처](../README.md), [슬라이더](../interactive/README.md).

|본문에서 확인할 내용|350px 문단|
|---|---|
|제한과 선호가 작동하는 방식, 구조와 목적함수가 편향을 만드는 지점|[두 질문](axes.png)|
|convolution과 교차상관의 커널 방향, 공유 조건|[인덱스](offset.png)|
|점수가 작은 사례의 스칼라 계수와 각 입력 벡터의 크기, 방향|[기울기](gradient.png)|
|최적화 과정에서 생기는 선호와 사전학습 초기값의 예|[시작점](prior.png)|
|결말에서 심화 1/2로 이동|[링크](next.png)|

## 검수 범위

- [Git blob 목록](blobs.txt)은 기준 0b482f4와 최종 3a5f878에서 일치한다. Figure 1–6 모두 RETAIN. 본문 수치와 대조한 항목은 F1의 세 관측점과 외삽, F2의 직선 제약과 계수 제곱합, F3의 독립 가중치 24/12/3, F4의 중심 30과 90, F5의 좌우 경계와 새 입력, F6의 위치 분리 평가 계획이다. F5는 캡션에만 축과 원점 안내를 추가했다. #19와 기존 수식 블록은 그대로다.
- [왕복 이동 기록](navigation.txt)은 로컬 Chromium에서 개론의 심화 링크와 심화의 개론 링크를 직접 탭한 결과다. /dev/는 preview 빌드, /는 임시 작업 사본의 두 초안을 그 사본의 _posts에만 복사한 비공개 테스트 빌드다. 실제 운영 빌드에는 두 페이지와 전용 SVG가 없다. 심화 2/2는 예고만 둔다.
- Chromium 터치 에뮬레이션과 데스크톱에서 확인했다. 그림의 작은 모바일 라벨은 기존 확대 기능을 활용한다. R9와 동일한 SVG이므로 기존 [글자 크기 실측](../r9/fonts.json)이 적용된다.

## 재현

저장소 루트에서 Chromium 경로를 지정한 뒤 실행한다. 임시 작업 사본은 링크 확인에만 사용한다.

```sh
export CHROMIUM_PATH=/usr/bin/chromium
q=docs/handoff/reviews/ib
git ls-tree -r 3a5f878 source/diagrams/inductive-bias | diff - "$q/r10/blobs.txt"
sha256sum -c "$q/sha256.txt"
npm run build && npm run check
npm run build:preview && BLOG_PREVIEW=1 npm run check
t=$(mktemp -d)
cp -r src scripts astro.config.mjs package.json tsconfig.json source "$t/"
for i in node_modules experiments tools; do ln -s "$PWD/$i" "$t/$i"; done
(cd "$t" && cp source/_drafts/{inductive-bias-introduction,architectural-inductive-bias}.md source/_posts/ && npm run build)
node "$q/r10/check.mjs" "$t"
node tools/figures/math-review.mjs
node "$q/check.mjs"
node "$q/interactive/check.mjs"
```

## 배포 확인

[DEV](https://zae-park.github.io/dev/2026/12/30/inductive-bias-introduction/) 배포 작업은 [#362](https://github.com/zae-park/zae-park.github.io/actions/runs/52869010114), [#363](https://github.com/zae-park/zae-park.github.io/actions/runs/52869175610) 모두 성공했다. 검수 환경에서 공개 URL 직접 요청은 HTTP 403으로 응답해 배포 후 페이지 내용은 별도 확인이 필요하다. 캡처는 로컬 DEV 빌드 기준이다.
