from pathlib import Path
import subprocess
from PIL import Image,ImageOps,ImageDraw
D=Path(__file__).parent.resolve()
names=['bias-origin','locality-sharing','task-symmetry','group-convolution','deep-sets','graph-relations','attention-permutation','experiment-plan']
for width in [720,320]:
 for n in names:
  subprocess.run(['inkscape',str(D/(n+'.svg')),f'--export-filename={D}/{n}-{width}.png',f'--export-width={width}'],check=True,capture_output=True)
for w in [720,320]:
 ims=[Image.open(D/f'{n}-{w}.png').convert('RGB') for n in names]
 columns=2
 heights=[max(im.height for im in ims[i:i+columns])+32 for i in range(0,len(ims),columns)]
 canvas=Image.new('RGB',(columns*(w+16),sum(heights)+8), '#e1e7eb');draw=ImageDraw.Draw(canvas)
 y=8
 for i in range(0,len(ims),columns):
  for j,im in enumerate(ims[i:i+columns]):
   x=j*(w+16)+8
   draw.text((x,y),f'Figure {i+j+1}',fill='#24394b');canvas.paste(im,(x,y+20))
  y+=heights[i//columns]
 canvas.quantize(colors=128).save(D/f'contact-{w}.png',optimize=True)
