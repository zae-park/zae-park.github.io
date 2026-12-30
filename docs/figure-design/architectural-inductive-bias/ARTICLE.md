# Architectural Inductive Bias: 대칭성과 관계를 모델의 구조로 만드는 방법
심화 1/2, 원고 설계 R1. 개론의 선형/다항 일반화 이야기를 이어 받은 독립적인 글. 논문 모델 나열 대신 하나의 예시에서 다음 모델이 필요한 이유를 도출한다. 권장 본문 9절(절마다 예시, 문제, 판단, 연산, 반례, 연결 문단을 충분히 작성). 분량 자체보다 전개 완결성 우선. 코드/수식 이외에도 독립적으로 읽히는 한국어 산문. 가운데점 금지.

## 1. 왜 만점을 받은 모델의 구조까지 생각할까?
개론에서 훈련 관측점에 같은 오차를 보인 함수가 보이지 않은 영역에서는 달라지는 상황을 짧게 복습한다. 이번에는 같은 ECG 신호에서 심박 검출을 수행한다고 가정한다. 심박이 나타나는 위치가 달라져도 파형의 일부가 비슷할 수 있다. 반대로 어느 시점에 나타났는지가 정답인 segmentation에서는 위치를 버리면 안 된다. 모든 모델을 동일하게 사용하기보다 어떤 데이터 구조를 이미 알고 있는지 모델에 알려주는 방법을 알아보자. Restriction Bias는 가능한 가설 제한, Preference Bias는 해의 선호라는 구분으로 소개(상호작용 가능).
연결: 그 가정은 무엇으로, 어느 단계에서 들어갈까?

## 2. Inductive Bias는 어디에서 발생할까? [Figure 1]
같은 ECG 검출 문제에 local/shared weight, L2 penalty, optimizer/초기값에 따른 동일 loss의 갱신 경로, 사전학습 초기값이라는 사례를 적용한다. architecture/objective/implicit optimization/learned bias는 이 글의 교육적 발생 지점 분류이며 배타적 또는 완전한 표준 분류는 아니다. 데이터 선택과 augmentation도 영향. Restriction/Preference와 교차하는 축으로 설명. L2는 선호를 유도하지만 구조와 정규화의 대응은 항상 일대일이 아니다. optimization 경로는 도식이고 실험이 아니다.
연결: 이번 글은 특히 구조 자체가 허용하는 함수들의 성질을 살펴본다. 나머지는 2/2의 주제.

## 3. 구조적 가정의 종류부터 구분하자
Locality: ECG의 인접 sample, 이미지의 인접 pixel, 국소 receptive field. Symmetry: 위치/회전/나열 순서 같은 변환과 출력 관계. Relational: 사람, 분자, 연결된 장치 등 edge에 따른 정보 교환. Sequential: ECG 시계열의 이전 상태와 현재 입력 h_t=A h_(t−1)+B x_t(선형 SSM 입문 예). Compositional: 3-tap stride1 두 층은 유효 위치 기준 receptive field 5, 단순 패턴 조합. CNN, RNN/SSM, GNN 등 하나의 모델에 여러 가정 공존. Weight sharing은 locality와 다른 메커니즘. 모델 이름만 늘어놓지 말고 각 가정이 틀리는 예도 제시.
연결: 가장 쉬운 1D convolution을 분해해 보자.

## 4. Locality와 Weight Sharing은 같은 말이 아니다 [Figure 2]
5 input→3 output의 dense MLP 한 층 y_j=Σ_i W_ji x_i, 15개 weight. local y_j=Σ_{k=0}^2 W_jk x_(j+k), 9개. convolution y_j=Σ_{k=0}^2 w_k x_(j+k), 3개. single channel, bias 생략, stride1 valid. x=[1,2,3,4,5], kernel=[1,-1,0]이면 세 window [1,2,3]/[2,3,4]/[3,4,5]의 내적은 모두 −1. MLP, local이 같은 값을 낼 수는 있으나 강제되지 않는다. 위치별로 다른 규칙이 필요한 때는 공유가 불리할 수 있다. 유효 영역과 padding/stride 주의.
연결: 위치가 변해도 공유 연산으로 대응할 수 있다면, 출력은 변하지 않아야 할까 아니면 함께 움직여야 할까?

## 5. Invariance와 Equivariance는 task로 결정된다 [Figure 3]
이동한 ECG로 heartbeat class는 동일, segmentation mask는 함께 이동한다. 이미지 7×7 합성 L 예시로 이동에 이어 90도 clockwise 회전: class=L(방향 무관하다고 정의), mask는 픽셀 회전/이동, 방향 class는 0→90. T_g는 입력 변환, ρ(g)는 출력 변환. F(T_g x)=ρ(g)F(x); invariant는 출력 action이 identity인 특수 경우. 방향이 정답이면 invariant head는 정보 소실.
연결: 일반 CNN에서 평행이동에 적용한 공유의 원리를 회전에도 적용할 수 있을까?

## 6. CNN에서 Group Equivariant CNN으로 [Figure 4]
일반 CNN과 rotation augmentation의 차이: 증강은 예제로 노출, 구조 보장이 아님. 한 비대칭 kernel [[2,0,0],[1,0,0],[1,1,0]]의 C4 회전 복사본을 이용. 5×5 입력의 4 orientation 3×3 응답 map을 계산한다. data.json의 모든 수치를 사용, 회전 k→k+1 modulo 4 및 공간 격자 회전을 확인. 이는 첫 lifting 연산의 toy 예이며 전체 G-CNN 학습 결과 아님. p4=Z²⋊C4; lifting (f⋆ψ)(g)=Σ_y f(y)ψ(g⁻¹y), group layer (F⋆Ψ)(g)=Σ_h F(h)Ψ(g⁻¹h), L_uF(g)=F(u⁻¹g); h=u h' 치환으로 equivariance 유도. 채널 합 생략, 변환과 inverse 정의. 반사, 임의 각도, 스케일은 C4에 포함되지 않는다. finite boundary/stride/interpolation에 따라 보장 조건이 달라짐. group pooling의 invariant readout은 task가 요구할 때만.
연결: 이미지 격자에서 대칭의 대상이 위치와 방향이었다면, 원소의 나열 순서가 무의미할 때에는?

## 7. 순서 자체가 중요하지 않다면 Deep Sets [Figure 5]
고정 벡터 concat MLP는 나열 순서의 영향을 받을 수 있다. F(X)=ρ(Σ_i φ(x_i)), φ=(x,x²,1), ρ=identity의 계산으로 [1,2,4]/[4,1,2] 모두 (7,21,3). sum의 교환법칙을 바로 연결. mean은 [1,1]/[1,1,1]을 구별하지 못하지만 count가 항상 필요하지는 않다. multiset 예시와 원 논문의 도메인 조건을 구분하고 모든 연속/가변 크기 함수의 무제한 표현 보장 금지. 순열 불변성만으로 unseen size 정확도 보장도 아님.
연결: 동일한 원소라도 원소 간 연결이 다르면 집합으로 충분할까?

## 8. 관계를 명시하는 GNN, 관계를 계산하는 Attention [Figure 6, 7]
세 node의 feature가 모두 1이면 집합 합은 3. path와 triangle에서 neighbor sum은 (1,2,1)과 (2,2,2). graph message passing m_i=Σ_(j∈N(i)) φ(h_i,h_j,e_ij), h'_i=ψ(h_i,m_i), edge/feature를 같이 relabel하면 node-wise 출력도 대응; graph-level invariant는 readout 필요. relabel 후 a,b,c 순서는 (1,1,2). 이어 position-free self-attention은 모든 token 쌍에 학습된 관계를 계산. toy token a,b,c를 one-hot 3벡터로 두고 W_Q=W_K=(1,2,0)ᵀ, W_V=(2,4,8)ᵀ, d_k=1. Q,K,V를 명시하고 S=QKᵀ/√d_k, A=row-softmax(S), O=AV. 순서 c,a,b에서 S'=PSPᵀ, A'=PAPᵀ, V'=PV, O'=PO. 실제 예 a,b,c output≈(3.87,3.83,4.67). 그림은 두 자리 반올림, 계산은 원래 값. GNN과 attention이 동일 모델이라는 뜻은 아니다. 절대 positional embedding이나 고정 causal mask는 원래의 임의 token 순열 등변성을 일반적으로 깨며, 함께 변환하는 조건은 구분한다. 언어에서 순서는 왜 의미 있는가? 앞 문맥과 뒤 문맥을 무조건 섞으면 의미가 바뀌기 때문이다.
연결: 모델의 bias가 task와 맞는지는 어떻게 확인하는가?

## 9. 가정에 맞는 모델을 어떻게 검증할까? [Figure 8]
회전이 class에 무관한 결합 task로 toy pattern dataset을 정의. CNN / rotation-aug CNN / C4/p4 G-CNN, 같은 데이터 split/seed/학습 예산, 모델 크기 및 compute 조건 별도 보고. 증강은 train 원본에서만 생성, test 원본은 독립 분리. train/ID와 위치 OOD, 회전 OOD를 별도로 설계; 90도 OOD를 rotation-aug가 학습 중 본 경우 '미노출 변환'이 아니라 held-out base instance의 transformed test임을 명시, augmentation의 support 구분. 위치/회전 각도 조합 holdout 명시. Set permutation(같은 원소), unseen size(새 cardinality), Graph relabeling(같은 topology), unseen size(새 graph 분포) 별도. equivariance error=||F(T_g x)-ρ(g)F(x)||/(||F(x)||+ε), invariant는 ρ=I; 출력 좌표/경계/마스크 일치. Accuracy/Macro F1 등 task metric 별도. 학습 및 성능 미측정, 계획만.
결말: inductive bias는 강한 제약을 무조건 많이 넣는 방법이 아니다. 어떤 변화에도 같아야 하는지, 함께 바뀌어야 하는지, 위치/순서/관계 중 무엇이 의미인지 먼저 질문하면 구조 선택의 근거를 만들 수 있다. 다만 적절한 구조를 선택한 뒤에도 동일한 architecture와 데이터에서 어떤 해를 택할지의 문제가 남는다. 심화 2/2에서 objective, implicit optimization 및 learned bias로 자연스럽게 이어간다.

## 문헌과 근거
- Cohen & Welling, Group Equivariant Convolutional Networks (2016), https://proceedings.mlr.press/v48/cohenc16.html
- Zaheer et al., Deep Sets (2017), https://papers.neurips.cc/paper/2017/hash/f22e4747da1aa27e363d86d40ff442fe-Abstract.html
- Battaglia et al., Relational inductive biases, deep learning, and graph networks (2018), https://arxiv.org/abs/1806.01261
- Vaswani et al., Attention Is All You Need (2017), https://proceedings.neurips.cc/paper/2017/hash/3f5ee243547dee91fbd053c1c4a845aa-Abstract.html
- Bronstein et al., Geometric Deep Learning (2021), https://arxiv.org/abs/2104.13478
- #19 Submission v4의 나머지 원문 출처와 세부 제약을 유지. 위 공개 문헌의 abstract/landing page 확인과 교육적 toy 수치 계산에 한정된 설계; 본문 작성자는 주장별 원문 해당 절과 정리 조건을 확인. Figure는 논문 그림 복제가 아닌 직접 생성 합성 예.
