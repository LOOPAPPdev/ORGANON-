"""Build organon-wordmark.svg from the original glyph outlines of the Canva PDF.

Usage: pdftocairo -svg page2.pdf page2.svg && python3 outline.py page2.svg
The PDF is not stored here: it embeds a subset of a licensed font.
"""
import re
import sys
from pathlib import Path

svg = Path(sys.argv[1]).read_text()
glyphs = {i: (re.search(r'<path d="([^"]+)"', body) or [None, ""])[1]
          for i, body in re.findall(r'<g id="(glyph-[\d-]+)">(.*?)</g>', svg, re.S)}

segments, points = [], []
for gid, x, y in re.findall(r'<use xlink:href="#(glyph-[\d-]+)" x="([\d.]+)" y="([\d.]+)"/>', svg):
    cur = None
    for cmd, args in re.findall(r"([MLCZ])([^MLCZ]*)", glyphs[gid]):
        n = [float(v) for v in args.split()]
        pts = [(n[i] + float(x), n[i + 1] + float(y)) for i in range(0, len(n), 2)]
        segments.append((cmd, pts))
        if cmd == "C":
            p = [cur, *pts]
            for k in range(33):
                t = k / 32
                w = ((1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3)
                points.append(tuple(sum(a * q[axis] for a, q in zip(w, p)) for axis in (0, 1)))
        else:
            points += pts
        if pts:
            cur = pts[-1]

# pdftocairo repeats the start point after Z: drop moves that draw nothing
segments = [s for s, nxt in zip(segments, [*segments[1:], ("M", [])]) if not (s[0] == "M" and nxt[0] == "M")]

x0, y0 = (min(p[a] for p in points) for a in (0, 1))
x1, y1 = (max(p[a] for p in points) for a in (0, 1))
fmt = lambda v: f"{v:.2f}".rstrip("0").rstrip(".")
d = "".join(c + " ".join(f"{fmt(px - x0)} {fmt(py - y0)}" for px, py in pts) for c, pts in segments)
out = Path(__file__).parent.parent / "organon-wordmark.svg"
out.write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {fmt(x1 - x0)} {fmt(y1 - y0)}" fill="#6C6C6C" role="img">'
    f'<title>ÓRGANON</title><path fill-rule="nonzero" d="{d}"/></svg>\n')
print(fmt(x1 - x0), fmt(y1 - y0), sum(c == "M" for c, _ in segments), "contours", out.stat().st_size, "bytes")
