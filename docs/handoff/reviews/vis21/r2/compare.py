"""Create R1 / approved / inline comparisons using unscaled Chromium captures."""
import json, sys
from pathlib import Path
from PIL import Image
r=Path(__file__).parent
run=Path(sys.argv[1])
old=r.parent/'after'
new=run/'after'
def stack(images,vertical=False):
    sizes=[im.size for im in images]
    w,h=map(list,zip(*sizes))
    canvas=Image.new('RGB',(max(w) if vertical else sum(w)+8*(len(w)-1),sum(h)+8*(len(h)-1) if vertical else max(h)),'#e6eaf0')
    offset=0
    for im in images:
        canvas.paste(im,((canvas.width-im.width)//2,offset) if vertical else (offset,0))
        offset+=(im.height if vertical else im.width)+8
    return canvas
def pic(folder,i,w,j):
    return Image.open(folder/f'{i}-{w}-light-{j}.png').convert('RGB')
for i,j,key in [(1,2,'memory-f2'),(1,3,'memory-f3'),(1,7,'memory-f7'),(0,3,'evolution-f3'),(0,5,'evolution-f5'),(6,4,'phase5-f4')]:
    for w in (720,350,320):
        name=key+'-r2'+('-mobile' if w!=720 else '')+'.svg'
        ref=Image.open(run/f'{name}-{w}.png').convert('RGB')
        actual=pic(new,i,w,j)
        assert ref.width==actual.width==w
        stack([pic(old,i,w,j),ref,actual]).save(r/f'{key}-{w}.png')
for j,k in [(4,4),(6,7)]:
    prior=stack([pic(old,3,720,k),pic(old,3,720,k+1)],True)
    mobile=stack([pic(new,3,320,k),pic(new,3,320,k+1)],True)
    stack([prior,pic(new,3,720,j),mobile]).save(r/f'phase2-f{j}.png')
rows=json.loads((run/'after.json').read_text())
assert len(rows)==366
baseline=json.loads((r.parent/'after.json').read_text())
notes=['Evolution','Memory','Phase 1','Phase 2','Phase 3','Phase 4','Phase 5']
table=['# 36개 기존 그림의 R2 대응표','', '본문 열 폭 720 / 350 / 320 / 310 / 280px 순 최소 CSS px. —는 래스터. 11.5px 미만은 확대 검토 대상이다. 비교 링크는 R1, 승인 R2, 이번 본문 순이다. Phase 2는 R1 PC 발췌, 복원한 PC 전체 화면, 모바일 발췌 순이다.','']
for i,total in enumerate([5,7,6,6,2,5,4]):
    table+=['## '+notes[i],'','|기존→현재|변경과 비교|글자 크기|본문과 확대|','|---|---|---|---|']
    for j in range(1,total+1):
        if i==2 and j==5:table+=['|5→표|Revision, Fence 검사 표 유지|본문|[280px](guard-320.png)|']
        k=j+int(i==3 and j>4)
        selected=[next(row for row in rows if row[:4]==[i,w,'light',j if w==720 else k]) for w in (720,350,320,310,280)]
        name=selected[0][4]
        if name.endswith('-r2.svg') and name.startswith(('memory-f','evolution-f','phase5-f')):
            change=' '.join(f'[{w}]({name[:-7]}-{w}.png)' for w in (720,350,320))
        elif i==3 and j in (4,6):change=f'[전체와 발췌](phase2-f{j}.png)'
        else:
            change='유지'
            assert name==next(x[4] for x in baseline if x[:4]==[i,720,'light',k])
        sizes=' / '.join(str(x[6] or '—') for x in selected)
        links=f'[캡션](after/{i}-caption-{j}.png) [다크](after/{i}-dark-320-{j}.jpg) [PC](after/{i}-720-light-{j}.png)'
        for z in range(k,k+1+int(i==3 and j in (4,6))):links+=f' [확대](after/{i}-320-dark-zoom-{z}.jpg)'
        table+=[f'|{j+int(i==2 and j>=5)}→{j}|{change}|{sizes}|{links}|']
    table+=['']
(r/'figures.md').write_text('\n'.join(table))
