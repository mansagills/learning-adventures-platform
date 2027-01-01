import sys, os, glob, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from key import key
from PIL import Image
SRC = os.environ.get('BRAWL_FRAMES', 'frames')  # folder holding curie_idle/, curie_attack/, ...
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

S0 = 0.85                      # output scale
S = S0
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
# The villains (story mode). A frame name like 'ecl_idle/f00=f34' borrows a frame from another clip
# under a new time: used to end a hit clip back in the idle stance when the video never comes back upright.
VILLAINS = {
  'collector': [('idle', 'col_idle', None, 'f00'), ('attack', 'col_attack', None, 'f00'), ('hit', 'col_hit', None, 'f46')],
  'smudge':    [('idle', 'smu_idle', None, 'f00'), ('attack', 'smu_attack', None, 'f00'), ('hit', 'smu_hit', None, 'f46')],
  'pagemoth':  [('idle', 'mot_idle', None, 'f00'), ('attack', 'mot_attack', None, 'f00'), ('hit', 'mot_hit', ['f10', 'f14', 'f22', 'mot_idle/f00=f34'], 'f34')],
  'eclipse':   [('idle', 'ecl_idle', None, 'f00'), ('attack', 'ecl_attack', None, 'f00'), ('hit', 'ecl_hit', ['f14', 'f22', 'ecl_idle/f00=f34'], 'f34')],
  'rails':     [('idle', 'rai_idle', None, 'f00'), ('attack', 'rai_attack', ['f00', 'f06', 'f12', 'f18', 'f24', 'f42', 'f54'], 'f00'), ('hit', 'rai_hit', ['f14', 'f22', 'rai_idle/f00=f34'], 'f34')],
  'shortwire': [('idle', 'wir_idle', None, 'f00'), ('attack', 'wir_attack', ['f00', 'f06', 'f12', 'f18', 'f24', 'f42', 'f54'], 'f00'), ('hit', 'wir_hit', ['f14', 'f22', 'wir_idle/f00=f34'], 'f34')],
  'atom':      [('idle', 'atm_idle', None, 'f00'), ('attack', 'atm_attack', None, 'f00'), ('hit', 'atm_hit', None, 'f46')],
  'ether':     [('idle', 'eth_idle', None, 'f00'), ('attack', 'eth_attack', ['f12', 'f18', 'f24', 'f32', 'f42', 'f54'], 'f12'), ('hit', 'eth_hit', None, 'f46')],
  'specter':   [('idle', 'spc_idle', None, 'f00'), ('attack', 'spc_attack', None, 'f00'), ('hit', 'spc_hit', None, 'f46')],
}
if os.environ.get('BRAWL_VILLAINS'): CLIPS = VILLAINS
# Fliers float: the feet anchor sits this far (source px) below the lowest painted pixel.
LIFT = {'pagemoth': 110, 'ether': 60}
# Size next to the Legends, baked into the frames (the Sorceress videos frame every character the same size).
SIZE = {'collector': 1.1, 'smudge': 0.68, 'pagemoth': 0.72, 'eclipse': 1.0, 'rails': 0.95, 'shortwire': 0.92, 'atom': 1.06, 'ether': 0.95, 'specter': 0.98}
Q = int(os.environ.get('BRAWL_Q', '80'))
ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None
# Code-art repair: small boxes (source px, x0 y0 x1 y1) to wipe from single frames, e.g. a stray glyph the video model drew.
ERASE = {
  ('woods', 'hit', 'f14'): [(840, 100, 900, 150)],
  ('woods', 'hit', 'f22'): [(830, 105, 890, 155)],
  ('woods', 'hit', 'f34'): [(880, 155, 935, 205)],
  ('woods', 'hit', 'f46'): [(855, 165, 910, 215)],
  # Ruler pieces the Specter drops on the floor to its right.
  ('specter', 'hit', 'f34'): [(1010, 560, 1281, 721), (950, 645, 1010, 721)],
  ('specter', 'hit', 'f46'): [(940, 600, 1281, 721)],
}
def erase(img, boxes):
    if not boxes: return img
    a = np.asarray(img).copy()
    for x0, y0, x1, y1 in boxes: a[y0:y1, x0:x1, 3] = 0
    return Image.fromarray(a, 'RGBA')
TINT = {'einstein': (205, 140, 255), 'curie': (160, 220, 255), 'banneker': (255, 214, 120), 'johnson': (255, 196, 96), 'woods': (255, 176, 72),
        # villains: star breath, fog, smoke and dust over the green screen key out greenish
        'eclipse': (185, 150, 255), 'ether': (225, 222, 255), 'rails': (190, 180, 170), 'atom': (200, 196, 186)}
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
        if use:
            pairs = [(u.split('=')[1], f'{SRC}/{u.split("=")[0]}.png') if '=' in u else (u, f'{SRC}/{folder}/{u}.png') for u in use]
        else:
            pairs = [(os.path.basename(f)[:-4], f) for f in sorted(glob.glob(f'{SRC}/{folder}/f*.png'))]
        pairs.sort(key=lambda p: int(p[0][1:]))
        keyed[name] = [(fid, feather(tint(erase(key(f)[0], ERASE.get((who, name, fid))), TINT.get(who)))) for fid, f in pairs]
    ax, ay, h = anchor(dict(keyed['idle'])['f00'])
    lift = LIFT.get(who, 0)
    S = S0 * SIZE.get(who, 1)
    ay += lift
    h += lift
    manifest[who] = {'height': round(h * S), 'anchor': [round(WIN_L*S), round(WIN_T*S)], 'size': [round((WIN_L+WIN_R)*S), round((WIN_T+WIN_B)*S)], 'clips': {}}
    for name, folder, use, ref in clips:
        cx, cy, _ = anchor(dict(keyed[name])[ref])
        cy += lift
        frames = []
        for i, (fid, img) in enumerate(keyed[name]):
            box = (int(round(cx - WIN_L)), int(round(cy - WIN_T)), int(round(cx + WIN_R)), int(round(cy + WIN_B)))
            out = img.crop(box).resize((round((WIN_L+WIN_R)*S), round((WIN_T+WIN_B)*S)), Image.LANCZOS)
            fn = f'{who}-{name}-{i:02d}.webp'
            out.save(os.path.join(OUT, fn), 'WEBP', quality=Q, method=6)
            frames.append({'file': fn, 't': int(fid[1:]) / 30})
        manifest[who]['clips'][name] = frames
    # hand guess: rightmost solid pixel in the arm band of the idle pose (prop hand), relative to the feet anchor
    al = np.asarray(dict(keyed['idle'])['f00'])[..., 3] > 200
    band = al[int(ay - h*0.85):int(ay - h*0.55)]
    ys, xs = np.where(band)
    i = xs.argmax() if xs.size else 0
    manifest[who]['handGuess'] = [round((xs[i] - ax) * S), round((ys[i] + int(ay - h*0.85) - ay) * S)] if xs.size else [0, 0]
    # front guess for art that faces left: the leftmost solid pixel in the same band
    j = xs.argmin() if xs.size else 0
    manifest[who]['frontGuess'] = [round((xs[j] - ax) * S), round((ys[j] + int(ay - h*0.85) - ay) * S)] if xs.size else [0, 0]
    print(who, 'anchor', ax, ay, 'height', h, 'hand', manifest[who]['handGuess'])
json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1)
