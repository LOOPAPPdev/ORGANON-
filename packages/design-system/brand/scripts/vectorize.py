"""Vetoriza os PNG oficiais da marca (potrace). Uso: python3 vectorize.py <pasta-do-potracer>"""
import sys, numpy as np
sys.path.insert(0, sys.argv[1] if len(sys.argv) > 1 else '.')  # pasta com o pacote potracer (pip install --target <pasta> potracer)
import potrace
from PIL import Image, ImageFilter
import os
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + '/'

def path_d(mask, scale=1.0):
    bm = potrace.Bitmap(~mask)
    plist = bm.trace(turdsize=4, alphamax=1.0, opticurve=True, opttolerance=0.2)
    parts=[]
    f=lambda p: f'{p.x*scale:.2f} {p.y*scale:.2f}'
    for curve in plist:
        parts.append('M'+f(curve.start_point))
        for s in curve.segments:
            if s.is_corner: parts.append('L'+f(s.c)+'L'+f(s.end_point))
            else: parts.append('C'+f(s.c1)+' '+f(s.c2)+' '+f(s.end_point))
        parts.append('Z')
    return ''.join(parts)

def lum(a): return (0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2])/255

def build(name, fgcolor, bgcolor, hicolor):
    im=np.asarray(Image.open(B+name+'.png').convert('RGB')).astype(float)
    h,w,_=im.shape; L=lum(im)
    Lb, Lf, Lh = [lum(np.array([[c]],dtype=float))[0,0] for c in (bgcolor,fgcolor,hicolor)]
    # hi = white square (brightest); fg = wordmark (mid)
    hi = L > (Lf+Lh)/2 + (Lh-Lf)*0.25 if Lh>Lf else L < (Lf+Lh)/2
    hi_img=Image.fromarray((hi*255).astype('uint8')).filter(ImageFilter.MaxFilter(7))
    near_hi=np.asarray(hi_img)>0
    fg = (np.abs(L-Lb) > abs(Lf-Lb)/2) & ~near_hi & (L < (Lf+Lh)/2 if Lh>Lf else True)
    hex_=lambda c:'#%02X%02X%02X'%c
    # Cantos: região clara ligada à borda (fundo do PNG), não faz parte da marca -> transparente.
    from PIL import ImageDraw
    lim=Image.fromarray(((L > (Lb+Lh)/2)*255).astype('uint8'))
    for xy in [(0,0),(w-1,0),(0,h-1),(w-1,h-1)]:
        if lim.getpixel(xy)==255: ImageDraw.floodfill(lim, xy, 128)
    corners=np.asarray(lim)==128
    bar=~corners
    hi=hi & ~corners
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img"><title>ÓRGANON</title>'
    svg+=f'<path fill="{hex_(bgcolor)}" fill-rule="evenodd" d="{path_d(bar)}"/>'
    if fg.any(): svg+=f'<path fill="{hex_(fgcolor)}" fill-rule="evenodd" d="{path_d(fg)}"/>'
    svg+=f'<path fill="{hex_(hicolor)}" fill-rule="evenodd" d="{path_d(hi)}"/></svg>\n'
    return svg,(w,h)

jobs={'organon-lockup-blue':((0xA3,0xBE,0xDC),(0x2A,0x65,0xB1),(0xFB,0xF9,0xFA)),
      'organon-symbol-blue':((0xA3,0xBE,0xDC),(0x2A,0x65,0xB1),(0xFB,0xF9,0xFA)),
      'organon-lockup-black':((0x92,0x92,0x92),(0,0,0),(0xFF,0xFF,0xFF)),
      'organon-symbol-black':((0x92,0x92,0x92),(0,0,0),(0xFF,0xFF,0xFF))}
for n,(fg,bg,hi) in jobs.items():
    svg,size=build(n,fg,bg,hi); open(B+n+'.svg','w').write(svg); print(n,size,len(svg))
