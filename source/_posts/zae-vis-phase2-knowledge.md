---
mathjax: true
title: "AI가 발견한 지식을 검토하고 지식 체계를 발전시키는 방법"
translation_key: zae-vis-phase2-knowledge
date: 2026-12-18 09:05:00
tags: [AI Agent, Memory, Knowledge, Architecture, zae-vis, Knowledge Management]
categories: AI Infrastructure
project: zae-vis
series: AI Agent Memory
series_order: 4
series_group: Phase 2
series_group_title: 지식 관리 고도화
summary: 지식의 생애주기, AI 추출과 평가, 사용자 정의 지식 체계의 안전한 확장.
---

Claude와 Cursor에게 모델 실험을 맡길 때마다 내가 직접 대화를 읽고, 기억할 내용을 고르고, 기존 지식과 비교해야 한다면 중앙 저장소를 만들더라도 관리 부담은 줄지 않는다. 그렇다고 AI에게 저장과 수정 권한을 모두 주면 잘못된 추측이 다음 작업의 전제가 될 수 있다.

Phase 2에서는 이 문제를 두 수준으로 나누었다. **개별 지식의 생애주기를 관리하는 것**과 **지식의 종류와 의미를 정의하는 체계 자체를 발전시키는 것**이다. LLM은 그 과정에서 후보를 발견하는 수단으로 활용한다.

## 원본에서 찾은 정보는 언제 새로운 지식이 될까

가상의 모델 실험을 생각해보자.

> Claude: 데이터셋 A에서 정확도는 90%다. 데이터 불균형이 원인일 수 있다.
>
> Cursor: 전처리 오류를 수정했다. 새 실험에서 92%를 얻었다.

두 정확도는 서로 다른 실행의 관찰값이다. 데이터 불균형은 가설이고 코드 수정은 작업 사건이다. 이를 하나의 요약으로 합쳐 '데이터 불균형을 해결해 정확도가 92%로 향상됐다'고 기억하면 존재하지 않았던 인과관계가 만들어진다.

Phase 1에서 원본과 지식을 분리하고 Revision을 보존한 이유가 여기에 있다. 이제 원본에서 발견한 후보를 기존 지식과 비교하고, 변경 제안으로 제출하며, 승인 이후에도 근거의 효력을 관리할 필요가 있다.

![원본에서 지식 후보를 발견하고 승인 이후에도 근거와 이력을 관리하는 생애주기](/diagrams/zae-vis-phase2/lifecycle-r4-v21.svg)

**[Figure 1] 지식의 생애주기** — 지식의 생애주기 개념도. 후보의 발견과 승인, 새로운 근거에 따른 정정, 현재 근거 효력의 재평가를 구분한다.

### 새로운 정보인가, 기존 지식의 수정인가

앞선 예시의 90%와 92%는 별개 실행이었다. 이번에는 기존에 승인한 모델 정확도 90%에 새로운 보고서가 도착한 상황을 생각해보자. 보고서가 같은 실행을 정정하는 내용인지, 새로운 실행을 기록한 것인지에 따라 판단이 달라진다. Phase 1에서 정한 [지식의 정체성과 식별 조건](https://zae-park.github.io/2026/12/02/zae-vis-phase1-knowledge/#지식의-정체성과-식별-조건)이 여기서 필요해진다.

| 새 기록 | 기존 90%와의 관계 |
| --- | --- |
| 동일 조건에서 90% | 동일 주장. 독립 출처라면 근거 추가 후보 |
| 동일 측정값이 92%라는 정정 | 상충 후보 |
| 데이터셋 B에서 85% | 다른 조건의 지식 |
| 조건 없이 정확도가 향상됐다는 주장 | 판단 보류 |

90%와 92%는 문장 의미가 비슷해도 같은 실행의 정정인지, 새로운 실행의 결과인지에 따라 다르게 관리해야 한다. 그래서 Phase 1에서 정의한 Scope, Subject, Predicate, Qualifiers를 기준으로 후보를 비교한다. 근거의 충분성과 기존 지식과의 충돌 여부도 별도로 판단한다.

**상충하는 값은 자동으로 덮어쓰지 않는다.** 예컨대 이전 결과의 계산 오류를 고친 92%라면 대상 지식을 그대로 가리켜 정정을 제안할 수 있지만, 다른 실행에서 측정한 결과라면 독립적인 식별 조건을 가져야 한다. 원문에 실행을 식별할 조건이 없다면 어느 쪽인지 확인하기 전까지 판단을 보류하는 편이 낫다. 그 상태에서 후보를 사용자에게 보여줄 수는 있어도 이전에 승인된 90%를 변경할 수는 없다.

### 근거가 사라지면 지식은 어떻게 되는가

92%라는 정정 보고서가 제출되었지만 승인 전에 철회되었다고 하자.

정정 제안이 접수되어도 정본은 90%다. 보고서가 철회된 뒤 승인 요청이 들어오면 현재 근거의 효력을 다시 확인하여 거절한다. 정본은 90%로 남고 검토 이력은 보존된다.

이미 92%를 승인한 뒤 보고서가 철회되었다면, 당시 승인한 Revision과 판단 이력은 보존한다. 대신 조회할 때 연결된 출처의 현재 효력을 다시 평가한다. 과거 승인 사실이 지금도 유효한 근거라는 뜻은 아니다.

**승인 직전에 원본과 현재 효력, 정본의 Revision을 다시 확인한다.** 예를 들어 검토 화면에서 R2를 근거로 작성된 제안을 열어 둔 채 다른 검토자가 R3를 승인하면, 원문이 그대로 있더라도 내가 확인한 대상의 현재 버전은 바뀌어 있다. 이전 R2와 비교한 화면은 더 이상 동일한 변경을 뜻하지 않는다. 새 버전을 기준으로 제안을 다시 비교해야 한다. 반대로 R2가 계속 현재 버전이더라도 보고서가 철회되었다면 그 근거를 사용해 정정할 수 없다. 두 검사 중 하나라도 만족하지 않으면 변경을 진행하지 않는 이유다.

근거 철회는 자료를 읽을 권한의 회수와 다르다. 전자는 권한이 있는 검토자의 반려를 허용하지만, 후자는 새로운 검토 결정 자체를 차단한다.[^2]

**검증은 변경의 허가가 아니다.** Phase 2에서는 후보를 비교하는 읽기 전용 서비스와 Proposal 및 Review를 분리했다. 새 지식의 등록, 기존 지식의 정정, 근거의 철회는 승인된 명령을 통해 처리하며 과거 판단은 지우지 않는다.

## AI에게 후보를 찾도록 맡기되 판단은 분리하기

### 규칙 기반 추출과 모델 기반 추출

처음부터 LLM을 저장소에 직접 연결하기보다는 추출 인터페이스(Extraction Port)를 먼저 만들었다. 명시적 사실 레코드를 규칙으로 읽는 경로와 모델을 이용해 후보를 찾는 경로가 같은 검증 시스템을 사용할 수 있도록 하기 위해서다.

![모델 미리보기와 독립 검증 경로의 구분](/diagrams/zae-vis-phase2/extraction-r4-v21.svg)

**[Figure 2] AI 추출과 독립 검증** — 명시적 사실 레코드를 대상으로 한 개념도. 모델 후보는 읽기 전용이며, 독립적인 규칙 기반 경로에서 동일 후보를 확인하고 사용자가 제출 및 승인해야 한다.

두 경로를 비교하는 이유는 모델이 출력 형식에 맞는 값을 생성하더라도 해당 값이 원본에서 직접 확인되지 않을 수 있기 때문이다. 예컨대 명시적 레코드에 `model=A`, `accuracy=0.90`이라는 값이 있다면 규칙 기반 읽기는 정해진 항목을 그대로 가져올 수 있고 모델도 이를 구조화할 수 있다. 반면 모델이 `accuracy=0.95`를 제안하면 인용이 존재하더라도 독립 읽기 결과와 다르다. 이 상태에서 원본의 자유로운 자연어 해석까지 지원하려면 별도의 검증 방법이 필요하다. 기존의 안전한 등록 기준을 느슨하게 하는 대신 지원하는 입력 범위를 먼저 제한한 셈이다.

모델을 교체해도 지식의 정체성과 변경 정책은 유지된다. 초기 LLM 어댑터는 사용자가 선택한 UTF-8 원본 한 건에서 `subject`, `predicate`, `value`, `quote`를 반환한다. 가설, 불명확한 조건, 실행 지시는 보류하며 도구나 DB 접근 권한을 주지 않는다. 실험의 모든 조건을 자유롭게 추론하는 기능은 아직 범위 밖이다.

### 원문을 인용해도 틀릴 수 있다

실험 보고서에 다음과 같이 적혀 있다고 하자.

> 데이터셋 A에서 모델의 정확도는 90%였다. 다음 실험에서는 전처리 방식을 변경하기로 했다.

AI가 두 번째 문장을 인용하며 전처리 변경으로 정확도가 95%로 향상된다고 제안했다면 어떨까?

인용문은 실제 원문에 있지만 95%라는 수치는 어디에도 없다. 따라서 인용 검사는 통과할 수 있어도 근거 판단은 통과할 수 없다.

![인용과 근거의 차이를 보여주는 원문 주석](/diagrams/zae-vis-phase2/citation-evidence-r3.svg)

**[Figure 3] 인용과 근거의 차이** — 두 후보 모두 원문에 있는 문장을 인용했지만 두 번째 주장의 수치는 원문에 없다. 가상의 예시이며 자동 의미 검증이 구현되었다는 뜻은 아니다.

Figure 3에서 AI가 만든 95%라는 주장은 아직 **지식 후보**(Candidate)일 뿐이다. 실제 원문에서 가져온 문장(Citation)이 존재하더라도 주장을 뒷받침하는 근거(Evidence)가 되는 것은 아니다. 이 차이 때문에 인용 확인과 독립 검증을 분리했다.[^1]

### 검증된 후보가 실제 지식이 되기까지

서버는 모델이 반환한 인용문을 실제 원본에서 찾아 바이트 범위와 해시를 계산한다. 인용 위치가 불명확하거나 출력 구조가 잘못되면 보류한다.

그러나 인용 확인만으로 자연어 주장의 진위를 판단할 수는 없다. 현재 구현에서는 명시적 사실 레코드를 독립적인 규칙 기반 경로로 다시 읽고, 동일한 후보가 확인된 경우에만 변경 제안(Proposal)을 제출할 수 있다. 사용자의 검토(Review)와 승인 전에는 정본을 바꾸지 않는다.

따라서 자유 문장에서 발견한 지식을 자동으로 승격하는 기능은 아직 범위 밖이다. 대신 사용자는 후보와 기존 지식, 근거 원문을 함께 확인한 뒤 실제 변경을 승인할 수 있다. 이때 같은 실행의 정확도 90%를 92%로 정정하는 일과 별개의 실행을 등록하는 일이 구분되어야 한다.

아래는 합성 자료를 불러온 실제 검토 화면이다. 원문에서 `sample`의 크기를 찾아 후보의 대상이 `sample`인지, 속성(`predicate`)이 `size`인지, 값이 `42`인지 차례로 대조해 보자. 숫자만 같고 대상이 다르다면 앞의 정확도 사례처럼 인용이 있어도 그대로 받아들일 수 없다.

<style>
.prose .article-figure .vis-p2-detail { display: none }
@media (max-width: 640px) {
  .prose .article-figure > a.vis-p2-full { display: none }
  .prose .article-figure .vis-p2-detail { display: block }
}
</style>

<figure class="article-figure vis-p2-review"><a class="vis-p2-full" href="../../../../diagrams/zae-vis-phase2/review1440.png" target="_blank" rel="noopener"><img src="../../../../diagrams/zae-vis-phase2/review1440.png" alt="Knowledge Review에서 합성 자료 sample의 size 값 42를 검토 요청하기 전의 전체 화면"></a><div class="vis-p2-detail"><div style="text-align:center;font-size:0.9em">근거 원문<a href="../../../../diagrams/zae-vis-phase2/review-source-crop.png" target="_blank" rel="noopener"><img src="../../../../diagrams/zae-vis-phase2/review-source-crop.png" alt="원문에서 sample의 size 값 42 확인" style="max-width:370px"></a></div><div style="text-align:center;font-size:0.9em">추출 후보<a href="../../../../diagrams/zae-vis-phase2/review-candidate-crop.png" target="_blank" rel="noopener"><img src="../../../../diagrams/zae-vis-phase2/review-candidate-crop.png" alt="같은 대상과 속성, 값이 들어간 검토 요청 전 후보" style="max-width:720px"></a></div></div><figcaption><strong>[Figure 4] Knowledge Review 화면</strong> — 실제 구현 화면에서 합성 레코드 <code>size: 42</code>의 검토를 요청하기 전의 모습이다. 앞에서 설명한 정확도 사례와는 별개의 예시다.</figcaption></figure>

[전체 화면 원본 열기](/diagrams/zae-vis-phase2/review1440.png)

## 지식 추출을 어떻게 평가할 것인가

잘못된 후보를 시스템에서 차단했다고 해서 모델이 잘 추출한 것은 아니다. 반대로 모든 입력에서 아무것도 반환하지 않는 모델은 오류를 내지 않지만 필요한 지식도 발견하지 못한다.

평가를 구체화하기 위해 가상의 원문 열 개 중 여섯 개가 정확한 사실 후보를 포함한다고 가정하자. 추출기가 다섯 개의 후보를 반환했고 그중 네 개가 정답과 일치한다면 정밀도(precision)는 ${4/5=0.8}$이다. 반환한 다섯 개 중 하나가 틀렸다. 반대로 정답 여섯 개 중 두 개를 놓쳤으므로 재현율(recall)은 ${4/6\approx0.667}$이다.

그런데 원문을 정확히 인용했는지, 기존 지식과의 관계를 올바르게 판정했는지, 승인 없이 기록을 변경하지 않았는지는 별도의 검증 항목이다. 높은 추출 정확도가 안전한 저장을 보장하지 않기 때문이다. 이 수치는 평가 지표의 차이를 설명하는 가상 계산이며 실제 Phase 2 측정값은 아니다.

<figure class="article-figure"><a href="../../../../diagrams/zae-vis-phase2/extraction-metrics-design-r2-v21.svg" target="_blank" rel="noopener"><img src="../../../../diagrams/zae-vis-phase2/extraction-metrics-design-r2-v21.svg" alt="열 개 원문에서 정답 후보와 추출 후보의 교집합 비교" style="max-width:600px"></a><figcaption><strong>[Figure 5] 추출 평가 예시</strong> — 정답 6개와 추출 5개 중 일치하는 4개를 기준으로 precision과 recall을 계산한다. 가상의 수치다.</figcaption></figure>

이처럼 후보 수만 세는 것이 아니라 주장과 원문이 함께 맞았는지, 보류가 필요한 입력은 제대로 보류했는지를 확인해야 한다. 이를 실제 모델에 적용하기에 앞서 평가 기준 자체가 오류를 구분하는지 확인했다.

그래서 회의록, 커밋, 에이전트 대화, 메모, 상충 기록, 무근거 입력, 문서 내 지시, 한영 혼합의 8개 범주에서 합성 사례 24건을 구성했다. 정답은 값뿐 아니라 허용되는 원문 인용 범위도 포함한다.

| 평가 기준 | 확인하는 문제 |
| --- | --- |
| Precision | 발견한 후보 중 올바른 주장과 인용의 비율 |
| Recall | 발견해야 할 정답 중 실제 발견한 비율 |
| 보류 정확도 | 판단을 보류해야 하는 사례를 올바르게 보류했는가 |
| 근거 없는 후보율 | 주장과 허용 인용이 대응하지 않는 출력의 비율 |

고정 응답 두 종류를 사용해 평가기 자체를 검증했다. 하나는 정답 후보 21건을 모두 반환했고, 다른 하나는 의도적으로 잘못된 후보와 누락을 포함해 TP 18, FP 1, FN 3으로 집계되었다. 이는 실제 모델 성능 비교가 아니라 평가기가 오류를 구분하는지 확인하는 실험이다.[^3]

**추출 모델의 품질과 저장 시스템의 안전성은 별도로 평가해야 한다.** 실제 외부 모델을 호출하는 실험, 비용과 지연 시간 측정은 후속 범위다.

## 개별 기록이 아니라 지식의 정의를 바꾸는 경우

### 기존 유형으로 표현할 수 없는 지식

지금까지는 이미 정해진 형식 안에서 어떤 사실을 기억할지 고민했다. 그런데 실험을 반복하다 보면 기록 형식 자체가 부족하다는 사실도 발견할 수 있다. 사실의 값을 정정하는 것과 앞으로 사용할 지식의 종류를 바꾸는 것은 어떻게 다를까?

가령 모델 실험을 반복하면서 처음에는 정확도만 메모하다가 나중에는 어떤 데이터셋을 사용했는지, 어떤 가설을 확인하려 했는지까지 관리하고 싶어졌다고 해보자. 이전에는 필요 없던 정보가 다음 실험을 설계하는 데 중요해진 것이다.

그렇다면 매번 개발자에게 새로운 테이블을 만들어달라고 요청해야 할까? 반대로 AI가 원하는 형식으로 마음대로 기록하게 하면 앞서 고민했던 필드와 단위의 불일치 문제가 다시 생긴다. Phase 0에서 공통 관리 구조와 확장 가능한 유형 정의를 나누었던 이유다. 이번에는 그 정의를 실제로 보존하고 안전하게 활성화하는 방법을 구현했다. 이 역할을 Evolution Center라고 부른다. 개별 지식의 값이 아니라 개념과 기록 규칙의 변경 이유, 영향 및 승인 상태를 다룬다. 이번 구현은 기존 기록을 변환하지 않는 신규 유형 추가에 한정한다. 기존 지식의 의미 재분류와 비호환 Schema 변환은 아직 별도 정책이 필요한 문제다.

### 지식의 의미와 기록 형식을 정의하는 방법

정확도만 기록하던 시스템에 Experiment 유형을 추가한다고 생각해보자. 먼저 무엇을 실험이라고 부를지 정의하고, 어떤 정보를 기록할지 정한 뒤, 실제로 사용할 수 있는 유형 목록에 등록해야 한다.

| Experiment를 추가할 때 필요한 결정 | 예시 |
| --- | --- |
| 의미 (Concept) | 하나의 모델 학습 및 평가 실행 |
| 기록 형식 (Schema) | 모델, 데이터셋, 학습률, 정확도와 단위 |
| 사용 가능한 정의 (Registry) | 승인되어 활성화된 Experiment 정의의 버전 |

예를 들어 다음은 새 유형의 기록 형식이다. 실제 내장 Schema가 아닌 설명용 예시다.

```yaml
Experiment:
  model: string
  dataset: string
  learning_rate: number
  accuracy: number  # 비율, 0~1
```

정확도를 숫자로 정의하는 것만으로는 0.92와 92의 차이를 해결할 수 없다. 단위와 평가 조건도 합의해야 한다. 기존 기록이 어느 정의를 사용했는지 추적할 수 있도록 Concept와 Schema의 ID 및 버전을 보존하고, 현재 사용 가능한 Registry 스냅샷을 별도로 관리한다.[^4]

### 새 유형을 추가하는 일과 기존 기록을 바꾸는 일

새로운 Experiment 유형을 만들었다면 이전에 작성한 실험 메모도 한꺼번에 정리하고 싶을 수 있다. 그런데 다음 기록을 생각해보자.

| 기존 메모 | 변환 시 확인할 문제 |
| --- | --- |
| 정확도 90% | 어떤 모델과 데이터셋인가? |
| accuracy 0.92 | 비율인지 다른 평가 지표인지? |
| 전처리 변경 후 개선 | 실제 결과인지 다음 실험 계획인지? |

누락된 정보를 AI가 추측해서 채우면 보기에는 깔끔하지만 이전에 존재하지 않았던 지식이 만들어진다. 기존 기록을 보존한 채 새 유형만 추가하는 일과 기존 기록의 의미를 바꾸는 일은 별도의 정책이 필요하다.

그래서 이번 단계에서는 신규 ADD만 실행하도록 범위를 제한했다. 이미 존재하는 타입이나 내장 정의를 바꾸지 않고, 실제 저장소에서 변환 대상이 없는지 확인한다. 사용자가 제출한 계획에 영향이 0건이라고 적혀 있다고 그대로 믿지 않는다. 의미 매핑이 보류되거나 변환 대상이 존재하면 실행할 수 없다.

### 정의 검토와 실행 승인

Experiment의 정의가 적절하다고 판단하는 것과 지금부터 모든 AI가 그 유형을 사용할 수 있게 하는 것은 다른 결정이다.

정의 검토에서는 의미와 기록 형식을 확인한다. 실행 승인에서는 현재 Registry와 실제 변환 영향을 확인한다. AI는 계획을 제안할 수 있지만 활성화는 사용자 전용 승인 권한이 필요하다.[^4]

Experiment 추가 계획을 Registry v4에서 승인했는데 실행 전에 v5로 바뀌었다면, 이전 승인을 그대로 사용할 수 없다. 승인 이후 필드 정의가 변경된 경우도 마찬가지다.

| 실행 직전 확인 | 문제가 있다면 |
| --- | --- |
| 승인한 정의와 계획 해시가 같은가 | 변경 계획을 다시 검토 |
| 현재 Registry가 승인 당시와 같은가 | 최신 기준으로 재승인 |
| 기존 기록의 변환 대상이 없는가 | 신규 ADD 실행 보류 |
| 현재 사용자 승인 권한이 유효한가 | 실행 차단 |

검사를 통과하면 활성 Registry와 실행 이력, Receipt, Audit, Outbox를 한 트랜잭션으로 반영한다. 실패하면 이전 상태를 유지하고, 성공한 동일 요청의 재시도에는 기존 Receipt를 반환한다. Phase 1에서 구현한 변경 관리 원칙을 지식 체계에도 적용한 것이다.[^5]

아래 화면은 이 과정에서 어디까지 진행한 것일까? 상태 표시에서 승인을 확인하고 계획에 적힌 Registry 버전을 보면 현재 1에서 2로 바꾸려는 단계다. 영향받는 기존 기록이 0건이라는 것은 옮길 데이터가 없다는 뜻이다. 새 정의를 적용하는 일은 여전히 남아 있다.

<figure class="article-figure vis-p2-evolution"><a class="vis-p2-full" href="../../../../diagrams/zae-vis-phase2/evolution1440.png" target="_blank" rel="noopener"><img src="../../../../diagrams/zae-vis-phase2/evolution1440.png" alt="Evolution Center에서 Synthetic 유형 추가를 승인하고 Registry 1에서 2로 적용하기 전의 전체 화면"></a><div class="vis-p2-detail"><div style="text-align:center;font-size:0.9em">승인 상태<a href="../../../../diagrams/zae-vis-phase2/evolution-status-crop.png" target="_blank" rel="noopener"><img src="../../../../diagrams/zae-vis-phase2/evolution-status-crop.png" alt="실행 승인 후 적용을 기다리는 상태" style="max-width:720px"></a></div><div style="text-align:center;font-size:0.9em">변경 계획<a href="../../../../diagrams/zae-vis-phase2/evolution-plan-crop.png" target="_blank" rel="noopener"><img src="../../../../diagrams/zae-vis-phase2/evolution-plan-crop.png" alt="Synthetic 유형 추가 계획, Registry 1에서 2로 변경, 영향 대상 0건" style="max-width:720px"></a></div></div><figcaption><strong>[Figure 6] Evolution Center 화면</strong> — 실제 구현 화면에서 합성 유형 <code>Synthetic</code>을 추가하는 계획(Registry 1 → 2, 영향 대상 0건)이 실행 승인된 뒤 적용을 기다리는 상태다. 앞의 <code>Experiment</code>는 설명을 위한 별개의 예시다.</figcaption></figure>

[전체 화면 원본 열기](/diagrams/zae-vis-phase2/evolution1440.png)

Knowledge Review와 Evolution Center를 구분한 것은 바꾸려는 대상이 다르기 때문이다. 앞의 검토 화면에서 정확도를 정정해도 Experiment의 의미와 기록 형식 자체는 달라지지 않는다. 반대로 새 유형을 활성화했다고 기존 정확도 기록이 전부 변환되는 것도 아니다. 두 경우 모두 사용자가 승인한 대상과 실제 적용될 변경을 일치시켜야 한다.

실제 구현에서는 원본을 읽고 후보를 추출하여 별도의 검토와 승인으로 연결하고, 신규 유형 정의도 안전하게 적용할 수 있게 되었다. 다만 실제 외부 모델의 추출 성능이나 운영 인증은 아직 검증하지 않았다. 이제 모델을 이용해 분석하는 도구가 바뀌어도 이 과정이 유지되려면 각 에이전트가 이 저장소에 어떻게 접근하고, 어떤 권한으로 후보를 제안할 수 있는지를 정해야 한다. 다음 글에서는 서로 다른 도구를 연결하되 같은 저장 계약과 권한 규칙을 적용하는 인터페이스를 살펴본다.

[^1]: [추출 평가 설계](https://github.com/zae-park/zae-vis/blob/1a6c8e28fd6bf32081135b13598612890a2c2338/docs/v2/adr/0018-llm-extraction-evaluation.md), [지식 생애주기](https://github.com/zae-park/zae-vis/blob/1a6c8e28fd6bf32081135b13598612890a2c2338/docs/v2/adr/0014-knowledge-lifecycle.md).
[^2]: [권한 보완 독립 검수](https://github.com/zae-park/zae-vis/blob/1a6c8e28fd6bf32081135b13598612890a2c2338/docs/handoff/reviews/P2-09-dad58fe.md).
[^3]: [합성 평가 기록](https://github.com/zae-park/zae-vis/blob/1a6c8e28fd6bf32081135b13598612890a2c2338/backend/tests/fixtures/llm/README.md), [Phase 2 종료 검증](https://github.com/zae-park/zae-vis/blob/1a6c8e28fd6bf32081135b13598612890a2c2338/docs/v2/phase2-exit.md).

[^4]: [불변 개념 정의](https://github.com/zae-park/zae-vis/blob/1a6c8e28fd6bf32081135b13598612890a2c2338/docs/v2/adr/0015-durable-concept-evolution.md), [신규 ADD 활성화](https://github.com/zae-park/zae-vis/blob/1a6c8e28fd6bf32081135b13598612890a2c2338/docs/v2/adr/0016-atomic-additive-concept-activation.md).
[^5]: [Phase 2 종료 검증](https://github.com/zae-park/zae-vis/blob/1a6c8e28fd6bf32081135b13598612890a2c2338/docs/v2/phase2-exit.md).
