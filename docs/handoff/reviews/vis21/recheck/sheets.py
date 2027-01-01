"""Run with the output directory of a fresh vis21/check.mjs and dark.mjs replay."""
from pathlib import Path
from PIL import Image,ImageOps
import sys
out=Path(__file__).parent
new=Path(sys.argv[1])/'after'
old=out.parent/'before'
def sheet(name,paths,cols,width,height):
    im=Image.new('RGB',(cols*width,((len(paths)+cols-1)//cols)*height),'#d9dfe5')
    for n,path in enumerate(paths):
        tile=ImageOps.contain(Image.open(path).convert('RGB'),(width-4,height-4))
        im.paste(tile,(width*(n%cols)+(width-tile.width)//2,height*(n//cols)+(height-tile.height)//2))
    im.save(out/name,quality=94)
for w in (720,320):
    for group,keys in [('memory',[(1,2),(1,3),(1,7)]),('other',[(0,3),(0,5),(6,4)])]:
        files=[folder/f'{i}-{w}-light-{j}.png' for i,j in keys for folder in (old,new)]
        sheet(f'{group}-{w}.jpg',files,2,w+4,(900 if w==720 else 550))
for pat,n,name in [('*-dark-320-*.jpg',35,'dark'),('*-320-dark-zoom-*.jpg',37,'zoom'),('*-720-light-*.png',37,'desktop')]:
    files=sorted(new.glob(pat))
    assert len(files)==n
    sheet(name+'.jpg',files,5,320,420)
