import sys, numpy as np
from PIL import Image
def key(path, out=None):
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    h,w,_ = im.shape
    # sample key color from border
    border = np.concatenate([im[:8].reshape(-1,3), im[-8:].reshape(-1,3), im[:,:8].reshape(-1,3), im[:,-8:].reshape(-1,3)])
    kc = np.median(border, axis=0)
    r,g,b = im[...,0], im[...,1], im[...,2]
    ex = g - np.maximum(r,b)
    kex = kc[1] - max(kc[0], kc[2])
    a = 1 - np.clip((ex - 0.12*kex) / (0.78*kex), 0, 1)
    # unpremultiply against key
    a3 = a[...,None]
    col = (im - (1-a3)*kc) / np.maximum(a3, 1e-3)
    col = np.clip(col, 0, 255)
    # despill: cap green at max(r,b) + small
    col[...,1] = np.minimum(col[...,1], np.maximum(col[...,0], col[...,2]) + 18)
    a8 = (a*255).astype(np.uint8)
    a8[a8 < 10] = 0
    rgba = np.dstack([col.astype(np.uint8), a8])
    img = Image.fromarray(rgba, 'RGBA')
    if out: img.save(out)
    return img, kc
if __name__ == '__main__':
    img, kc = key(sys.argv[1], sys.argv[2])
    print('key', kc)
