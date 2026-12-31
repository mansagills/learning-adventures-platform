import sys, os, glob, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from key import key
from PIL import Image
SRC = os.environ.get('BRAWL_FRAMES', 'frames')  # folder holding curie_idle/, curie_attack/, ...
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

S = 0.85                       # output scale
WIN_L, WIN_R, WIN_T, WIN_B = 640, 640, 690, 20   # window around the feet anchor (source px)

def anchor(img):
    a = np.asarray(img)[..., 3] > 128
    rows = np.where(a.any(axis=1))[0]
    ybot = rows.max()
    band = a[ybot-40:ybot+1]
    xs = np.where(band.any(axis=0))[0]
    return (xs.min() + xs.max()) / 2, ybot, rows.max() - rows.min()

# clips: (name, folder, frames to use, which frame aligns to the idle stance)
CLIPS = {
  'tesla':    [('idle', 'tesla_idle', None, 'f00'), ('attack', 'tesla_attack', None, 'f00'), ('hit', 'tesla_hit', ['f14','f22','f34','f46'], 'f46'), ('victory', 'tesla_win', None, 'f60')],
  'einstein': [('idle', 'ein_idle', None, 'f00'), ('attack', 'ein_attack', None, 'f00'), ('hit', 'ein_hit', None, 'f60'), ('victory', 'ein_win', None, 'f60')],
  'banneker': [('idle', 'bann_idle', None, 'f00'), ('attack', 'bann_attack', None, 'f00'), ('hit', 'bann_hit', None, 'f46')],
  'curie':    [('idle', 'curie_idle', None, 'f00'), ('attack', 'curie_attack', None, 'f00'), ('hit', 'curie_hit', None, 'f46')],
  'johnson':  [('idle', 'john_idle', None, 'f00'), ('attack', 'john_attack', None, 'f00'), ('hit', 'john_hit', None, 'f46')],
  'woods':    [('idle', 'woods_idle', None, 'f00'), ('attack', 'woods_attack', None, 'f00'), ('hit', 'woods_hit', None, 'f46')],
}
ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None
# Code-art repair: small boxes (source px, x0 y0 x1 y1) to wipe from single frames, e.g. a stray glyph the video model drew.
ERASE = {
  ('woods', 'hit', 'f14'): [(840, 100, 900, 150)],
  ('woods', 'hit', 'f22'): [(830, 105, 890, 155)],
  ('woods', 'hit', 'f34'): [(880, 155, 935, 205)],
  ('woods', 'hit', 'f46'): [(855, 165, 910, 215)],
}
def erase(img, boxes):
    if not boxes: return img
    a = np.asarray(img).copy()
    for x0, y0, x1, y1 in boxes: a[y0:y1, x0:x1, 3] = 0
    return Image.fromarray(a, 'RGBA')
TINT = {'einstein': (205, 140, 255), 'curie': (160, 220, 255), 'banneker': (255, 214, 120), 'johnson': (255, 196, 96), 'woods': (255, 176, 72)}
def tint(img, t):
    """Glow over a green screen keys out teal; push see-through pixels back to the glow color."""
    if not t: return img
    a = np.asarray(img).astype(np.float32)
    # stronger spill cut: green never above the average of red and blue
    a[..., 1] = np.minimum(a[..., 1], (a[..., 0] + a[..., 2]) / 2 + 4)
    al = a[..., 3] / 255
    lum = a[..., :3].max(axis=2) / 255
    w = np.clip((0.97 - al) / 0.5, 0, 1)[..., None] * (al > 0)[..., None]
    target = np.array(t, np.float32)[None, None, :] * (0.55 + 0.45 * lum[..., None])
    a[..., :3] = a[..., :3] * (1 - w) + np.minimum(target, 255) * w
    return Image.fromarray(a.astype(np.uint8), 'RGBA')
def feather(img, edge=90):
    """Fade the glow out toward the video's edges so no hard box shows, and drop faint haze."""
    a = np.asarray(img).copy()
    h, w = a.shape[:2]
    xs = np.minimum(np.arange(w), np.arange(w)[::-1]) / edge
    ys = np.minimum(np.arange(h), np.arange(h)[::-1]) / (edge / 2)
    ramp = np.clip(np.minimum(xs[None, :], ys[:, None]), 0, 1)
    al = a[..., 3].astype(np.float32) * ramp
    al[al < 28] = 0
    a[..., 3] = al.astype(np.uint8)
    return Image.fromarray(a, 'RGBA')
manifest = {}
for who, clips in CLIPS.items():
    if ONLY and who not in ONLY: continue
    keyed = {}
    for name, folder, use, ref in clips:
        files = sorted(glob.glob(f'{SRC}/{folder}/f*.png'))
        if use: files = [f for f in files if os.path.basename(f)[:-4] in use]
        keyed[name] = [(os.path.basename(f)[:-4], feather(tint(erase(key(f)[0], ERASE.get((who, name, os.path.basename(f)[:-4]))), TINT.get(who)))) for f in files]
    ax, ay, h = anchor(dict(keyed['idle'])['f00'])
    manifest[who] = {'height': round(h * S), 'anchor': [round(WIN_L*S), round(WIN_T*S)], 'size': [round((WIN_L+WIN_R)*S), round((WIN_T+WIN_B)*S)], 'clips': {}}
    for name, folder, use, ref in clips:
        cx, cy, _ = anchor(dict(keyed[name])[ref])
        frames = []
        for i, (fid, img) in enumerate(keyed[name]):
            box = (int(round(cx - WIN_L)), int(round(cy - WIN_T)), int(round(cx + WIN_R)), int(round(cy + WIN_B)))
            out = img.crop(box).resize((round((WIN_L+WIN_R)*S), round((WIN_T+WIN_B)*S)), Image.LANCZOS)
            fn = f'{who}-{name}-{i:02d}.webp'
            out.save(os.path.join(OUT, fn), 'WEBP', quality=80, method=4)
            frames.append({'file': fn, 't': int(fid[1:]) / 30})
        manifest[who]['clips'][name] = frames
    # hand guess: rightmost solid pixel in the arm band of the idle pose (prop hand), relative to the feet anchor
    al = np.asarray(dict(keyed['idle'])['f00'])[..., 3] > 200
    band = al[int(ay - h*0.85):int(ay - h*0.55)]
    ys, xs = np.where(band)
    i = xs.argmax() if xs.size else 0
    manifest[who]['handGuess'] = [round((xs[i] - ax) * S), round((ys[i] + int(ay - h*0.85) - ay) * S)] if xs.size else [0, 0]
    print(who, 'anchor', ax, ay, 'height', h, 'hand', manifest[who]['handGuess'])
json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1)
