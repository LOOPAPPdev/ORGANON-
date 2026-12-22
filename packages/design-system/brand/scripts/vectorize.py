"""Vetoriza o wordmark oficial ÓRGANON (PNG do Canva, canal alfa) em um SVG de uma cor.
Uso: python3 vectorize.py <pasta-do-potracer>   (pip install --target <pasta> potracer pillow numpy)"""
import os, sys
sys.path.insert(0, sys.argv[1] if len(sys.argv) > 1 else '.')
import numpy as np
import potrace
from PIL import Image, ImageFilter

B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + '/'
UP = 8  # amplia antes de traçar: curvas mais suaves que a grade de pixels
im = Image.open(B + 'organon-wordmark.png').getchannel('A')
w, h = im.size
mask = np.asarray(im.resize((w * UP, h * UP), Image.BICUBIC).filter(ImageFilter.GaussianBlur(UP * 0.6))) > 127
ys, xs = np.where(mask)
x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
curves = potrace.Bitmap(~mask[y0:y1, x0:x1]).trace(turdsize=UP * UP * 4, alphamax=1.05, opticurve=True, opttolerance=2.5)
n = lambda v: f'{v / UP:.1f}'.rstrip('0').rstrip('.')
f = lambda p: f'{n(p.x)} {n(p.y)}'
d = ''
for c in curves:
    d += 'M' + f(c.start_point)
    for s in c.segments:
        d += f'L{f(s.c)}L{f(s.end_point)}' if s.is_corner else f'C{f(s.c1)} {f(s.c2)} {f(s.end_point)}'
    d += 'Z'
W, H = (x1 - x0) / UP, (y1 - y0) / UP
open(B + 'organon-wordmark.svg', 'w').write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:g} {H:g}" fill="#6C6C6C" role="img"><title>ÓRGANON</title><path fill-rule="evenodd" d="{d}"/></svg>\n')
print('viewBox', W, H, 'offset', x0 / UP, y0 / UP, 'contornos', len(curves), 'bytes', len(d))
