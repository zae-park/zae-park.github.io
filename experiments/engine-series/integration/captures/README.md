# 본문 렌더링 검수 자료

[구현 b8b24d0](https://github.com/zae-park/zae-park.github.io/commit/b8b24d05e0274d19bb3b6e70cb7e985f7ad02a9c) · [설계 장부](../DESIGN.md) · [검수 보고서](../../../../docs/handoff/results/engine-series.md)

각 열의 숫자는 본문 Figure의 CSS 폭이다. 전체 글은 순서대로 1440, 390, 360px 화면이다. 각 그림의 기본 화면, 확대, 모바일 가로 이동은 같은 뷰어에서 촬영했다.

## 1. zae-engine-preprocessing

전체 글　[1440](zae-engine-preprocessing-1440-article.png) · [390](zae-engine-preprocessing-390-article.png) · [360](zae-engine-preprocessing-360-article.png)

|Figure|720|350|320|
|---|---|---|---|
|[1. branches](../../../../source/diagrams/zae-engine/branches.svg)|[기본](zae-engine-preprocessing-1440-0.png) · [확대](zae-engine-preprocessing-1440-0-zoom.png)|[기본](zae-engine-preprocessing-390-0.png) · [확대](zae-engine-preprocessing-390-0-zoom.png) · [이동](zae-engine-preprocessing-390-0-pan.png)|[기본](zae-engine-preprocessing-360-0.png) · [확대](zae-engine-preprocessing-360-0-zoom.png) · [이동](zae-engine-preprocessing-360-0-pan.png)|
|[2. ecg](../../../../source/diagrams/zae-engine/ecg.svg)|[기본](zae-engine-preprocessing-1440-1.png) · [확대](zae-engine-preprocessing-1440-1-zoom.png)|[기본](zae-engine-preprocessing-390-1.png) · [확대](zae-engine-preprocessing-390-1-zoom.png) · [이동](zae-engine-preprocessing-390-1-pan.png)|[기본](zae-engine-preprocessing-360-1.png) · [확대](zae-engine-preprocessing-360-1-zoom.png) · [이동](zae-engine-preprocessing-360-1-pan.png)|
|[3. batch](../../../../source/diagrams/zae-engine/batch.svg)|[기본](zae-engine-preprocessing-1440-2.png) · [확대](zae-engine-preprocessing-1440-2-zoom.png)|[기본](zae-engine-preprocessing-390-2.png) · [확대](zae-engine-preprocessing-390-2-zoom.png) · [이동](zae-engine-preprocessing-390-2-pan.png)|[기본](zae-engine-preprocessing-360-2.png) · [확대](zae-engine-preprocessing-360-2-zoom.png) · [이동](zae-engine-preprocessing-360-2-pan.png)|

## 2. zae-engine-model-builder

전체 글　[1440](zae-engine-model-builder-1440-article.png) · [390](zae-engine-model-builder-390-article.png) · [360](zae-engine-model-builder-360-article.png)

|Figure|720|350|320|
|---|---|---|---|
|[1. stages](../../../../source/diagrams/zae-engine/stages.svg)|[기본](zae-engine-model-builder-1440-0.png) · [확대](zae-engine-model-builder-1440-0-zoom.png)|[기본](zae-engine-model-builder-390-0.png) · [확대](zae-engine-model-builder-390-0-zoom.png) · [이동](zae-engine-model-builder-390-0-pan.png)|[기본](zae-engine-model-builder-360-0.png) · [확대](zae-engine-model-builder-360-0-zoom.png) · [이동](zae-engine-model-builder-360-0-pan.png)|
|[2. blocks](../../../../source/diagrams/zae-engine/blocks.svg)|[기본](zae-engine-model-builder-1440-1.png) · [확대](zae-engine-model-builder-1440-1-zoom.png)|[기본](zae-engine-model-builder-390-1.png) · [확대](zae-engine-model-builder-390-1-zoom.png) · [이동](zae-engine-model-builder-390-1-pan.png)|[기본](zae-engine-model-builder-360-1.png) · [확대](zae-engine-model-builder-360-1-zoom.png) · [이동](zae-engine-model-builder-360-1-pan.png)|
|[3. injection](../../../../source/diagrams/zae-engine/injection.svg)|[기본](zae-engine-model-builder-1440-2.png) · [확대](zae-engine-model-builder-1440-2-zoom.png)|[기본](zae-engine-model-builder-390-2.png) · [확대](zae-engine-model-builder-390-2-zoom.png) · [이동](zae-engine-model-builder-390-2-pan.png)|[기본](zae-engine-model-builder-360-2.png) · [확대](zae-engine-model-builder-360-2-zoom.png) · [이동](zae-engine-model-builder-360-2-pan.png)|

## 3. zae-engine-autoencoder

전체 글　[1440](zae-engine-autoencoder-1440-article.png) · [390](zae-engine-autoencoder-390-article.png) · [360](zae-engine-autoencoder-360-article.png)

|Figure|720|350|320|
|---|---|---|---|
|[1. encoder](../../../../source/diagrams/zae-engine/encoder.svg)|[기본](zae-engine-autoencoder-1440-0.png) · [확대](zae-engine-autoencoder-1440-0-zoom.png)|[기본](zae-engine-autoencoder-390-0.png) · [확대](zae-engine-autoencoder-390-0-zoom.png) · [이동](zae-engine-autoencoder-390-0-pan.png)|[기본](zae-engine-autoencoder-360-0.png) · [확대](zae-engine-autoencoder-360-0-zoom.png) · [이동](zae-engine-autoencoder-360-0-pan.png)|
|[2. skip](../../../../source/diagrams/zae-engine/skip.svg)|[기본](zae-engine-autoencoder-1440-1.png) · [확대](zae-engine-autoencoder-1440-1-zoom.png)|[기본](zae-engine-autoencoder-390-1.png) · [확대](zae-engine-autoencoder-390-1-zoom.png) · [이동](zae-engine-autoencoder-390-1-pan.png)|[기본](zae-engine-autoencoder-360-1.png) · [확대](zae-engine-autoencoder-360-1-zoom.png) · [이동](zae-engine-autoencoder-360-1-pan.png)|
|[3. latent](../../../../source/diagrams/zae-engine/latent.svg)|[기본](zae-engine-autoencoder-1440-2.png) · [확대](zae-engine-autoencoder-1440-2-zoom.png)|[기본](zae-engine-autoencoder-390-2.png) · [확대](zae-engine-autoencoder-390-2-zoom.png) · [이동](zae-engine-autoencoder-390-2-pan.png)|[기본](zae-engine-autoencoder-360-2.png) · [확대](zae-engine-autoencoder-360-2-zoom.png) · [이동](zae-engine-autoencoder-360-2-pan.png)|

## 4. zae-engine-dimension-converter

전체 글　[1440](zae-engine-dimension-converter-1440-article.png) · [390](zae-engine-dimension-converter-390-article.png) · [360](zae-engine-dimension-converter-360-article.png)

|Figure|720|350|320|
|---|---|---|---|
|[1. se-tree](../../../../source/diagrams/zae-engine/se-tree.svg)|[기본](zae-engine-dimension-converter-1440-0.png) · [확대](zae-engine-dimension-converter-1440-0-zoom.png)|[기본](zae-engine-dimension-converter-390-0.png) · [확대](zae-engine-dimension-converter-390-0-zoom.png) · [이동](zae-engine-dimension-converter-390-0-pan.png)|[기본](zae-engine-dimension-converter-360-0.png) · [확대](zae-engine-dimension-converter-360-0-zoom.png) · [이동](zae-engine-dimension-converter-360-0-pan.png)|
|[2. gates](../../../../source/diagrams/zae-engine/gates.svg)|[기본](zae-engine-dimension-converter-1440-1.png) · [확대](zae-engine-dimension-converter-1440-1-zoom.png)|[기본](zae-engine-dimension-converter-390-1.png) · [확대](zae-engine-dimension-converter-390-1-zoom.png) · [이동](zae-engine-dimension-converter-390-1-pan.png)|[기본](zae-engine-dimension-converter-360-1.png) · [확대](zae-engine-dimension-converter-360-1-zoom.png) · [이동](zae-engine-dimension-converter-360-1-pan.png)|
|[3. mean](../../../../source/diagrams/zae-engine/mean.svg)|[기본](zae-engine-dimension-converter-1440-2.png) · [확대](zae-engine-dimension-converter-1440-2-zoom.png)|[기본](zae-engine-dimension-converter-390-2.png) · [확대](zae-engine-dimension-converter-390-2-zoom.png) · [이동](zae-engine-dimension-converter-390-2-pan.png)|[기본](zae-engine-dimension-converter-360-2.png) · [확대](zae-engine-dimension-converter-360-2-zoom.png) · [이동](zae-engine-dimension-converter-360-2-pan.png)|
|[4. transfer](../../../../source/diagrams/zae-engine/transfer.svg)|[기본](zae-engine-dimension-converter-1440-3.png) · [확대](zae-engine-dimension-converter-1440-3-zoom.png)|[기본](zae-engine-dimension-converter-390-3.png) · [확대](zae-engine-dimension-converter-390-3-zoom.png) · [이동](zae-engine-dimension-converter-390-3-pan.png)|[기본](zae-engine-dimension-converter-360-3.png) · [확대](zae-engine-dimension-converter-360-3-zoom.png) · [이동](zae-engine-dimension-converter-360-3-pan.png)|

## 5. zae-engine-trainer

전체 글　[1440](zae-engine-trainer-1440-article.png) · [390](zae-engine-trainer-390-article.png) · [360](zae-engine-trainer-360-article.png)

|Figure|720|350|320|
|---|---|---|---|
|[1. trainer-hierarchy](../../../../source/diagrams/zae-engine/trainer-hierarchy.svg)|[기본](zae-engine-trainer-1440-0.png) · [확대](zae-engine-trainer-1440-0-zoom.png)|[기본](zae-engine-trainer-390-0.png) · [확대](zae-engine-trainer-390-0-zoom.png) · [이동](zae-engine-trainer-390-0-pan.png)|[기본](zae-engine-trainer-360-0.png) · [확대](zae-engine-trainer-360-0-zoom.png) · [이동](zae-engine-trainer-360-0-pan.png)|
|[2. trainer](../../../../source/diagrams/zae-engine/trainer.svg)|[기본](zae-engine-trainer-1440-1.png) · [확대](zae-engine-trainer-1440-1-zoom.png)|[기본](zae-engine-trainer-390-1.png) · [확대](zae-engine-trainer-390-1-zoom.png) · [이동](zae-engine-trainer-390-1-pan.png)|[기본](zae-engine-trainer-360-1.png) · [확대](zae-engine-trainer-360-1-zoom.png) · [이동](zae-engine-trainer-360-1-pan.png)|

## 6. zae-engine-trainer-addons

전체 글　[1440](zae-engine-trainer-addons-1440-article.png) · [390](zae-engine-trainer-addons-390-article.png) · [360](zae-engine-trainer-addons-360-article.png)

|Figure|720|350|320|
|---|---|---|---|
|[1. addons](../../../../source/diagrams/zae-engine/addons.svg)|[기본](zae-engine-trainer-addons-1440-0.png) · [확대](zae-engine-trainer-addons-1440-0-zoom.png)|[기본](zae-engine-trainer-addons-390-0.png) · [확대](zae-engine-trainer-addons-390-0-zoom.png) · [이동](zae-engine-trainer-addons-390-0-pan.png)|[기본](zae-engine-trainer-addons-360-0.png) · [확대](zae-engine-trainer-addons-360-0-zoom.png) · [이동](zae-engine-trainer-addons-360-0-pan.png)|
|[2. precision-mixer](../../../../source/diagrams/zae-engine/precision-mixer.svg)|[기본](zae-engine-trainer-addons-1440-1.png) · [확대](zae-engine-trainer-addons-1440-1-zoom.png)|[기본](zae-engine-trainer-addons-390-1.png) · [확대](zae-engine-trainer-addons-390-1-zoom.png) · [이동](zae-engine-trainer-addons-390-1-pan.png)|[기본](zae-engine-trainer-addons-360-1.png) · [확대](zae-engine-trainer-addons-360-1-zoom.png) · [이동](zae-engine-trainer-addons-360-1-pan.png)|
|[3. schedule](../../../../source/diagrams/zae-engine/schedule.svg)|[기본](zae-engine-trainer-addons-1440-2.png) · [확대](zae-engine-trainer-addons-1440-2-zoom.png)|[기본](zae-engine-trainer-addons-390-2.png) · [확대](zae-engine-trainer-addons-390-2-zoom.png) · [이동](zae-engine-trainer-addons-390-2-pan.png)|[기본](zae-engine-trainer-addons-360-2.png) · [확대](zae-engine-trainer-addons-360-2-zoom.png) · [이동](zae-engine-trainer-addons-360-2-pan.png)|

## 7. zae-engine-bijective-metrics

전체 글　[1440](zae-engine-bijective-metrics-1440-article.png) · [390](zae-engine-bijective-metrics-390-article.png) · [360](zae-engine-bijective-metrics-360-article.png)

|Figure|720|350|320|
|---|---|---|---|
|[1. accuracy](../../../../source/diagrams/zae-engine/accuracy.svg)|[기본](zae-engine-bijective-metrics-1440-0.png) · [확대](zae-engine-bijective-metrics-1440-0-zoom.png)|[기본](zae-engine-bijective-metrics-390-0.png) · [확대](zae-engine-bijective-metrics-390-0-zoom.png) · [이동](zae-engine-bijective-metrics-390-0-pan.png)|[기본](zae-engine-bijective-metrics-360-0.png) · [확대](zae-engine-bijective-metrics-360-0-zoom.png) · [이동](zae-engine-bijective-metrics-360-0-pan.png)|
|[2. giou](../../../../source/diagrams/zae-engine/giou.svg)|[기본](zae-engine-bijective-metrics-1440-1.png) · [확대](zae-engine-bijective-metrics-1440-1-zoom.png)|[기본](zae-engine-bijective-metrics-390-1.png) · [확대](zae-engine-bijective-metrics-390-1-zoom.png) · [이동](zae-engine-bijective-metrics-390-1-pan.png)|[기본](zae-engine-bijective-metrics-360-1.png) · [확대](zae-engine-bijective-metrics-360-1-zoom.png) · [이동](zae-engine-bijective-metrics-360-1-pan.png)|
|[3. matching](../../../../source/diagrams/zae-engine/matching.svg)|[기본](zae-engine-bijective-metrics-1440-2.png) · [확대](zae-engine-bijective-metrics-1440-2-zoom.png)|[기본](zae-engine-bijective-metrics-390-2.png) · [확대](zae-engine-bijective-metrics-390-2-zoom.png) · [이동](zae-engine-bijective-metrics-390-2-pan.png)|[기본](zae-engine-bijective-metrics-360-2.png) · [확대](zae-engine-bijective-metrics-360-2-zoom.png) · [이동](zae-engine-bijective-metrics-360-2-pan.png)|
|[4. detection](../../../../source/diagrams/zae-engine/detection.svg)|[기본](zae-engine-bijective-metrics-1440-3.png) · [확대](zae-engine-bijective-metrics-1440-3-zoom.png)|[기본](zae-engine-bijective-metrics-390-3.png) · [확대](zae-engine-bijective-metrics-390-3-zoom.png) · [이동](zae-engine-bijective-metrics-390-3-pan.png)|[기본](zae-engine-bijective-metrics-360-3.png) · [확대](zae-engine-bijective-metrics-360-3-zoom.png) · [이동](zae-engine-bijective-metrics-360-3-pan.png)|
