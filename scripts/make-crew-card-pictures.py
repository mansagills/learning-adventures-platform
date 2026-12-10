"""Cut out the Meet the Crew card pictures (public/images/rift-crew/*.webp).

Takes the book versions in their Rift Suits from docs/lore/characters/reference/,
makes the white background see-through, crops each to a square around the
character and saves a 560 px WebP. Run from the repo root:
    python3 scripts/make-crew-card-pictures.py
Needs Pillow and numpy.
"""
from PIL import Image, ImageFilter
import numpy as np
from collections import deque
R='docs/lore/characters/reference/'
src={
 'imani-hart':'imani-hart-rift-suit.jpg','leo-navarro':'leo-navarro-rift-suit.jpg',
 'priya-mehta':'priya-mehta-rift-suit.jpg','ayasha-begay':'ayasha-begay-rift-suit.jpg',
 'kenji-watanabe':'kenji-watanabe-rift-suit.jpg','tobi-adeyemi':'tobi-adeyemi-everyday.jpg',
 'professor-grace-moon':'professor-grace-moon.jpg','spark':'spark.jpg','volt':'volt.jpg','dot':'dot.jpg'}
# Tobi uses his everyday picture: his Rift Suit picture was drawn without his twists.
region={'leo-navarro':(0,0,470,781)}
pad={'dot':1.9,'spark':1.35,'volt':1.25}
def floodmask(a,th=232):
    h,w=a.shape[:2]
    light=a.min(axis=2)>=th
    bg=np.zeros((h,w),bool)
    q=deque()
    for x in range(w):
        for y in (0,h-1):
            if light[y,x] and not bg[y,x]: bg[y,x]=True;q.append((y,x))
    for y in range(h):
        for x in (0,w-1):
            if light[y,x] and not bg[y,x]: bg[y,x]=True;q.append((y,x))
    while q:
        y,x=q.popleft()
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny,nx=y+dy,x+dx
            if 0<=ny<h and 0<=nx<w and light[ny,nx] and not bg[ny,nx]:
                bg[ny,nx]=True;q.append((ny,nx))
    return bg
for slug,f in src.items():
    im=Image.open(R+f).convert('RGB')
    if slug in region: im=im.crop(region[slug])
    a=np.asarray(im)
    bg=floodmask(a)
    alpha=Image.fromarray(np.where(bg,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.8))
    rgba=im.convert('RGBA'); rgba.putalpha(alpha)
    ys,xs=np.where(~bg)
    x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    side=int(max(x1-x0,y1-y0)*pad.get(slug,1.06))
    cx,cy=(x0+x1)//2,(y0+y1)//2
    sub=Image.new('RGBA',(side,side),(0,0,0,0))
    box=(cx-side//2,cy-side//2)
    cl=(max(box[0],0),max(box[1],0),min(box[0]+side,im.width),min(box[1]+side,im.height))
    sub.paste(rgba.crop(cl),(cl[0]-box[0],cl[1]-box[1]))
    # bots: sit lower (feet at bottom) -- keep centered
    sub.resize((560,560),Image.LANCZOS).save(f'public/images/rift-crew/{slug}.webp','WEBP',quality=84,method=6)
