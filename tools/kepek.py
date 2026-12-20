#!/usr/bin/env python3
"""Generatív SVG-illusztrációk minden csomóponthoz (docs/kepek/<id>.svg).
Determinisztikus: ugyanabból a tartalomból mindig ugyanaz a kép.
Futtatás: python3 tools/kepek.py   (utána: python3 build.py)
"""
import glob, math, os, random, re, zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "docs", "kepek")
W, H = 640, 360
CX, CY = W / 2, H / 2

MOTIF = {
    "szakitas": "twin", "munka-es-onertek": "constel", "penz-es-szorongas": "fog", "kapcsolati-kommunikacio": "orbit",
    "valtozas-es-bizonytalansag": "waves", "dackorszak-es-duh": "drops", "esti-szorongas": "hide", "uj-testver-erkezese": "petals",
    "nehez-beszelgetesek": "rings", "gyasz-gyerekkel": "lone",
    "testkep-es-onkep": "hide", "alvas-es-hangulat": "waves", "iskolai-nyomas": "constel", "baratsag-es-kirekesztes": "lone",
    "kepernyoido-es-figyelem": "rings", "vesztes-beletorodes": "drops", "testverfeltekenyseg": "twin", "szulo-valas-es-kapcsolat": "orbit",
    "szuloi-kimerultseg": "fog", "jo-szulo-nyomas": "constel", "fuggetlenedes": "orbit", "identitas": "petals",
    "osszehasonlitas": "twin", "hangulatingadozas": "waves", "elengedes": "drops", "kibekules": "orbit",
    "orom": "burst", "bizalom": "orbit", "felelem": "rings", "meglepetes": "pop",
    "szomorusag": "drops", "duh": "shards", "undor": "turn", "varakozas": "ember",
    "bunt": "fog", "szegyen": "hide", "bosszu": "shards", "irigyseg": "twin",
    "felteketenyseg": "twin", "lampalaz": "ember", "gyozelmi-mamor": "burst",
    "szerelem": "petals", "igazsagerzet": "balance", "megbanas": "waves",
    "magany": "lone", "kotodesi-stilusok": "constel", "megfeleles-kenyszer": "constel",
    "szeretetnyelvek": "constel", "sema": "constel", "belso-kritikus": "constel",
    "szorongas": "rings", "neheztel": "turn", "hala": "petals", "buszkeseg": "burst", "unalom": "waves",
    "remeny": "ember", "gyasz": "drops", "kiegeses": "fog", "empatia": "orbit", "megkonnyebbules": "pop",
    "csalodas": "drops", "perfekcionizmus": "constel", "hatarok": "balance", "halogatas": "waves",
    "onegyuttereze": "petals", "kivancsisag": "burst", "csodalat": "pop", "nosztalgia": "waves",
    "zavar": "hide", "tulterheltseg": "fog", "magabiztossag": "burst", "megvetes": "turn",
    "konfliktuskerules": "turn", "asszertivitas": "balance", "onertekeles": "orbit",
    "alapszuksegletek": "balance", "koragi-kotodes": "orbit", "idegrendszer": "waves", "ertekek": "constel",
    "hovatartozas": "orbit", "kontroll": "rings", "sebezhetoseg": "petals", "erzelmi-tanulas": "drops", "stresszvalasz": "shards", "elutasitas": "hide", "megallas": "waves", "szorongas-formak": "rings", "fomo": "twin", "tarsas-szorongas": "lone",
}


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(h, t, base=(248, 250, 252)):
    r, g, b = rgb(h)
    return "#%02x%02x%02x" % tuple(round(c * (1 - t) + bc * t) for c, bc in zip((r, g, b), base))


def f(x):
    return f"{x:.1f}"


def motif(kind, c, R, col):
    o = []
    if kind == "burst":
        for i in range(36):
            a = i / 36 * 2 * math.pi
            l1, l2 = 30, 60 + R.random() * 120
            o.append(f'<line x1="{f(CX+math.cos(a)*l1)}" y1="{f(CY+math.sin(a)*l1)}" x2="{f(CX+math.cos(a)*l2)}" y2="{f(CY+math.sin(a)*l2)}" stroke="{col}" stroke-width="{f(1+R.random()*2.5)}" stroke-linecap="round" opacity="{f(.35+R.random()*.5)}"/>')
        o.append(f'<circle cx="{CX}" cy="{CY}" r="26" fill="{col}"/><circle cx="{CX-8}" cy="{CY-8}" r="7" fill="#fff" opacity=".8"/>')
    elif kind == "pop":
        for r in (40, 70, 105):
            o.append(f'<circle cx="{CX}" cy="{CY}" r="{r}" fill="none" stroke="{col}" stroke-width="2" opacity="{f(1.1-r/130)}" stroke-dasharray="3 9"/>')
        for i in range(10):
            a = i / 10 * 2 * math.pi
            o.append(f'<circle cx="{f(CX+math.cos(a)*120)}" cy="{f(CY+math.sin(a)*120)}" r="{f(3+R.random()*5)}" fill="{col}" opacity=".75"/>')
        o.append(f'<circle cx="{CX}" cy="{CY}" r="20" fill="{col}"/>')
    elif kind == "orbit":
        o.append(f'<circle cx="{CX-34}" cy="{CY}" r="62" fill="{col}" opacity=".22"/><circle cx="{CX+34}" cy="{CY}" r="62" fill="{col}" opacity=".22"/>')
        o.append(f'<circle cx="{CX-34}" cy="{CY}" r="62" fill="none" stroke="{col}" stroke-width="2"/><circle cx="{CX+34}" cy="{CY}" r="62" fill="none" stroke="{col}" stroke-width="2"/>')
        o.append(f'<circle cx="{CX}" cy="{CY}" r="9" fill="{col}"/>')
    elif kind == "rings":
        for i, r in enumerate((14, 28, 46, 70, 100, 136)):
            o.append(f'<circle cx="{CX}" cy="{CY}" r="{r}" fill="none" stroke="{col}" stroke-width="{f(2.4-i*.3)}" opacity="{f(.95-i*.13)}"/>')
        o.append(f'<circle cx="{CX}" cy="{CY}" r="6" fill="{col}"/>')
    elif kind == "drops":
        for i in range(14):
            x, y, s = 60 + R.random() * (W - 120), 30 + R.random() * 200, 7 + R.random() * 12
            o.append(f'<path d="M{f(x)} {f(y-s*2)} C{f(x+s)} {f(y-s*.5)} {f(x+s)} {f(y+s)} {f(x)} {f(y+s)} C{f(x-s)} {f(y+s)} {f(x-s)} {f(y-s*.5)} {f(x)} {f(y-s*2)}Z" fill="{col}" opacity="{f(.3+R.random()*.55)}"/>')
        for k in range(3):
            o.append(f'<ellipse cx="{CX}" cy="{H-50+k*0}" rx="{60+k*55}" ry="{9+k*5}" fill="none" stroke="{col}" stroke-width="1.6" opacity="{f(.7-k*.2)}"/>')
    elif kind == "shards":
        for i in range(22):
            a = R.random() * 2 * math.pi
            l, w = 70 + R.random() * 110, .08 + R.random() * .12
            p = [(CX + math.cos(a - w) * 18, CY + math.sin(a - w) * 18), (CX + math.cos(a) * l, CY + math.sin(a) * l), (CX + math.cos(a + w) * 18, CY + math.sin(a + w) * 18)]
            o.append(f'<polygon points="{" ".join(f(x)+","+f(y) for x,y in p)}" fill="{col}" opacity="{f(.4+R.random()*.5)}"/>')
        o.append(f'<circle cx="{CX}" cy="{CY}" r="20" fill="{col}"/>')
    elif kind == "turn":
        for i in range(5):
            o.append(f'<path d="M{CX-130} {CY+40-i*20} C{CX-60} {CY-60-i*10} {CX+20} {CY+90-i*10} {CX+130} {CY-40+i*20}" fill="none" stroke="{col}" stroke-width="{f(3-i*.4)}" opacity="{f(.9-i*.15)}" stroke-linecap="round"/>')
        o.append(f'<circle cx="{CX+95}" cy="{CY-30}" r="14" fill="{col}" opacity=".8"/>')
    elif kind == "ember":
        for i in range(44):
            x = CX + R.gauss(0, 90)
            y = H - 30 - (R.random() ** 1.6) * (H - 60)
            o.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(1.5+R.random()*4.5)}" fill="{col}" opacity="{f(.25+R.random()*.6)}"/>')
        o.append(f'<path d="M{CX} {CY+90} C{CX-40} {CY+20} {CX-12} {CY-10} {CX} {CY-70} C{CX+12} {CY-10} {CX+40} {CY+20} {CX} {CY+90}Z" fill="{col}" opacity=".85"/>')
    elif kind in ("fog", "hide"):
        for i in range(9):
            x, y, r = CX + R.gauss(0, 85), CY + R.gauss(0, 45), 45 + R.random() * 65
            o.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{col}" opacity="{f(.10+R.random()*.14)}"/>')
        r = 22 if kind == "hide" else 30
        o.append(f'<circle cx="{CX+(50 if kind=="hide" else 0)}" cy="{CY+(25 if kind=="hide" else 40)}" r="{r}" fill="{col}"/>')
        o.append(f'<circle cx="{CX+(50 if kind=="hide" else 0)-7}" cy="{CY+(25 if kind=="hide" else 40)-7}" r="5" fill="#fff" opacity=".7"/>')
    elif kind == "twin":
        a, b, c3 = (CX - 120, CY + 10), (CX + 40, CY - 10), (CX + 130, CY - 55)
        o.append(f'<line x1="{a[0]}" y1="{a[1]}" x2="{b[0]}" y2="{b[1]}" stroke="{col}" stroke-width="3" opacity=".7"/>')
        o.append(f'<line x1="{b[0]}" y1="{b[1]}" x2="{c3[0]}" y2="{c3[1]}" stroke="{col}" stroke-width="2" stroke-dasharray="5 7" opacity=".6"/>')
        for (x, y), r in ((a, 24), (b, 24), (c3, 15)):
            o.append(f'<circle cx="{x}" cy="{y}" r="{r*2.2}" fill="{col}" opacity=".14"/><circle cx="{x}" cy="{y}" r="{r}" fill="{col}"/><circle cx="{x-r*.3}" cy="{y-r*.3}" r="{r*.22}" fill="#fff" opacity=".8"/>')
    elif kind == "petals":
        for i in range(8):
            a = i / 8 * 360
            o.append(f'<ellipse cx="{CX}" cy="{CY-52}" rx="26" ry="58" fill="{col}" opacity=".33" transform="rotate({a} {CX} {CY})"/>')
        for i in range(8):
            a = i / 8 * 360 + 22
            o.append(f'<ellipse cx="{CX}" cy="{CY-34}" rx="17" ry="40" fill="{col}" opacity=".5" transform="rotate({a} {CX} {CY})"/>')
        o.append(f'<circle cx="{CX}" cy="{CY}" r="14" fill="{col}"/>')
    elif kind == "balance":
        o.append(f'<line x1="{CX-130}" y1="{CY-20}" x2="{CX+130}" y2="{CY-20}" stroke="{col}" stroke-width="4" stroke-linecap="round"/><line x1="{CX}" y1="{CY-20}" x2="{CX}" y2="{CY+100}" stroke="{col}" stroke-width="4"/>')
        for x in (CX - 130, CX + 130):
            o.append(f'<path d="M{x-45} {CY+25} L{x+45} {CY+25} A45 45 0 0 1 {x-45} {CY+25}Z" fill="{col}" opacity=".45"/><line x1="{x}" y1="{CY-20}" x2="{x-45}" y2="{CY+25}" stroke="{col}" stroke-width="2"/><line x1="{x}" y1="{CY-20}" x2="{x+45}" y2="{CY+25}" stroke="{col}" stroke-width="2"/>')
        o.append(f'<circle cx="{CX}" cy="{CY-20}" r="10" fill="{col}"/>')
    elif kind == "waves":
        for i in range(7):
            y0 = 120 + i * 24
            pts = " ".join(f"{x},{f(y0+math.sin(x/45+i*.8)*(10+i))}" for x in range(0, W + 1, 16))
            o.append(f'<polyline points="{pts}" fill="none" stroke="{col}" stroke-width="2.2" opacity="{f(.85-i*.1)}" stroke-linecap="round"/>')
    elif kind == "lone":
        for i in range(8):
            x, y, r = R.random() * W, R.random() * H, 20 + R.random() * 50
            o.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{col}" opacity="{f(.05+R.random()*.08)}"/>')
        o.append(f'<circle cx="{CX}" cy="{CY}" r="70" fill="{col}" opacity=".12"/><circle cx="{CX}" cy="{CY}" r="22" fill="{col}"/><circle cx="{CX-7}" cy="{CY-7}" r="5" fill="#fff" opacity=".8"/>')
        o.append(f'<circle cx="{CX}" cy="{CY}" r="104" fill="none" stroke="{col}" stroke-width="1.2" stroke-dasharray="2 8" opacity=".6"/>')
    elif kind == "constel":
        pts = [(CX + R.gauss(0, 120), CY + R.gauss(0, 60)) for _ in range(9)]
        pts = [(min(max(x, 40), W - 40), min(max(y, 40), H - 40)) for x, y in pts]
        pts.sort()
        for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
            o.append(f'<line x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}" stroke="{col}" stroke-width="1.6" opacity=".6"/>')
        for k, (x, y) in enumerate(pts):
            r = 7 + (k % 3) * 4
            o.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{r*2.6}" fill="{col}" opacity=".12"/><circle cx="{f(x)}" cy="{f(y)}" r="{r}" fill="{col}"/><circle cx="{f(x-r*.3)}" cy="{f(y-r*.3)}" r="{f(r*.22)}" fill="#fff" opacity=".85"/>')
    return "".join(o)


def render(id_, cim, szin, kind):
    R = random.Random(zlib.crc32(id_.encode()))
    bg1, bg2 = mix(szin, .92), mix(szin, .80)
    dust = "".join(
        f'<circle cx="{f(R.random()*W)}" cy="{f(R.random()*H)}" r="{f(.6+R.random()*1.6)}" fill="{szin}" opacity="{f(.1+R.random()*.3)}"/>'
        for _ in range(60))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="{cim}">'
            f'<defs><radialGradient id="g" cx="50%" cy="50%" r="75%"><stop offset="0" stop-color="{bg1}"/><stop offset="1" stop-color="{bg2}"/></radialGradient></defs>'
            f'<rect width="{W}" height="{H}" fill="url(#g)"/>{dust}{motif(kind, None, R, szin)}</svg>')


def main():
    os.makedirs(OUT, exist_ok=True)
    n = 0
    for p in sorted(glob.glob(os.path.join(ROOT, "tartalom", "0[1234]-*", "*.md"))):
        t = open(p, encoding="utf-8").read()
        id_ = re.search(r"^id: (.+)$", t, re.M).group(1)
        cim = re.search(r"^cim: (.+)$", t, re.M).group(1)
        szin = re.search(r'^szin: "(#[0-9A-Fa-f]{6})"', t, re.M).group(1)
        open(os.path.join(OUT, id_ + ".svg"), "w", encoding="utf-8").write(render(id_, cim, szin, MOTIF[id_]))
        t2 = re.sub(r'^kep: .*$', f'kep: "kepek/{id_}.svg"', t, flags=re.M)
        if t2 != t:
            open(p, "w", encoding="utf-8").write(t2)
        n += 1
    print(n, "kép -> docs/kepek/")


if __name__ == "__main__":
    main()
