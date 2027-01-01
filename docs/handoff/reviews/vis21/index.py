"""Run from repository root after check.mjs, static.mjs and dark.mjs."""
from pathlib import Path
from PIL import Image
from hashlib import sha256
import json, re
root=Path(__file__).parent
ref=Path('docs/figure-design/zae-vis/series-followup-r1')
def load(name):return json.loads((root/(name+'.json')).read_text())
after=load('after')
before=load('before')
assert len(after)==370 and len(before)==72 and len(load('static'))==70
routes=list(dict.fromkeys(r[1] for r in load('static')))
titles=['0 Evolution','0 Memory','1','2','3','4','5']
notes=[
['실험 결과와 설계 결정의 순환, 선택 사항 표시의 구두점만 변경','공통 관리 규칙과 유형별 항목의 구분 유지, 구두점 정리','R1, K-014의 ID와 원본 보존, 새 조회의 null','두 의미와 보류 한 건, 도형 유지 후 설명 정정','R1, 3건 승인 후 D 추가 시 재검토'],
['도구 전환의 출발점인 왕복 경로 유지','R1, 하나의 기록 묶음과 여섯 질문','분해한 네 항목 중 후보에만 관리 정보 연결, 하단 문구 축약 및 14→16 단위','오래된 수정 거절과 재조회 대비 유지, 구두점 정리','검색과 필수 전달분 구분, 구두점 정리','늦은 요청과 현재 권한 비교 유지','R1, 조회와 제안 및 인계에 별도 검사, 자동 실행 묘사 없음'],
['같은 실험의 세 문제 유지','관찰과 추정의 출발점 유지, 구두점 정리','시간축의 A/B/C와 12월 2일 B 유지','인계 후 이전 토큰 거절 경로 유지','재시도에 같은 Receipt, 종전 6번','트랜잭션의 네 항목, 종전 7번'],
['승인 및 철회 경로 유지, 구두점 정리','후보 추출과 독립 검증 구분, 구두점 정리','근거 없는 95%와 인용문 강조 유지','원문과 검토 전 후보에서 sample, size, 42 대응','6개와 5개의 교집합 4개 유지, PC 폭 상한 600px','승인과 적용 구분, Registry 1→2 및 영향 0건'],
['같은 정본의 이력과 현재 값 유지','응답 유실과 한 번의 접수 유지'],
['과거 성공과 현재 상태 유지','필수와 선택 맥락 구분 유지','남은 292 B, 400 제외와 200 포함 유지','계획 변경 후 재확인 유지','참조와 현재 조회 결과 구분 유지'],
['가격표 가상 사례, 남은 두 유형 구분','r4/f1에서 수락 후 r5/f2, 점선은 가정','Receipt 조회 후 세 경로 구분','R1, 일반 2건 보존과 경계 3건 추가 후 별도 재현']]
cache={}
def asset(name):
 if name not in cache:
  path,=Path('source/diagrams').glob('zae-vis-phase*/'+name)
  cache[name]=path
 return cache[name]
def compare(paths,out):
 ims=[Image.open(f).convert('RGB') for f in paths]
 sheet=Image.new('RGB',(sum(im.width for im in ims)+10*(len(ims)-1),max(im.height for im in ims)),'#e3e6ed')
 x=0
 for im in ims:sheet.paste(im,(x,0));x+=im.width+10
 sheet.save(out)
out=['# 36개 기존 Figure 대응표','', '판정은 로컬 자체 검수 기준이다. 숫자는 본문 폭 720, 350, 320, 310, 280px 순서의 SVG 최소 CSS px 추정치다. 테두리를 뺀 실제 이미지 폭과 뷰박스, 브라우저 계산 폰트를 사용했다. 11.5 미만은 확대 판독 권장 경고다. 래스터는 —로 표시한다. 모바일의 작은 주석과 실제 UI 세부값은 확대해서 읽어야 한다. 캡션은 320px 본문, 다크는 280px 본문, 확대는 320px에서 핀치와 이동 직후의 일부 영역이다.','']
for i,items in enumerate(notes):
 out+=['## [Phase '+titles[i]+'](https://zae-park.github.io/dev'+routes[i]+')','',f'[수정 전 본문](before/{i}-320-light.jpg) / [수정 후 본문](after/{i}-320-light.jpg) / [PC 원고](after/{i}-pc.jpg)','', '|기존→현재|판정과 근거|최소 글자|원본 및 캡처|','|---|---|---|---|']
 for j,note in enumerate(items,1):
  old=j+(i==2 and j>=5)
  if i==2 and j==5:out+=['|5→표|PASS, 2/7과 1/8 거절, 2/8은 두 조건만 충족|본문 표|[전](before/2-720-light-5.png) [PC](guard-1280.png) [모바일](guard-320.png)|']
  if i==6 and j<4:note+=', 구두점 정리와 PC 폭 상한 600px'
  index=j+(i==3 and j>=5)
  row=[next(r for r in after if r[:4]==[i,w,'light',index]) for w in [720,350,320,310,280]]
  name=row[0][4]
  mobile=row[1][4]
  links=f'[전](before/{i}-720-light-{old}.png) [캡션](after/{i}-caption-{j}.png) [다크](after/{i}-dark-320-{j}.jpg) [PC 다크](after/{i}-dark-1280-{j}.jpg)'
  for k in range(index,index+1+int(i==3 and j in (4,6))):
   links+=f' [PC](after/{i}-720-light-{k}.png) [350](after/{i}-350-light-{k}.png) [320](after/{i}-320-light-{k}.png) [확대](after/{i}-320-dark-zoom-{k}.jpg)'
  if mobile!=name:
   for w in [720,350,320]:
    label=name.replace('-r1.svg','')+('' if w==720 else '-mobile')
    file=f'{label}-{w}.png'
    assert asset(name if w==720 else mobile).read_bytes()==(ref/(label+'.svg')).read_bytes()
    compare([ref/file,root/f'after/{i}-{w}-light-{index}.png'],root/file)
    links+=f' [R1 비교 {w}]({file})'
  out+=['|'+str(old)+'→'+str(j)+'|PASS, '+note+'|'+' / '.join(str(r[6] or '—') for r in row)+'|'+links+'|']
 out+=['']
for r in before+after:
 path=asset(r[4])
 if '-crop.png' in path.name:assert path.read_bytes()==(ref/path.name).read_bytes()
 if r in after and path.suffix=='.svg':assert '·' not in path.read_text()
(root/'assets.sha256').write_text(''.join(f'{sha256(p.read_bytes()).hexdigest()}  {p}\n' for p in sorted(cache.values())))
(root/'figures.md').write_text('\n'.join(out))
