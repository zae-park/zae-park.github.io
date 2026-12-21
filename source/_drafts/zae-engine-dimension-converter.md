---
title: "zae-engine: 1D·2D·3D 신경망의 연산 모듈 재사용"
date: 2026-12-21 12:01:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 2
mathjax: true
summary: "시계열용 모듈을 이미지나 볼륨 모델에 재사용하기 위해 PyTorch의 차원별 연산 클래스를 교체하는 DimConverter의 설계를 설명한다."
---

신호를 대상으로 개발한 모델의 구성 요소를 이미지 연구에도 사용하고 싶을 때, 재사용의 단위를 어디에 두어야 할지 고민하게 된다. 예를 들어 채널 Attention은 입력이 ECG feature인지 이미지 feature인지에 관계없이 채널별 중요도를 계산한다. 그런데 PyTorch에서는 시간축을 평균하는 모듈과 공간축을 평균하는 모듈의 클래스가 다르다. 알고리즘을 바꾸지 않았는데도 구현을 다시 작성해야 하는 상황이다.

앞선 글에서 모델의 반복 구조와 Block을 분리한 이유는 실험마다 달라지는 부분만 바꾸기 위해서였다. 이번에는 그보다 작은 단위인 연산 모듈에 같은 관점을 적용한다.

## 차원마다 구현을 복제하지 않는 방법

SE를 예로 들어 보자. 다음은 1D와 2D 버전을 별도로 관리할 때 생기는 중복을 보여 주는 설명용 코드다.

```python
class SE1D(nn.Module):
    def __init__(self, c):
        super().__init__()
        self.pool = nn.AdaptiveAvgPool1d(1)
        self.reduce = nn.Conv1d(c, c // 8, 1)
        self.expand = nn.Conv1d(c // 8, c, 1)

    def forward(self, x):
        return x * self.expand(self.reduce(self.pool(x)).relu()).sigmoid()
```

2D 버전을 작성하려면 세 생성자의 차원만 바꾸면 된다. 하지만 별도의 클래스에 forward까지 복제하면 이후 활성화 함수나 reduction 규칙을 바꿀 때 두 구현을 함께 관리해야 한다. 3D까지 추가하면 수정 대상은 더 늘어난다. 중요한 문제는 코드의 줄 수보다 동일한 연구 아이디어가 여러 구현으로 분기된다는 점이다.

공통 부모 클래스에 forward를 두고 각 자식 클래스가 pooling과 convolution을 선택하도록 만드는 방법도 있다. SE 하나만 관리한다면 충분히 합리적이다. 그러나 residual block, attention, 사용자 정의 모듈마다 같은 추상화 규칙을 적용해야 한다면 기존 모듈을 수정하는 비용이 생긴다. 생성자에 차원별 연산을 주입하는 방식도 마찬가지로 모든 모듈이 해당 인터페이스를 받아들이도록 설계되어 있어야 한다.

DimConverter의 접근은 다르다. 이미 생성된 PyTorch 모듈을 대상으로 내부 구성 요소를 탐색하고, 차원에 의존하는 연산만 새 객체로 교체한다. 변환 책임을 개별 모듈 바깥으로 옮기는 것이다. 따라서 새로운 모듈을 작성할 때 변환기 전용 부모 클래스를 상속하거나 별도의 factory를 구현할 필요가 없다.

## 무엇을 유지하고 무엇을 변환할 것인가

차원 변환의 기준은 클래스 이름의 숫자가 아니다. 입력의 공간 차원이 달라져도 동일한 의미를 유지할 수 있는 설정과, 공간 차원에 따라 다시 결정해야 하는 설정을 구분해야 한다. 예를 들어 채널 수와 groups는 공간축의 개수와 독립적이지만 kernel과 stride는 공간축마다 정의된다. ReLU처럼 원소별로 적용되는 연산은 클래스 자체를 교체할 필요가 없다.

### 차원에 따라 달라지는 연산의 의미

1D convolution은 시간축의 이웃을, 2D convolution은 높이와 너비의 이웃을, 3D convolution은 깊이까지 포함한 이웃을 합산한다. PyTorch의 convolution은 엄밀히는 cross-correlation이다. 1D에서 입력 채널을 c, 출력 채널을 o, 위치를 t라 하면 다음과 같다.

$y_{o,t}=b_o+\sum_c\sum_{i=0}^{k-1}W_{o,c,i}x_{c,t+i}$

2D에서는 공간 인덱스가 하나 더 생긴다.

$y_{o,h,w}=b_o+\sum_c\sum_i\sum_j W_{o,c,i,j}x_{c,h+i,w+j}$

stride 1, padding 0, 단일 채널의 합성 입력에서 모든 kernel 값이 1이라면 길이 3의 구간 [1,2,3]은 6을 출력한다. 같은 크기의 2D kernel이 1부터 9까지의 3×3 영역을 만나면 45를 출력한다. 구조적으로 같은 종류의 연산이라도 합산 범위와 출력값이 달라진다. 이것이 클래스 교체와 학습된 연산의 동등성을 구별해야 하는 이유다.

![Numerical cross-correlation example](/diagrams/zae-engine/correlation.svg)

**Figure 1.** — 4×4 합성 입력에 모든 원소가 1인 3×3 kernel을 적용한 실제 CPU 출력. 왼쪽 위 출력은 54이며, kernel을 한 칸 이동하면 다음 출력이 계산된다.

이 예에서는 padding이 없으므로 kernel이 입력 내부에 완전히 들어가는 위치만 계산한다. 따라서 각 공간 축에서 4−3+1=2개의 출력이 생성된다. 차원 변환은 이러한 공간 연산의 축을 늘리거나 줄이는 것이며, 기존 학습 결과를 보존하는 연산은 아니다.

## 모듈 트리를 변환의 대상으로 선택한 이유

PyTorch 모델은 단순한 연산 목록이 아니다. Sequential 내부에 residual block이 들어가고, 그 안에 다시 convolution과 normalization이 등록되는 계층 구조다. 따라서 최상위 클래스만 바꾸는 것으로는 내부 연산을 변환할 수 없다. 반대로 모든 하위 모듈을 평탄화해 새 Sequential로 구성하면 원래 forward의 분기와 residual 연결을 잃을 수 있다.

원래 객체의 계층과 forward를 유지하면서 특정 경로의 객체만 바꾸는 방식이라면 이 문제를 피할 수 있다. 변환 전 모델도 함께 보존하면 동일한 구조를 서로 다른 입력 차원에서 실험하기 쉽다. 이러한 이유로 변환 대상은 개별 연산의 실행 그래프가 아니라 등록된 모듈 트리다.

### 기존 모듈을 복제하고 필요한 Layer만 교체하기

DimConverter는 모델의 named_modules를 순회하며 변환 후보의 경로를 수집한다. 실제 교체는 correction_map에 등록된 타입에 한정된다.[^1]

| 연산 | 1D | 2D | 3D |
|---|---|---|---|
| Convolution | Conv1d | Conv2d | Conv3d |
| Max pooling | MaxPool1d | MaxPool2d | MaxPool3d |
| Batch normalization | BatchNorm1d | BatchNorm2d | BatchNorm3d |

축소할 때는 매핑을 뒤집는다. 변환 방향은 pattern의 좌우 문자열 비교로 결정하며 한 번의 매핑을 적용한다. 따라서 1d -> 3d라는 문자열만으로 두 단계 변환이 보장되지 않는다.

```python
source = nn.Sequential(nn.Conv1d(4, 8, 3, padding=1), nn.ReLU())
target = DimConverter(source).convert("1d -> 2d")
```

이 예시에서 변환기의 입력은 모델 객체와 변환 방향이다. 출력은 원본과 독립된 모델 객체다. 변환 과정은 세 가지 문제를 해결해야 한다.

첫째, 어떤 객체를 교체할지 결정한다. named_modules에서 얻은 경로 0은 Sequential의 첫 번째 layer를 가리킨다. ReLU는 차원별 교체 대상이 아니므로 남겨 둔다. 둘째, Conv1d의 __constants__에서 입력 및 출력 채널, kernel, stride, padding 등의 생성 설정을 읽고 새 클래스의 생성자 annotation에 포함된 인자를 선별한다. 셋째, 공간 tuple을 새 차원에 맞게 조정하고 Conv2d를 생성하여 deepcopy한 모델의 경로 0에 등록한다.

이렇게 하면 변환 전후 모두 Sequential 안에서 convolution 다음에 ReLU가 실행된다. 원본은 [N,4,L]을 입력받고, 변환 모델은 [N,4,H,W]를 입력받는다. 예를 들어 [2,4,56,56] 입력에 kernel 3, padding 1, stride 1을 적용한 변환 모델의 출력은 [2,8,56,56]이다. 이 shape과 가중치 수는 고정된 소스 버전의 CPU 실행으로 확인했다.

![Dimension conversion example](/diagrams/zae-engine/dimension.svg)

**Figure 2.** — Conv1d에서 Conv2d로 변환할 때의 kernel 영역과 가중치 수 비교. 입력 및 출력 채널은 4와 8로 유지되며 bias를 제외한 가중치는 새로 초기화된다.

### 중첩된 모듈에서 바뀌는 위치

SE1d처럼 여러 연산을 가진 모듈에서는 변환할 대상이 하나가 아니다. `named_modules()`는 이름과 객체를 함께 반환하므로 pool, fc, fc2를 이름으로 찾을 수 있다. ReLU와 Sigmoid는 차원별 클래스가 필요하지 않아 그대로 남는다. 새 모듈을 삽입할 때는 점으로 구분된 이름을 따라 부모 모듈까지 이동하고 마지막 이름에 새 객체를 등록한다.

| 모듈 이름 | 변환 전 | 변환 후 |
|---|---|---|
| pool | AdaptiveAvgPool1d(1) | AdaptiveAvgPool2d(1) |
| fc | Conv1d(64,8,1) | Conv2d(64,8,1) |
| relu | ReLU | ReLU |
| fc2 | Conv1d(8,64,1) | Conv2d(8,64,1) |
| sigmoid | Sigmoid | Sigmoid |

이때 1D 입력 [2,64,128]은 pooling 후 [2,64,1], fc 후 [2,8,1], fc2 후 [2,64,1]이 된다. 2D 입력 [2,64,56,56]에서는 각각 [2,64,1,1], [2,8,1,1], [2,64,1,1]이다. 두 경우 모두 원래 입력에 채널별 가중치를 broadcasting하여 곱하는 forward 코드를 그대로 사용할 수 있다. 이처럼 차원별 클래스만 바꾸면 되는 연산과 공통으로 사용할 수 있는 연산을 분리하는 것이 중요하다.

## 생성 설정을 재사용하는 것과 학습 결과를 재사용하는 것

새 모듈을 만들려면 기존 객체에서 생성에 필요한 정보를 복원해야 한다. 단순히 state_dict를 복사하는 것으로는 kernel_size나 stride를 결정할 수 없다. 반대로 객체의 모든 속성을 생성자에 전달하면 내부 상태나 해당 클래스가 받지 않는 인자까지 섞인다. DimConverter는 생성 설정 후보를 읽고 대상 생성자가 받아들이는 인자를 선별하는 방식으로 이 경계를 정한다.

여기서 공간 tuple의 변환 규칙은 특히 중요하다. 1D의 kernel 3을 2D의 (3,3)으로 바꾸는 것은 모든 공간축에서 동일한 범위를 사용하겠다는 선택이다. 입력이 서로 다른 물리적 해상도를 갖는 의료 영상이라면 깊이축에 같은 kernel을 적용하는 것이 적절하지 않을 수도 있다. 그런 경우에는 연구자가 직접 대상 연산의 설정을 정해야 한다.

확장 시 tuple의 첫 값을 새 차원 수만큼 반복하고 축소 시 마지막 값을 제거한다. 예를 들어 (3, 5)를 3D로 확장하면 (3, 3, 3)이 된다. 비등방 kernel의 의미를 보존하는 규칙은 아니다.

입력 채널 4, 출력 채널 8, groups 1인 convolution의 weight shape은 1D에서 [8,4,3], 2D에서 [8,4,3,3]이다. bias를 제외한 파라미터 수도 96개에서 288개로 달라진다. 기존 가중치를 복제하거나 정규화하는 정책 없이는 두 연산을 동일하다고 할 수 없다.

DimConverter는 새 layer를 생성한다. 따라서 변환된 convolution은 새 가중치로 시작하고, 교체하지 않은 모듈은 복사된 상태를 유지한다. 연구자가 1D 신호용 모듈을 2D 이미지용 모델에 삽입해 새로 학습하려는 상황에 적합한 방식이다. 반면 forward에 특정 차원의 reshape나 reduction 축을 직접 지정했다면 해당 코드도 입력 차원에 맞춰 수정해야 한다.

[^1]: [DimConverter](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/converter/dim_converter.py)
