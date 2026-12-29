# zae-engine 7편 실험 인계

[설계 6b763db](../../docs/figure-design/engine-series/v1/README.md) · [고정 upstream](https://github.com/zae-park/zae-engine/tree/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine) · [Figure 비교와 게시 전 결정 사항](FIGURES.md) · [원자료](data/)

경로는 upstream의 `zae_engine/` 기준이다. 아래 실험은 동작과 반례를 확인한다. ECG 이외의 입력은 통제한 수치 예제다. 모델 성능이나 실제 연구 데이터에서의 개선을 추론할 수 없다. 8편은 실제 통합 학습과 예측 결과가 필요하다.

## 재현

블로그 전체 이력이 있는 저장소 루트에서 실행한다. Linux, Python 3.12.14, CPU, seed 42, 스레드 2개를 사용했다. [환경](data/environment.json)과 [패키지](requirements.txt)를 참고한다.

```sh
e=experiments/engine-series
u=$(mktemp -d)
git clone https://github.com/zae-park/zae-engine.git "$u"
git -C "$u" checkout --detach f79eb3c6721cd78b454d74b5ee738dfe43780553
python3.12 -m venv "$u-env"
"$u-env/bin/python" -m pip install --extra-index-url https://download.pytorch.org/whl/cpu -r "$e/requirements.txt"
"$u-env/bin/python" "$e/run.py" "$u"
npm ci
npm run build:preview
BLOG_PREVIEW=1 npm run check
node --test tools/figures/core.test.mjs
node "$e/render.mjs"
CHROMIUM_PATH=/usr/bin/chromium node "$e/review.mjs"
git diff --stat -- "$e"
```

`run.py`는 수정된 checkout과 다른 SHA를 거부한다. 마지막 인자로 `preprocess`, `models`, `training`, `matching` 중 하나를 지정해 부분 재현할 수 있다. 브라우저 경로는 설치 환경에 맞춘다. W&B 전송은 끈다. [기존 검사](../../tools/figures/runtime-check.py)를 격리 실행해 [결과](data/02-05-reused.json)와 CNN 출력을 대조했다. [기존 실험](https://github.com/zae-park/zae-park.github.io/blob/d8867f95169ccae5942a3a820a6d4d06c99b5ba0/source/_drafts/zae-engine-trainer-addons.md)의 SHA-256을 검사한 뒤 Python 코드 블록 2~5를 재사용했다.

로컬에서 4개 실험 모듈을 두 차례 실행해 data 파일 32개의 SHA-256이 모두 일치했다. 예상 실패는 JSON의 `ok=false` 및 예외 메시지로 보존했다. `*-warnings.json`에 라이브러리 경고를 분리했다. Figure core 24/24, preview 빌드와 정적 검사 통과. 실험은 로컬에서 실행했고 Pages CI 범위는 [워크플로](../../.github/workflows/pages.yml)를 따른다.

## 1. 연구 데이터를 위한 전처리 파이프라인

[실행](preprocess.py) · [파형](data/01-waveform.csv) · [창 경계](data/01-chunks.csv) · [사전과 배치](data/01-collate.json) · `utils/io.py`, `data/collate/{core,modules}.py`

- 공유 입력은 `example_ecg()`의 II 유도 250 Hz, 10초, 2,500점과 라벨이다. 원파일은 고정 커밋의 `utils/__sample/sample_data.*`이며 해시는 JSON에 있다. 출처는 upstream이 인용한 Kalyakulina 외 [LUDB, PhysioNet](https://doi.org/10.13026/qweb-sr17)이다.
- 첫 그림은 같은 샘플에서 분기하는 처리 경로를 비교할 수 있다. 1–40 Hz 대역통과 결과 [1,2500]을 그대로 SignalScaler에 주면 모두 0이다. 앞 축을 제거한 경로의 `raw_mV, filtered, scaled, label`을 같은 시간축에서 사용한다.
- Chunk(512)는 x만 [4,512]로 만들고 y는 [2500]이다. UnifiedChunker(512,64)는 448점씩 이동한다. 마지막 창은 원본 2240~2499와 끝값 반복 252점이다. 여섯 창의 x와 y를 원본 인덱스로 전수 대조했다. 패딩을 새 측정값으로 세지 않는다.
- 배치 2에서 x와 y는 [2,6,512], aux는 문자열 리스트다. 배치 1에서는 x [1,6,512], y [6,512]로 squeeze 차이가 난다. io_check 결과 순서는 기본 검사, 기본 재호출, check_all=True다. 키 삭제, 자료형 변경, dtype 변경은 실패한다. 실패 후 기본 재호출은 이미 확인한 단계로 취급해 통과한다. 길이와 라벨을 바꾸거나 키를 추가해도 통과한다. 누락된 aux는 accumulate에서 KeyError다.

## 2. 블록 기반 CNN 아키텍처 설계

[실행](models.py) · [모듈별 입출력과 파라미터](data/02-cnn.json) · `models/builds/cnn.py`, `nn_night/blocks/resblock.py`, `models/foundations/resnet.py`

[BasicBlock](data/02-basic.txt)과 [Bottleneck](data/02-bottleneck.txt)에 영 텐서 [2,3,224,224]를 넣었다. stem은 [2,64,56,56], stage 변 길이는 56, 28, 14, 7, pool은 1×1, FC는 [2,10]이다.

|블록과 반복 수|stage 채널|SE 전 → 후|기존 optimizer가 놓친 수|
|---|---|---|---|
|Basic [2,2,2,2]|64,128,256,512|11,186,378 → 11,362,618|176,240|
|Bottleneck [3,4,6,3]|256,512,1024,2048|23,555,018 → 28,601,898|5,046,880|

잔차 경로는 `body.1.0`과 `body.1.1`의 projection 유무 및 stride를 비교한다. Basic은 3×3 두 번, Bottleneck은 1×1, 3×3, 1×1과 4배 확장이다. [Basic 삽입 후](data/02-basic-se.txt)와 [Bottleneck 삽입 후](data/02-bottleneck-se.txt)에서 SE는 잔차 합산까지 마친 블록 뒤에 붙는다. 새 모듈까지 포함하도록 삽입 후 optimizer를 구성한다.

## 3. Encoder의 재사용과 모델 아키텍처 확장

[추적](data/03-ae.json) · [재구성 전](data/03-encoder-before.txt) → [후](data/03-encoder-after.txt) · [기본](data/03-plain.txt) / [skip](data/03-skip.txt) · `models/builds/autoencoder.py`, `nn_night/blocks/unet_block.py`

UNetBlock 4단, 폭 8, 입력 [2,1,32,32]이다. stem을 Identity로 바꾸고 첫 블록을 재구성한다. CNN의 FC도 실행되지만 decoder는 hook으로 모은 값을 쓴다. skip을 켜면 relu2의 input[0] 네 개가 추가된다. in-place ReLU라 출력과 같은 객체다. 이를 활성화 이전 값으로 해석하면 안 된다. 공간 크기와 채널은 32²×8, 16²×16, 8²×32, 4²×64, 공통 마지막 stage 출력은 2²×64다. decoder에서 같은 해상도의 채널을 이어 붙인다. 양쪽 출력은 [2,2,32,32]이며 33² skip에서는 결합이 실패한다.

[VAE](data/03-vae-forward.json)와 [CVAE](data/03-cvae-forward.json)에 입력, fc_z 직전 샘플, 복원 전체를 저장했다. mu와 logvar는 [2,5]다. CVAE는 조건 3개를 더해 fc_z 입력이 [2,8]이다. 두 복원은 [2,2,32,32]다. 재호출 차이와 조건 누락 및 차원 오류는 추적 파일에 있다.

## 4. 모듈의 계산 구조를 유지하는 차원 변환

[수치와 제한](data/04-dimension.json) · [SE 1D](data/04-se1.txt) / [2D](data/04-se2.txt) · [1D AE](data/04-ae-1d.txt) · `models/converter/dim_converter.py`, `nn_night/blocks/spatial_attention.py`

1~16을 [1,4,4]와 [1,4,2,2]로 놓고 각각 공간축을 평균하면 2.5, 6.5, 10.5, 14.5다. 두 모델에 동일 계수를 직접 넣었다. gate를 채널별로 방송한 곱과 실제 출력을 대조했다. skip AE의 2D→1D 변환 후 [2,1,256] → [2,2,256]도 실행됐다.

구조 변환이 학습 가중치를 보존한다는 보장은 없다. 상수 7로 둔 Conv 가중치는 재초기화됐고 (3,5)는 (3,)으로, bias=False는 True로 바뀌었다. BN의 affine=False는 유지됐다. 루트 Conv 단독은 ValueError, AvgPool2d는 미변환이다. 1d → 3d 요청은 Conv2d, 2d → 9d도 Conv3d를 반환했다. 요청 문자열이 통과해도 실제 모듈 차원을 확인해야 한다.

## 5. 학습 실험을 위한 Trainer의 추상화

[실행](training.py) · [기존 결과와 호출 순서](data/05-training.json) · `trainer/_trainer.py`의 run, run_epoch, run_batch, logging, check_better

분류 손실 0.693147, 복원의 fit 1과 agree 4를 재현했다. 반환 사전에서 loss만 역전파하고 logging에 사전 전체를 위치 인자로 전달한다. 기록할 때 텐서를 분리한다. 기존 승인 그림에는 단계별 책임을 남기고 아래 비교는 본문 표에 쓴다.

|두 번째 예측|loss|gradient|SGD 후 w|검증 loss|
|---|---|---|---|---|
|연결|2|4|0.6|0.36|
|detach|2|3|0.7|미측정|

별도 1 epoch 추적은 학습 2 batch와 선택적 검증 2 batch다. run → run_epoch → run_batch 순이며 한 batch는 한 모드만 실행한다. test_step에서 grad는 꺼져 있고 logging 시점에는 다시 켜졌다. 평가도 진행 횟수에 들어간다. 두 실행 모두 check_better는 한 번이다. 입력은 검증이 있으면 검증 평균 0.1296, 없으면 학습 평균 1.36이다. 이 설정에서 epoch scheduler 호출은 판정 뒤다.

## 6. 학습 실행 환경을 확장하는 Add-on 설계

[상속과 저장](data/05-training.json) · [정밀도 분기](data/06-precision.json) · [학습률](data/06-lr.csv) · `trainer/addons/`, `schedulers/{core,scheduler}.py`

- MRO는 WandBLogger → TrainerWithStateManager → Restore → Trainer다. 판정 True, False와 model.ckpt, optimizer.zae, scheduler.zae 생성을 확인했다. 같은 메서드를 재정의한 두 계층은 second → first 순으로 위임하고 공통 기록은 한 번이다. 원격 W&B 전송이나 재개 이후 동등성은 검증 범위 밖이다.
- CPU에서 PrecisionMixer 생성자는 ValueError다. 생성자 검사를 별도로 기록한 뒤 실제 override 메서드에 CPU Trainer를 전달했다. autocast와 synchronize는 요청을 기록하는 대역, FP16 경로의 scaler는 실제 CPU GradScaler(초기 8)다. `autocast.enter`의 enabled는 요청값이며 step의 autocast는 실제 상태다. gradient hook의 4 → 32는 스케일링 확인용이다. CUDA 연산, 속도, overflow는 미확인이다.
- FP16 학습은 zero_grad → autocast 안에서 train_step과 loss 조회 → scale/backward → scaler.step(optimizer.step) → update → 선택적 batch scheduler → synchronize → logging 순이다. 기본 Trainer에서 backward 뒤 확인된 clipping(0.5)이 override에는 없다. 평가에서는 no_grad 안에 autocast와 test_step이 들어가며 scaling과 갱신은 없다. bf16 단독도 dtype 요청이 float16이고 scaler가 없다. fp32는 autocast 비활성이다. auto는 CUDA capability major 8 이상이면 bf16과 fp16, 나머지 CUDA는 fp16, 이 CPU에서는 fp32로 결정됐다.
- SchedulerChain은 별도 스케줄러다. SGD 0.1, warm-up 4회(최소 0.01), cosine 8회(최소 0.001)다. 그래프의 x는 iteration, y는 해당 업데이트의 `used`다. `after`는 다음 값이다. 초기화 때 카운터가 진행돼 첫 값 0.055, 4번째 0.1225, 전환 직후 0.085502다. 10번째 후 0.001에 도달하고 다시 오른다. [경고](data/training-warnings.json)에는 초기 step 순서와 추적용 optimizer 래핑이 포함된다. LR 표는 래핑 없이 별도로 실행했다.

## 7. 시계열 이벤트의 구간 단위 평가

[입력 생성과 계산](matching.py) · [방향별 거리·점수·행렬](data/07-matching.json) · [14개 사례](data/07-metrics.csv) · `metrics/{bijective,iou}.py`, `operation/_operation.py`

길이 480, 배경 0, [시작, 끝, 클래스]는 0부터 양 끝을 포함한다. 빈 곳을 0으로 채워 원래 배열을 복원할 수 있다. `rle`에서 [10,12,2]와 [18,23,1]은 5점 간격에도 [10,23,1]로 병합되고 [30,30,2]는 길이 필터에서 제거된다. 이 설정에서는 서로 다른 클래스도 병합된다.

각 방향에서 시작점 거리가 가장 짧은 후보 한 개를 고른 다음 점수 > 0.5를 요구한다. `nearest_not_best`에서 시작점 16은 거리 6인 첫 후보(-0.0588)를 고르고 실패한다. 거리 7인 다른 후보의 점수는 0.9114다. 두 방향 모두 [예측 인덱스, 정답 인덱스, 예측 클래스, 정답 클래스] 순서로 정리해 교집합을 취한다.

이 버전의 giou(a,b)는 비대칭이다. C는 전체 외접 구간 끝과 시작의 차, I는 min(|a시작−b끝|, |a끝−b시작|)다. 점수는 I/(C+ε) − |(C−(a끝−a시작))/(C+ε)|다. 일반적인 대칭 GIoU 공식을 대입하지 않는다. `one_way`의 두 번째 쌍 [90,149]와 [112,149]는 정방향 0.6271, 역방향 0.2542다. 정방향 2개, 역방향 1개, 교집합 1개다.

|사례|점별 정확도|매칭 내 정확도|정답 포함률|검출 F1|
|---|---:|---:|---:|---:|
|정상|1|1|1|1|
|경계 이동|0.9792|1|1|1|
|분할|0.9854|1|0.5|0.4|
|병합|0.8333|정의 불가|0|0|
|누락|0.9167|1|0.5|0.6667|
|오검출 추가|0.9375|1|1|0.8|
|클래스 오류|0.9167|0.5|1|1|

CSV의 `upstream_acc`와 `upstream_f1`은 라이브러리의 bijective_acc와 bijective_f1이다. 교집합 수 M, 클래스까지 맞은 수 K, 전처리 후 예측 수 P, 정답 수 G로 별도 계산한 열은 matched_accuracy=K/M, coverage=M/G, detection_f1=2M/(P+G), class_aware_f1=2K/(P+G)이다. M=0이면 매칭 내 정확도는 공란이다. 클래스 오류의 class_aware_f1은 0.5다. split에서 매칭된 한 쌍만 보면 완벽해 보이는 이유를 전체 분모와 함께 제시한다.
