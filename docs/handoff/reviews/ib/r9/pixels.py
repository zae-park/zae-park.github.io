"""Count clear raster rows across the gap, including antialiasing."""
from pathlib import Path
import json
from PIL import Image

root = Path(__file__).parent
for row in json.loads((root / 'zoom.json').read_text()):
    name = f"{row['theme']}-{row['width']}"
    label = row['label']
    inline = Image.open(root.parent / f'{name}-shift.svg-inline.png').convert('RGB')
    enlarged = Image.open(root / f'{name}-{label}.png').convert('RGB')
    s = (inline.width - 2) / 600
    x = 1 + s * (172 if label == 30 else 517)
    counts = []
    for im, cx, mid, scale in [
        (inline, x, inline.height / 2 - (171 - 70) * s, s),
        (enlarged, enlarged.width / 2, (row['labelBaseline'] + row['outline']) / 2, row['scale']),
    ]:
        def clear(y):
            return all(min(im.getpixel((i, y))) >= 250
                       for i in range(int(cx - scale * 14), int(cx + scale * 14) + 1))
        top = bottom = int(mid)
        assert clear(top)
        while top > 0 and clear(top - 1):
            top -= 1
        while bottom + 1 < im.height and clear(bottom + 1):
            bottom += 1
        counts.append(bottom - top + 1)
    print(name, label, 'inline', counts[0], 'zoom', counts[1])
