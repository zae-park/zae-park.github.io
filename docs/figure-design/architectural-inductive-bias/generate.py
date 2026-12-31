"""Original reference artwork for #19, stdlib only. Run python generate.py."""
from pathlib import Path
from math import sin, exp, sqrt
from html import escape
import json, hashlib
D=Path(__file__).resolve().parent
W=720
ink='#24394b'; muted='#526b7d'; blue='#245d99'; green='#087c67'; gold='#b55b19'; purple='#765395'; light='#edf4f9'; grid='#bfd0da'; pal=['#245d99','#087c67','#b55b19','#765395']
class Fig:
 def __init__(self,h,title):
  self.h=h; self.a=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 {h}" width="720" height="{h}" role="img"><title>{escape(title)}</title><rect width="720" height="{h}" rx="8" fill="#fff"/><g font-family="Arial, Noto Sans CJK KR, sans-serif" fill="{ink}">']
 def add(self,s):self.a.append(s)
 def txt(self,x,y,s,size=20,b=False,c=ink,anchor='middle'):
  self.add(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{700 if b else 400}" fill="{c}" text-anchor="{anchor}">{escape(str(s))}</text>')
 def line(self,x,y,X,Y,c=grid,w=1.5,dash=''):
  self.add(f'<line x1="{x}" y1="{y}" x2="{X}" y2="{Y}" stroke="{c}" stroke-width="{w}" stroke-dasharray="{dash or "none"}"/>')
 def rect(self,x,y,w,h,fill=light,stroke='none',r=0):
  self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}"/>')
 def circle(self,x,y,r=7,fill=ink,stroke='none'):
  self.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}"/>')
 def poly(self,pts,c=blue,w=3):
  self.add(f'<polyline points="{" ".join(f"{x:.2f},{y:.2f}" for x,y in pts)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linejoin="round"/>')
 def arrow(self,x,y,X,Y,c=muted):
  from math import atan2,cos,sin,pi
  a=atan2(Y-y,X-x); self.line(x,y,X,Y,c,1.8)
  self.add(f'<path d="M {X-8*cos(a-.55):.2f} {Y-8*sin(a-.55):.2f} L {X} {Y} L {X-8*cos(a+.55):.2f} {Y-8*sin(a+.55):.2f}" fill="none" stroke="{c}" stroke-width="1.8"/>')
 def save(self,name):
  (D/(name+'.svg')).write_text('\n'.join(self.a+['</g></svg>\n']),encoding='utf-8')
def pulse(f,x,y,w,h,center,c=blue):
 f.line(x,y,x+w,y,grid)
 f.poly([(x+w*i/63,y-h*exp(-((i-center)/4)**2)) for i in range(64)],c,3)
def pixels(f,x,y,arr,s=22,color=blue,hot=None):
 for i,row in enumerate(arr):
  for j,v in enumerate(row):
   f.rect(x+j*s,y+i*s,s,s,(color if v else '#f2f6f9'), '#d5e0e8')
   if hot is not None and v: f.txt(x+(j+.5)*s,y+(i+.72)*s,v,14,True,'white')
def rot(a,k=1):
 for _ in range(k%4): a=[list(row) for row in zip(*a[::-1])]
 return a
def shift(a,dy,dx):
 n=len(a);return [[a[i-dy][j-dx] if 0<=i-dy<n and 0<=j-dx<n else 0 for j in range(n)] for i in range(n)]
def mat(f,x,y,a,s=46,headers=None,fmt=str,heat=False):
 if headers:
  for j,h in enumerate(headers):f.txt(x+(j+.5)*s,y-8,h,18,True,pal['abc'.index(h)])
  for i,h in enumerate(headers):f.txt(x-12,y+(i+.67)*s,h,18,True,pal['abc'.index(h)],'end')
 for i,row in enumerate(a):
  for j,v in enumerate(row):
   fill=('#d2e7f2' if v>.65 else '#eaf3f8' if v>.25 else '#f5f8fa') if heat else '#f2f6f9'
   f.rect(x+j*s,y+i*s,s,s,fill,'#d0dce5');f.txt(x+(j+.5)*s,y+(i+.66)*s,fmt(v),19)
# F1: independent mechanisms in one task, no branching taxonomy.
f=Fig(480,'Where inductive bias enters')
f.txt(360,34,'같은 신호 검출 task',25,True);pulse(f,220,90,280,35,25);f.txt(360,117,'학습 데이터와 augmentation은 모두에 영향을 줌',18,c=muted)
for x,y,label,desc in [(22,140,'Architecture','연결과 weight 공유'),(368,140,'Objective','손실에 명시적인 기준'),(22,302,'Optimization','같은 loss에서 갱신 경로'),(368,302,'Learned bias','이전 학습에서 얻은 초기값')]:
 f.rect(x,y,330,145,'#f7f9fb',r=7); f.txt(x+165,y+27,label,23,True); f.txt(x+165,y+128,desc,19)
# mini genuine local connections
for j in range(5):f.circle(93+43*j,195,5,blue)
for j in range(3):
 for k in range(3):f.line(93+(j+k)*43,201,136+43*j,228,pal[k],1.7)
 f.circle(136+43*j,234,5,ink)
f.txt(533,224,'L = loss + λ‖w‖²',27,True,green)
# path and endpoint for illustrative abstract trajectory
f.txt(300,348,'개념적 예시',14,c=muted,anchor='end');f.line(71,401,305,401); f.line(71,401,71,342)
f.poly([(90,352),(127,377),(166,389),(209,393),(272,394)],blue,2.5)
f.poly([(90,352),(113,357),(148,351),(200,363),(254,377)],gold,2.5);f.circle(272,394,4,blue);f.circle(254,377,4,gold)
for i,v in enumerate([.25,.8,.45]):f.rect(407+i*23,406-32*v,15,32*v,blue)
f.arrow(481,392,544,392)
for i,v in enumerate([.34,.9,.55]):f.rect(568+i*23,406-32*v,15,32*v,green)
f.txt(446,370,'이전 task',16);f.txt(599,370,'새 task',16)
f.save('bias-origin')
# F2: explicit connections.
f=Fig(352,'Locality versus weight sharing')
for a,title in enumerate(['Fully connected','Locally connected','Convolution']):
 cx=120+240*a; f.txt(cx,30,title,22,True)
 if a==0:f.txt(cx,53,'(MLP)',18)
 if a:f.line(cx-120,14,cx-120,292)
 xs=[cx+(j-2)*39 for j in range(5)]; ys=[cx+(j-1)*54 for j in range(3)]
 f.txt(cx,84,'Input 5',20)
 edges=[]
 for j in range(3):
  for k in range(5 if a==0 else 3):
   i=k if a==0 else j+k; color='#8298a9' if a==0 else pal[j] if a==1 else pal[k]
   edges.append((i,j,k));f.line(xs[i],110,ys[j],205,color,1.9)
 for x in xs:f.circle(x,110,6,ink)
 for x in ys:f.circle(x,205,7,ink)
 f.txt(cx,239,'Output 3',20); f.txt(cx,272,f'Weights {15 if a==0 else 9 if a==1 else 3}',24,True)
 f.txt(cx,296,['모든 연결 독립','출력마다 독립','같은 색 = 동일 weight'][a],17)
 assert len(edges)==[15,9,9][a]
f.line(18,309,702,309);f.txt(360,338,'x = [1, 2, 3, 4, 5],  kernel = [1, −1, 0]  →  [−1, −1, −1]',20)
assert [sum(a*b for a,b in zip([1,-1,0],[1,2,3,4,5][i:])) for i in range(3)]==[-1]*3
f.save('locality-sharing')
# F3: L glyph embedded in square, rotation clockwise and translation
base=[[0]*7 for _ in range(7)]
for i,j in [(1,1),(2,1),(3,1),(3,2),(3,3)]:base[i][j]=1
arr=[base,rot(base),shift(base,1,2)]; f=Fig(465,'Same transformation, different output')
for j,(a,label,di) in enumerate(zip(arr,['원본','90° 회전','이동'],['0°','90°','0°'])):
 x=158+180*j; f.txt(x+77,31,label,22,True);pixels(f,x,48,a,22);f.txt(x+77,235,'L',24,True,blue);pixels(f,x+21,253,a,16,green);f.txt(x+77,407,di,23,True,gold)
for y,l in [(130,'Input'),(235,'Class'),(311,'Mask'),(407,'방향 Class')]:f.txt(15,y,l,20,True,anchor='start')
f.line(18,214,702,214);f.line(18,245,702,245);f.line(18,381,702,381)
f.txt(360,446,'분류는 유지, mask는 변환, 방향 정답은 회전 시 변경',19,c=muted)
assert all(sum(map(sum,a))==5 for a in arr);f.save('task-symmetry')
# F4: actual C4 group correlation on an odd grid, integer results.
ker=[[2,0,0],[1,0,0],[1,1,0]]
N=5; inp=[[0]*N for _ in range(N)]
for i in range(3):
 for j in range(3):inp[i+1][j+1]=ker[i][j]
def corr(im,k):
 return [[sum(im[r+i][c+j]*k[i][j] for i in range(3) for j in range(3)) for c in range(3)] for r in range(3)]
ks=[rot(ker,i) for i in range(4)]
c0=[corr(inp,k) for k in ks]; c1=[corr(rot(inp),k) for k in ks]
assert c1==[rot(c0[(i-1)%4]) for i in range(4)]
f=Fig(545,'C4 lifting: spatial rotation and orientation permutation')
f.txt(20,30,'공유 kernel',21,True,anchor='start');f.txt(20,54,'회전된 복사본',17,anchor='start',c=muted)
for j,k in enumerate(ks):
 x=213+j*123; f.txt(x+33,30,f'{j*90}°',19,True,pal[j]);pixels(f,x,42,k,22,pal[j],True)
f.txt(20,86,'CNN: 0°만',19,True);f.txt(20,109,'G-CNN: 4방향',19,True,green);f.line(18,124,702,124);f.txt(20,151,'Input',21,True,anchor='start');f.txt(214,151,'응답 map (valid correlation)',21,True,anchor='start')
def response(x,y,m,c):
 for i,row in enumerate(m):
  for j,v in enumerate(row):
   f.rect(x+j*34,y+i*34,34,34,'#e1ecf4' if v>=6 else '#f5f8fb','#d0dce5')
   f.txt(x+(j+.5)*34,y+(i+.68)*34,v,18,v>=6,c if v>=6 else ink)
for row,(im,cs,lab) in enumerate([(inp,c0,'원본'),(rot(inp),c1,'90° 회전')]):
 y=183+row*154; f.txt(84,y-8,lab,19,True);pixels(f,24,y,im,24,blue,True)
 for j,m in enumerate(cs):
  x=196+j*128;f.txt(x+51,y-8,str(j*90)+'°',18,True,pal[j]);response(x,y,m,pal[j])
f.line(18,480,702,480);f.txt(360,508,'회전 전 k 채널 → 회전 후 k+1 (mod 4)',22,True,green)
f.txt(360,531,'각 response map은 공간에서도 90° 회전',18,c=muted)
f.save('group-convolution')
# F5: shared transform, arithmetic and counterexample.
f=Fig(402,'Deep Sets permutation')
for i,seq in enumerate([[1,2,4],[4,1,2]]):
 x=30+i*360; f.txt(x+150,30,'입력 '+str(seq),23,True);f.txt(x+47,65,'x',19);f.txt(x+200,65,'φ(x) = (x, x², 1)',20)
 for j,v in enumerate(seq):
  y=99+j*49;color=pal[[1,2,4].index(v)]; f.circle(x+47,y-6,17,color);f.txt(x+47,y,v,21,True,'white');f.arrow(x+78,y-7,x+119,y-7)
  for k,n in enumerate([v,v*v,1]):f.rect(x+131+k*49,y-25,44,35,'#edf4f9',r=3);f.txt(x+153+k*49,y,n,20,True,color)
 f.line(x+117,224,x+282,224,grid,1.8);f.txt(x+50,257,'sum',20,True);f.txt(x+205,257,'(7, 21, 3)',25,True,green)
f.line(360,13,360,273);f.rect(24,289,672,91,'#f5f8fa',r=5);f.txt(360,316,'Mean은 개수를 잃을 수 있다',21,True)
f.txt(185,353,'[1, 1]  →  mean 1, sum 2',20);f.txt(533,353,'[1, 1, 1]  →  mean 1, sum 3',20)
assert [sum(v**p for v in [1,2,4]) for p in [1,2,0]]==[7,21,3];f.save('deep-sets')
# F6 graph relation and relabel.
f=Fig(354,'Same nodes, different edges')
def graph(f,cx,top,labels,edges):
 points=[(cx-68,top+110),(cx,top),(cx+68,top+110)]
 deg=[0]*3
 for i,j in edges:
  x,y=points[i];X,Y=points[j];f.line(x,y,X,Y,blue,2.6);deg[i]+=1;deg[j]+=1
 for i,(x,y) in enumerate(points):
  f.circle(x,y,21,'#edf4f9',blue);f.txt(x,y+7,labels[i],20,True);f.txt(x,y+50 if i==1 else y+45,deg[i],22,True,green)
 return deg
p=[(0,1),(1,2)];q=p+[(0,2)]
for cx,t,l,e in [(120,'Path',['a','b','c'],p),(360,'Triangle',['a','b','c'],q),(600,'Path, relabel',['b','c','a'],p)]:
 f.txt(cx,32,t,22,True);d=graph(f,cx,75,l,e);f.txt(cx,272,'('+', '.join(map(str,[d[l.index(n)] for n in ['a','b','c']]))+')',24,True,green)
f.line(240,12,240,285);f.line(480,12,480,285)
f.txt(360,309,'node feature = 1, 이웃 합, 벡터 순서 (a, b, c)',19)
f.txt(360,337,'Set sum = 3 (모두 동일), 연결 구조는 Path와 Triangle에서 다름',18,c=muted)
f.save('graph-relations')
# F7 computed attention, distinct score and softmax and output permutation.
# Q=K=[1,2,0] scalar; V=[2,4,8], d_k=1.
q=[1,2,0];v=[2,4,8];order=[2,0,1]
S=[[a*b for b in q] for a in q]
def soft(row):
 a=[exp(x-max(row)) for x in row];return [x/sum(a) for x in a]
A=[soft(r) for r in S];out=[sum(w*z for w,z in zip(r,v)) for r in A]
Sp=[[S[i][j] for j in order] for i in order];Ap=[soft(r) for r in Sp];vp=[v[i] for i in order];op=[sum(w*z for w,z in zip(r,vp)) for r in Ap]
assert all(abs(op[i]-out[j])<1e-12 for i,j in enumerate(order))
f=Fig(638,'Position-free self-attention, permuted tokens')
f.txt(360,30,'같은 projection, token 순서만 변경',23,True)
for a,(s,att,vals,outs,headers) in enumerate([(S,A,v,out,['a','b','c']),(Sp,Ap,vp,op,['c','a','b'])]):
 y=119+a*239;f.txt(18,y-57,'순서 '+', '.join(headers),20,True,anchor='start')
 f.txt(130,y-29,'Score S',20,True);f.txt(383,y-29,'row softmax A',20,True);f.txt(589,y-29,'V',20,True);f.txt(661,y-29,'Output',20,True)
 mat(f,58,y,s,45,headers);f.arrow(205,y+68,260,y+68);mat(f,303,y,att,50,headers,lambda x:f'{x:.2f}',True)
 f.arrow(465,y+68,520,y+68)
 for i,h in enumerate(headers):
  yy=y+i*50+31;f.txt(549,yy,h,18,True,pal['abc'.index(h)]);f.txt(590,yy,vals[i],19);f.txt(661,yy,f'{outs[i]:.2f}',20,True,pal['abc'.index(h)])
f.line(18,278,702,278);f.line(18,524,702,524)
f.rect(24,545,672,76,'#f5f8fa',r=4);f.txt(360,574,'고정 causal mask / 위치 정보가 들어가면',21,True);f.txt(360,604,'임의 순열에 대한 등변성은 일반적으로 보장되지 않는다.',19)
f.save('attention-permutation')
# F8 test matrix with real examples, no fictional measured outcome.
f=Fig(496,'Testing useful assumptions')
f.txt(24,29,'변환과 일반화는 따로 평가한다',24,True,anchor='start')
f.txt(24,63,'회전/위치 OOD',22,True,blue,anchor='start')
for j,(lab,a) in enumerate([('Train, ID',base),('회전 OOD',rot(base)),('위치 OOD',shift(base,1,2))]):
 x=27+j*129;pixels(f,x,79,a,15);f.txt(x+52,204,lab,17,True)
f.txt(540,103,'CNN',21);f.txt(540,136,'rotation-aug CNN',21);f.txt(540,169,'C4 / p4 G-CNN',21)
f.line(18,222,702,222);f.txt(24,252,'Set permutation',22,True,blue,anchor='start');f.txt(35,288,'[1, 2, 4]',23,True,anchor='start');f.arrow(168,281,215,281);f.txt(232,288,'[4, 1, 2]',23,True,anchor='start');f.txt(529,288,'순서 / unseen size',20)
f.line(18,313,702,313);f.txt(24,343,'Graph relabeling',22,True,blue,anchor='start')
for x,l in [(60,['a','b','c']),(260,['c','a','b'])]:
 for j in range(2):f.line(x+j*50,382,x+(j+1)*50,382,blue,2)
 for j,t in enumerate(l):f.circle(x+j*50,382,14,'#edf4f9',blue);f.txt(x+j*50,388,t,17,True)
f.arrow(181,382,232,382);f.txt(529,389,'relabel / unseen size',20)
f.line(18,415,702,415);f.txt(24,448,'검증 지표',21,True,anchor='start');f.txt(222,448,'Equivariance error',20);f.txt(555,448,'Accuracy / Macro F1',20)
f.txt(360,478,'실험 계획, 성능 미측정',18,True,muted)
f.save('experiment-plan')
data={'F2':{'x':[1,2,3,4,5],'kernel':[1,-1,0],'weights':[15,9,3],'output':[-1,-1,-1]},'F3':{'original':base,'rot90':arr[1],'shift':arr[2]},'F4':{'kernel':ker,'input':inp,'rotated_input':rot(inp),'filters':ks,'responses':c0,'rotated_responses':c1,'rotation':'90 degrees clockwise, k -> (k+1)%4; valid correlation on square grids'},'F5':{'inputs':[[1,2,4],[4,1,2]],'sum':[7,21,3]},'F6':{'path_edges':p,'triangle_edges':p+[(0,2)],'path':[1,2,1],'triangle':[2,2,2],'relabel':{'a':'b','b':'c','c':'a'},'relabel_output':[1,1,2]},'F7':{'Q':[1,2,0],'K':[1,2,0],'V':v,'S':S,'A':A,'output':out,'permutation':order,'S_permuted':Sp,'A_permuted':Ap,'output_permuted':op}}
(D/'data.json').write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
