# R4 편집 보완 결과 (구현자 기록)

상태: REVIEW. 구현 커밋 cf54156a0f369e29be61e10b4c3c5f764a11d3e8, 기준 커밋 293ee95. [작업 기준](../portfolio-r4-editorial-20270102.md). 독립 검수 전이며 운영(main) 변경 없음.

## 우선 수정
|항목|처리|근거|
|---|---|---|
|BTL 100배|원자료 소개와 결과, 기존 포트폴리오 목록에서 시간 단축 표현 삭제. 목표 epoch 비교와 실측 시간(분)을 분리|원자료의 epoch 및 시간 수치|
|CDP 비율|목록, 패널, 원자료에 분모(고객 계정 / 회원 ID 없는 주문) 명시, 정확도 아님을 표기|원자료|
|LBM MASK|원자료를 페이지 벡터 복원, 시간차 PE, 이진 분류 4종으로 통일|승인된 lbm.svg|
|이기종 ECG|원자료 차트 S** 0.791을 0.792로 통일. 막대 길이는 이미 0.7915 기준이라 그대로 둠|논문 표 archive/portfolio/figs/ecgcls_table.jpg의 평균 0.7915|
|CT 물리|금속에서 X선이 굴절된다는 설명을 강한 흡수(photon starvation), beam hardening, 산란으로 수정|[Boas and Fleischmann 2012](https://typeset.io/pdf/ct-artifacts-causes-and-reduction-techniques-3km19o9ami.pdf). 검색 결과의 요약으로 확인했으며 전문은 읽지 않음|
|CT 한계|목록과 패널에 10° 조건의 치아 변형 명시(금속과 희소 투영을 함께 다룬 실험)|원자료 결과|
|zae-labeler|구현, 개발 중, 미지원을 표로 구분|공개 소스 fd42984의 모드 등록 코드, README, 기술 포스트|
|zae-vis|사용자 중계와 별도 재현 5건으로 한정, 자동 인계 미검증 표기|Phase 5 포스트|

## 목록과 패널
- 좁은 폭의 라벨 열을 77px에서 30px로 줄이고 701~900px은 왼쪽 프로젝트, 오른쪽 세 줄 배치로 변경. 개인 프로젝트에 범위 행 추가.
- 15개 패널에서 문단과 같은 내용을 반복하던 불릿, 표, 간이 도식을 정리. LBM의 토큰/계층 간이 도식과 CDP의 A/B/C 예시는 대표 Figure와 겹쳐 삭제.
- LBM과 CDP의 상세 보기는 같은 원자료의 각 섹션(#lbm, #identity)으로 이동. 이에 맞춰 portfolio-r4의 nav.mjs, direct.mjs 기대 주소만 변경.

## 검사
- npm run build / check: 197페이지 통과, 운영 빌드에 portfolio-preview 없음. 미리보기 build / check: 214페이지 통과. check:l10n 실패 0.
- 로컬 Chromium: 목록 5개 폭 x 2개 테마 가로 넘침 0. check.mjs 10조합(패널 15개씩), nav.mjs, direct.mjs, keyboard.mjs 통과. 섹션 바로가기는 390px과 1280px에서 도착 위치 확인.
- sha256.txt의 승인 자산 3개 일치. 이미지와 SVG 변경 없음.
- 캡처: [320](list-320-light.jpg), [390 다크](list-390-dark.jpg), [768](list-768-light.jpg), [1440](list-1440-light.jpg), [CDP](f-cdp-390.jpg), [BTL](f-blended-transfer-900.jpg), [CT](f-ct-mar-900.jpg). 캡처는 외부 글꼴을 차단한 상태이며, 패널 3장은 표 숫자 줄바꿈 등 마지막 소규모 수정 직전 화면이다.

## 남은 사항
- 원자료는 사실 오류와 불명확한 조건만 수정했다. 11개 원자료 전체를 개요, 설계, 검증, 논문 순서로 재배치하는 작업은 하지 않았다.
- 기존 글 source/_posts/CT-MAR.md의 굴절 설명과 source/award.md의 "학습시간 100배 가속"은 이번 범위 밖이라 그대로다. 소유자 판단 필요.
- 실제 휴대전화의 확대/이동, 공개 DEV 주소의 직접 확인, 독립 검수는 미실시.

## 추가 변경 (소유자 요청)
- 구역 이름을 "프로젝트"와 "석사 연구"로 변경. source/_posts/CT-MAR.md와 source/award.md도 수정해 위 남은 사항에서 해소됐다.
- 개인 프로젝트 3개의 상세 패널과 독립 페이지를 삭제하고 목록에서 /projects/ 페이지로 바로 연결. 대표 이미지가 블로그 설명용 도식이라 프로젝트 소개로 맞지 않는다는 판단이다. 패널은 12개다. 위의 "15개" 기록과 목록 캡처는 이 변경 이전 상태다.
- zae-engine과 zae-labeler 프로젝트 페이지(한국어, 영어)에 한 줄 소개 추가. 문구는 홈 카드와 같다.
- 재검사: 제목, 행, 키보드로 이동(320, 768, 1440px), check.mjs 10조합(패널 120건), nav.mjs, direct.mjs, keyboard.mjs 통과. 운영 197페이지와 미리보기 211페이지 검사 통과.

## 썸네일과 문구 압축 (소유자 요청)
- 목록 15개 항목에 작은 대표 이미지 추가. 기존 그림의 일부를 잘라 288×192 WebP로 만든 파생 파일(source/portfolio-preview/thumbs/)이며 원본 그림은 바꾸지 않았다.
- 목록과 패널에서 "미측정", "정량 평가 없음", "미검증" 표현 삭제. 목록 문구와 패널 6개의 결과 문장을 압축했다. 수치의 조건(패치 데이터가 적을 때, 사전학습 10 epoch, 투영 간격 10° 변형, 미발표)은 유지했다.
- 재검사: 목록 5개 폭 × 2테마 넘침 없음, 썸네일 15장 로드, check.mjs 10조합, nav.mjs, direct.mjs, keyboard.mjs 통과. 운영 197페이지와 미리보기 211페이지 검사 통과.

## 운영 전환 (소유자 승인)
- 새 목록이 /portfolio/를 대체한다. 이전 첫 화면은 Git 기록에 남는다. 요약 패널 12개는 /portfolio/<slug>/에 있으며 canonical은 기존 상세 페이지를 가리켜 사이트맵에서 제외된다.
- 요약 패널 12개는 영어판이 없어 editorial/localization-pending.json에 추가했다.
- 운영 빌드 확인: 390, 1440px에서 홈 → 포트폴리오 이동, 패널 12개와 그림 로드, 내부 링크 59개와 앵커, 기존 상세 페이지에서 돌아오기 통과.

## 썸네일 정정 (소유자 지적)
- 이전 썸네일은 3개(심박 검출, PhysioNet, Diffusion)가 대표 이미지가 아니었고 나머지 9개는 일부만 잘려 있었다. 12개 모두 패널의 첫 이미지를 자르지 않고 전체로 축소했다. 크기는 PC 120×80px, 900px 이하 102×68px.
- 재검사: 320~1440px 넘침 없음, 기존 패널/키보드/링크 검사 통과. dev에만 반영했고 운영 반영은 소유자 확인 대기.
- zae-vis 썸네일은 홈 화면과 같은 로고(source/img/projects/zae-vis.svg)로 교체.

## English version (2027-01-02)

The owner asked for an English portfolio. All 25 pages are translated under `source/en/portfolio/` with the same structure, numbers and conditions, and share the Korean CSS, scripts and images. Each page links to its other language. Production pages carry `hreflang` links; summary panels leave these to their detail page.

- `cdp-en.svg` replaces labels only (`tools/figures/en-labels.json`); the accepted original is unchanged. Inline charts use English labels.
- Six raster figures keep Korean labels (`ct_sparse_strip`, `crea_bandit`, `mri_sense`, `mri_data`, `mri_flow`, `ct_gui_mask`); the English captions say so.
- The older award page and the portfolio PDF are Korean only and marked as such.
- Checked in the preview build: 50 pages at 320, 390, 768 and 1440 px, both themes at 1440 px; 24 drawers; 122 internal links.
- Not checked: a real phone, live production URLs, an independent review of the English text. The owner confirmed the romanization Chang-Beom Ahn.
- The three CT posts now have English versions, and the CT portfolio page links to them. The Korean dose table image in the compressive sensing post is an English list there.
