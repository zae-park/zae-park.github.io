"""Rebuild only the rotation panel, preserving the immutable R1 serialization."""
from pathlib import Path
import json
import re
import sys

root = Path(__file__).resolve().parent
slug = 'architectural-inductive-bias'
ref = Path('docs/figure-design') / slug
dest = Path('source/diagrams') / slug / 'experiment-plan.svg'
original = (ref / dest.name).read_text()
matrix = json.loads((ref/'data.json').read_text())['F3']['original']
base = {(i,j) for i,row in enumerate(matrix) for j,v in enumerate(row) if v}
def center(points):
    return tuple((min(axis)+max(axis))/2 for axis in zip(*points))

assert center(base) == (2,2)
rotated = {(2+(c-2),2-(r-2)) for r,c in base}
assert sorted(rotated) == [(1,1),(1,2),(1,3),(2,1),(3,1)]
assert center(rotated) == center(base)
shift = {(r+1,c+2) for r,c in base}
cells = re.compile(r'<rect x="(\d+)" y="(\d+)" width="15" height="15" rx="0" fill="(#\w+)"')
def coord(m):
    x,y=map(int,m.group(1,2))
    panel,dx=divmod(x-27,129)
    assert dx%15 == (y-79)%15 == 0
    return panel,((y-79)//15,dx//15)
def read(svg):
    panels=[set(),set(),set()]
    assert len(cells.findall(svg))==147
    for m in cells.finditer(svg):
        i,point=coord(m)
        if m[3]=='#245d99':
            panels[i].add(point)
    return panels
def paint(m):
    i,point=coord(m)
    if i!=1:
        return m[0]
    return m[0].replace(m[3], '#245d99' if point in rotated else '#f2f6f9')
before=read(original)
assert before == [base,{(c,6-r) for r,c in base},shift]
svg=cells.sub(paint,original)
assert read(svg)==[base,rotated,shift]
assert sum(x!=y for x,y in zip(original.splitlines(),svg.splitlines()))==8
report=json.dumps({k:dict(points=sorted(v),center=center(v)) for k,v in
    [('train_id',base),('rotation_r1',before[1]),('rotation_r2',rotated),('position',shift)]},indent=2)+'\n'
for path,text in [(root/'cells.json',report),(root/dest.name,svg),(dest,svg)]:
    if '--write' in sys.argv:
        path.write_text(text)
    assert path.read_text()==text,path
print('R2: centers (row, column)',[center(p) for p in read(svg)])
