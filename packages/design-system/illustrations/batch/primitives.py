"""Primitivas do estilo ORGANON de ilustração (colagem plana, viewBox 96, paleta fechada).
Cada função devolve uma lista de elementos SVG (strings). Sem texto, gradiente, imagem ou script."""
R, B, N, K, Y, G, W = '#E2452F', '#2F55C9', '#1B1E6B', '#111111', '#F2C230', '#3E7A4A', '#FFFFFF'


def f(v):
    return ('%.1f' % v).rstrip('0').rstrip('.')


def rect(x, y, w, h, c, rx=0):
    return [f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}"{f" rx=\"{f(rx)}\"" if rx else ""} fill="{c}"/>']


def circ(cx, cy, r, c):
    return [f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="{c}"/>']


def path(d, c):
    return [f'<path d="{d}" fill="{c}"/>']


def stroke(d, c, w=6):
    return [f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{f(w)}"/>']


def poly(pts, c):
    return [f'<polygon points="{" ".join(f"{f(x)},{f(y)}" for x, y in pts)}" fill="{c}"/>']


def frame(c, m=12):
    return rect(m, m, 96 - 2 * m, 96 - 2 * m, c)


def ground(c=K, y=84, x=8, w=80):
    return rect(x, y, w, 4, c)


def house(x, y, w, h, wall, roof, door=None, win=None):
    """Casa: telhado triangular + corpo; (x,y) = canto superior do corpo."""
    out = poly([(x - 4, y), (x + w / 2, y - h * 0.55), (x + w + 4, y)], roof) + rect(x, y, w, h, wall)
    if door:
        out += rect(x + w / 2 - w * 0.13, y + h * 0.45, w * 0.26, h * 0.55, door)
    if win:
        out += rect(x + w * 0.12, y + h * 0.2, w * 0.2, h * 0.22, win)
    return out


def building(x, y, w, h, c, win=W, cols=3, rows=4):
    out = rect(x, y, w, h, c)
    gw, gh = w / (cols * 2 + 1), h / (rows * 2 + 1)
    for r in range(rows):
        for k in range(cols):
            out += rect(x + gw * (2 * k + 1), y + gh * (2 * r + 1), gw, gh, win)
    return out


def temple(x, y, w, h, body=W, roof=W, col=B, ncol=4, base=None):
    """Fachada clássica: frontão, colunas, base."""
    out = poly([(x - 2, y + 10), (x + w / 2, y), (x + w + 2, y + 10)], roof)
    out += rect(x - 2, y + 10, w + 4, 4, body)
    cw = w / (ncol * 2 - 1)
    for i in range(ncol):
        out += rect(x + i * 2 * cw, y + 16, cw, h - 22, col)
    out += rect(x - 4, y + h - 6, w + 8, 6, base or body)
    return out


def person(cx, top, s, head, body):
    """Figura de blocos, sem rosto. top = topo da cabeça; s = escala (1 ≈ 60 px de altura)."""
    r = 9 * s
    return circ(cx, top + r, r, head) + path(
        f'M{f(cx - 15 * s)} {f(top + 60 * s)}V{f(top + 36 * s)}a{f(15 * s)} {f(13 * s)} 0 0 1 {f(30 * s)} 0V{f(top + 60 * s)}z', body)


def bust(cx, top, s, head, body):
    r = 12 * s
    return circ(cx, top + r, r, head) + path(
        f'M{f(cx - 26 * s)} {f(top + 62 * s)}a{f(26 * s)} {f(30 * s)} 0 0 1 {f(52 * s)} 0z', body)


def heart(cx, cy, s, c):
    return path(f'M{f(cx)} {f(cy + 22 * s)}C{f(cx - 30 * s)} {f(cy)} {f(cx - 22 * s)} {f(cy - 22 * s)} {f(cx)} {f(cy - 10 * s)}'
                f'C{f(cx + 22 * s)} {f(cy - 22 * s)} {f(cx + 30 * s)} {f(cy)} {f(cx)} {f(cy + 22 * s)}z', c)


def drop(cx, cy, s, c):
    return path(f'M{f(cx)} {f(cy - 20 * s)}C{f(cx + 14 * s)} {f(cy - 2 * s)} {f(cx + 14 * s)} {f(cy + 4 * s)} {f(cx + 14 * s)} {f(cy + 6 * s)}'
                f'a{f(14 * s)} {f(14 * s)} 0 0 1 {f(-28 * s)} 0c0-2 0-8 {f(14 * s)} {f(-26 * s)}z', c)


def coin(cx, cy, r, c, mark=W):
    return circ(cx, cy, r, c) + rect(cx - r * 0.12, cy - r * 0.6, r * 0.24, r * 1.2, mark) + rect(cx - r * 0.42, cy - r * 0.12, r * 0.84, r * 0.24, mark)


def sun(cx, cy, r, c, rays=None, n=8):
    out = []
    if rays:
        import math
        for i in range(n):
            a = i * 2 * math.pi / n
            x1, y1 = cx + math.cos(a) * r * 1.35, cy + math.sin(a) * r * 1.35
            x2, y2 = cx + math.cos(a) * r * 1.9, cy + math.sin(a) * r * 1.9
            out += stroke(f'M{f(x1)} {f(y1)}L{f(x2)} {f(y2)}', rays, 4)
    return out + circ(cx, cy, r, c)


def waves(y, c, n=2, x0=10, x1=86, gap=9):
    out = []
    for i in range(n):
        yy = y + i * gap
        out += stroke(f'M{x0} {f(yy)}q9.5-6 19 0t19 0t19 0t19 0', c, 4)
    return out


def tree(cx, base, s, crown, trunk):
    return rect(cx - 4 * s, base - 26 * s, 8 * s, 26 * s, trunk) + circ(cx, base - 36 * s, 20 * s, crown)


def pine(cx, base, s, c):
    return poly([(cx, base - 46 * s), (cx + 16 * s, base), (cx - 16 * s, base)], c)


def lungs(cx, cy, c, trachea=None):
    out = path(f'M{f(cx - 4)} {f(cy - 18)}c-14 0-22 14-22 30 0 10 4 14 10 14 8 0 12-6 12-14z', c)
    out += path(f'M{f(cx + 4)} {f(cy - 18)}c14 0 22 14 22 30 0 10-4 14-10 14-8 0-12-6-12-14z', c)
    if trachea:
        out += rect(cx - 2.5, cy - 30, 5, 22, trachea)
    return out


def brain(cx, cy, a, b):
    return path(f'M{f(cx)} {f(cy - 22)}c-14-6-30 2-30 16-8 4-8 18 2 22 4 8 16 8 28 2z', a) + path(
        f'M{f(cx)} {f(cy - 22)}c14-6 30 2 30 16 8 4 8 18-2 22-4 8-16 8-28 2z', b)


def book(x, y, w, h, c, page=W):
    return rect(x, y, w, h, c) + rect(x + w * 0.12, y + h * 0.1, w * 0.76, h * 0.12, page)


def arrow(x1, y1, x2, y2, c, w=8):
    import math
    a = math.atan2(y2 - y1, x2 - x1)
    hx, hy = x2 - math.cos(a) * 12, y2 - math.sin(a) * 12
    p1 = (hx + math.cos(a + math.pi / 2) * 10, hy + math.sin(a + math.pi / 2) * 10)
    p2 = (hx + math.cos(a - math.pi / 2) * 10, hy + math.sin(a - math.pi / 2) * 10)
    return stroke(f'M{f(x1)} {f(y1)}L{f(hx)} {f(hy)}', c, w) + poly([(x2, y2), p1, p2], c)


def vehicle(x, y, w, body, win=W, wheel=K):
    """Veículo de perfil (carro/ônibus): corpo, janelas, rodas. y = topo."""
    h = 22
    return rect(x, y, w, h, body, 4) + rect(x + 5, y + 4, w * 0.3, 8, win) + rect(x + 10 + w * 0.3, y + 4, w * 0.3, 8, win) + \
        circ(x + w * 0.22, y + h + 2, 6, wheel) + circ(x + w * 0.78, y + h + 2, 6, wheel)


def brazil(c, accent=None, s=1.0, dx=0, dy=0):
    """Silhueta simplificada do Brasil (sem precisão cartográfica)."""
    pts = [(30, 18), (46, 14), (58, 20), (72, 24), (86, 34), (84, 44), (74, 50), (70, 62), (62, 70), (52, 80),
           (44, 86), (40, 78), (44, 70), (36, 62), (28, 60), (24, 52), (14, 48), (12, 38), (20, 30)]
    out = poly([(dx + 48 + (x - 48) * s, dy + 50 + (y - 50) * s) for x, y in pts], c)
    if accent:
        out += circ(dx + 48 + (58 - 48) * s, dy + 50 + (54 - 50) * s, 4 * s, accent)
    return out


def state(pts, c, accent=None):
    out = poly(pts, c)
    if accent:
        cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
        out += circ(cx, cy, 4, accent)
    return out
