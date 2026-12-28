"""High-frequency test pattern on the processed panel. No product overrides persist."""
import sys,io
from pathlib import Path
sys.path.insert(0,'tests')
import browser as app
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright
out=Path('out')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=app.shutil.which('chromium'))
 c=b.new_context(viewport=dict(width=390,height=760),has_touch=True,is_mobile=True,record_video_dir=str(out/'lens'),record_video_size=dict(width=390,height=760))
 p=c.new_page()
 p.set_default_timeout(6000)
 p.goto(app.url)
 p.wait_for_selector('#cal')
 p.wait_for_timeout(650)
 p.evaluate("""()=>{
  const shell=document.querySelector('.nav-shell')
  const grid=document.createElement('div')
  grid.style.cssText='position:absolute;inset:0;background:repeating-linear-gradient(90deg,#047 0 4px,#bfd 4px 8px);opacity:.85'
  shell.append(grid)
  const map=document.querySelector('#forge-nav-lens feDisplacementMap')
  if(!map)throw Error('Missing refraction')
  const normal=map.getAttribute('scale')
  window.optics=on=>map.setAttribute('scale',on?normal:'0')
 }""")
 rail=p.locator('.nav-rail')
 box=rail.bounding_box()
 y=box['y']+box['height']/2
 pos=lambda x:box['x']+box['width']*x
 p.mouse.move(pos(.1),y)
 p.mouse.down()
 p.wait_for_timeout(400)
 for i,(to,n) in enumerate([(.27,43),(.56,27),(.84,6)]):
  p.mouse.move(pos(to),y,steps=n)
  p.wait_for_timeout(340)
  assert box==rail.bounding_box()
  assert p.locator('.nav-lens[data-pressed]').count()
  lens=p.locator('.nav-lens').bounding_box()
  assert abs(lens['x']+lens['width']/2-pos(to))<4
  imgs=[]
  for on in (True,False,True):
   p.evaluate('on=>optics(on)',on)
   p.wait_for_timeout(120)
   img=Image.open(io.BytesIO(p.screenshot(clip=lens))).convert('RGB')
   img.save(out/f'lens-{i}-{int(on)}.png')
   imgs.append(img)
  diff=ImageChops.difference(imgs[0],imgs[1])
  w,h=diff.size
  change=lambda a,b:sum(max(rgb)>22 for rgb in diff.crop((a,0,b,h)).getdata())
  left,right=change(0,12),change(w-12,w)
  print('OPTICS',n,left,right,'side pixels, center',change(w//2-8,w//2+8))
  assert min(left,right)>10
 p.mouse.up()
 p.wait_for_timeout(600)
 assert box==rail.bounding_box()
 c.close()
 b.close()
