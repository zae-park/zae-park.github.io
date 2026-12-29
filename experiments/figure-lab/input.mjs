export const size = [480, 360];
export const stages = [
  [64, 56, 56],
  [128, 28, 28],
  [256, 14, 14],
  [512, 7, 7],
];
export const blocks = [
  [
    [3, 64],
    [3, 64],
  ],
  [
    [1, 64],
    [3, 64],
    [1, 256],
  ],
];
export const pool = [2, 4, 6, 8],
  gate = [0.5, 0.25, 0.75, 0.5];
export const x = Array.from({ length: 4 }, (_, i) =>
  Array.from({ length: 4 }, (_, j) => 4 * i + j + 1),
);
export const kernel = [
  [1, 1, 1],
  [1, 1, 1],
  [1, 1, 1],
];
export const classes = ["Run", "Log", "Save", "Base"];
export const paths = ["pool", "fc", "fc2", "relu"];
export const runs = [
  [70, 72, 72, 74, 77],
  [71, 74, 75, 76, 79],
];
export const mean = (v) => v.reduce((a, b) => a + b) / v.length;
export const brief = [
  [
    "ResNet-18",
    "224² RGB 입력 → stem → 네 stage(각 BasicBlock 두 번) → GAP → 1000 클래스. 각 stage의 C×H×W에서 해상도와 채널은 어떻게 변하는가?",
  ],
  [
    "Residual block",
    "56² 반복 블록. BasicBlock과 Bottleneck의 커널과 출력 채널, 항등 경로, 더하는 위치를 비교하라. 입력은 각각 64와 256채널.",
  ],
  [
    "SE attention",
    "4×2×2 입력과 출력. 공간 평균, 주어진 채널 게이트, 곱한 뒤의 채널 평균을 연결하라. 모든 위치에 같은 채널 계수가 적용됨을 보여라.",
  ],
  [
    "Convolution",
    "4×4 입력에 3×3 전부 1인 커널, stride 1, padding 0. 첫 출력의 수용 영역과 전체 출력을 보여라.",
  ],
  [
    "Multiple inheritance",
    "Python Run(Log, Save), Log(Base), Save(Base). 직접 부모 관계와 Run → Log → Save → Base 탐색 순서를 구분하라. object 생략.",
  ],
  [
    "Module conversion",
    "SE1d의 pool(AdaptiveAvgPool), fc와 fc2(Conv)를 1D에서 2D로 교체한다. relu와 forward를 유지한다. 경로별로 대조하라.",
  ],
  [
    "Trainer contract",
    "분류 forward 1회, 복원 2회. task가 loss를 반환하고 공통 루프가 backward, optimizer step, log를 한 번씩 순서대로 수행한다. 경계를 표시하라.",
  ],
  [
    "Experiment distribution",
    "합성 정확도(%), 모델 X와 Y의 각 5회 분포, 중복 관측, 평균과 차이(pp)를 보여라. 독립 표본이며 유의성 주장은 하지 않는다.",
  ],
];
export const rules =
  "480×360 SVG, 흰 바탕, 영문 표기, 최소 18 단위 텍스트 목표. 같은 데이터와 질문으로 독립 제작. 구조·텐서·행렬·분포는 해당 시각 형태를 사용한다. 상자 나열로 대체하지 않는다. 수치와 관계를 확인하고 모바일에서도 읽히게 한다.";
export const methods = {
  A: "기존 create-figures 스킬 및 tools/figures의 공용 엔진을 사용한다. 각 질문에 적합한 시각 표현과 배치는 자율 선택한다.",
  B: "A와 같은 스킬과 공용 엔진을 사용한다. 다음 명시적 배치 지시를 적용한다.",
  C: "공용 엔진을 가져오지 않고 직접 SVG로 자유롭게 설계한다. 공통 입력 외 다른 군의 설계와 결과를 사용하지 않는다.",
};
