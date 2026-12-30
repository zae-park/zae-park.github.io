"""Independent arithmetic checks for Issue 19 R1. Run with Python 3."""
import json, math, sys
from pathlib import Path
d=json.loads(Path(sys.argv[1]).read_text())
f=d['F2']
assert f['weights']==[5*3,3*3,3]
assert [sum(a*b for a,b in zip(f['x'][i:],f['kernel'])) for i in range(3)]==f['output']==[-1]*3
def rotate(m):
    return [list(reversed(c)) for c in zip(*m)]
f=d['F3']
assert rotate(f['original'])==f['rot90']
assert [[f['original'][i-1][j-2] if i>=1 and j>=2 else 0 for j in range(7)] for i in range(7)]==f['shift']
f=d['F4']
def corr(x,w):
    return [[sum(x[i+r][j+c]*w[r][c] for r in range(3) for c in range(3)) for j in range(3)] for i in range(3)]
w=f['kernel']
assert rotate(f['input'])==f['rotated_input']
for i in range(4):
    assert w==f['filters'][i]
    assert corr(f['input'],w)==f['responses'][i]
    assert corr(f['rotated_input'],w)==f['rotated_responses'][i]==rotate(f['responses'][(i-1)%4])
    w=rotate(w)
print('F2–4 OK, four pairs of 3x3 maps, center:',[m[1][1] for m in f['responses']], [m[1][1] for m in f['rotated_responses']])
for xs in d['F5']['inputs']:
    assert [sum(xs),sum(x*x for x in xs),len(xs)]==d['F5']['sum']
f=d['F6']
def deg(edges):
    return [sum(i in e for e in edges) for i in range(3)]
for k in ('path','triangle'):
    assert deg(f[k+'_edges'])==f[k]
p=['abc'.index(f['relabel'][a]) for a in 'abc']
assert deg([(p[i],p[j]) for i,j in f['path_edges']])==f['relabel_output']
f=d['F7']
def eq(a,b):
    if isinstance(a,list):
        assert len(a)==len(b)
        for x,y in zip(a,b):eq(x,y)
    else:assert math.isclose(a,b,abs_tol=1e-12,rel_tol=0)
for order,suffix in [([0,1,2],''),(f['permutation'],'_permuted')]:
    q,k,v=([f[key][i] for i in order] for key in ['Q','K','V'])
    s=[[i*j for j in k] for i in q]
    a=[[math.exp(t-max(r))/sum(math.exp(u-max(r)) for u in r) for t in r] for r in s]
    o=[sum(x*y for x,y in zip(r,v)) for r in a]
    for key,val in zip(['S','A','output'],[s,a,o]):eq(val,f[key+suffix])
    eq(o,[f['output'][i] for i in order])
    print(order,o)
print('F5–7 OK. F1 conceptual, F8 proposed experiment only.')
