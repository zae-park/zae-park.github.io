import os
from pathlib import Path
from playwright.sync_api import sync_playwright
d=Path.cwd()/'docs/figure-design/portfolio-visual-r1'
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
  for w in (900,390,320):
    page=b.new_page(viewport={'width':w,'height':900},color_scheme='light')
    page.goto((d/'reference.html').as_uri())
    page.wait_for_function("Array.from(document.images).every(i=>i.complete && i.naturalWidth>0)")
    sections=page.locator('.project')
    for x in sections.all():
      slug=x.get_attribute('id')
      assert x.evaluate('(e)=>e.scrollWidth<=e.clientWidth+1'),(w,slug)
      if w!=320:x.screenshot(path=str(d/'captures'/f'{slug}-{w}.jpg'),type='jpeg',quality=75,animations='disabled')
    print(w,sections.count(),'projects, images and page-width PASS',flush=True)
    page.close()
  b.close()
