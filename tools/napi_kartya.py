#!/usr/bin/env python3
"""Napi kártya: a "mai csillag" megosztható képe (1080x1350 PNG), szerveroldalon.

Használat:
  python3 tools/napi_kartya.py                 # a mai nap kártyája, csak átnézett (felulvizsgalt/kesz) csomópontokból
  python3 tools/napi_kartya.py --engedd-vazlat # előnézet: vázlat állapotúakból is (NEM közzétételre)
  python3 tools/napi_kartya.py --datum 2026-12-25
Kimenet: docs/napi/kartya-YYYY-MM-DD.png, legfrissebb.png, legfrissebb.json és legfrissebb.txt (képaláírás hashtagekkel)
Függőség: pip install pillow fonttools brotli (a betűtípusokat a docs/fonts woff2 fájlokból alakítja át)
A kiválasztás ugyanaz, mint az oldalon a "A mai csillag" gombnál (rendezett azonosítók, lépésköz 7+), amikor az összes csomópont szóba jön.
"""
import argparse, datetime, glob, io, json, math, os, re, sys
import yaml
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RETEG = {"erzes": "ÉRZÉS", "jelenseg": "JELENSÉG", "minta": "MINTA", "gyoker": "GYÖKÉR"}
W, H = 1080, 1350


def betu(nev, meret, cache={}):
    k = (nev, meret)
    if k not in cache:
        t = TTFont(os.path.join(ROOT, "docs", "fonts", nev))
        t.flavor = None
        b = io.BytesIO(); t.save(b); b.seek(0)
        cache[k] = ImageFont.truetype(b, meret)
    return cache[k]


EXT = set("őűŐŰ")  # a latin részhalmazban nincs meg; a latin-ext fájlból jönnek


class Betu:
    """Két fájl (latin + latin-ext) egy betűtípusként."""
    def __init__(self, alap, meret):
        self.a = betu(f"{alap}.woff2", meret); self.b = betu(alap.replace("-latin-", "-latin-ext-") + ".woff2", meret)

    def futasok(self, t):
        out = []
        for ch in t:
            f = self.b if ch in EXT else self.a
            if out and out[-1][0] is f: out[-1][1] += ch
            else: out.append([f, ch])
        return out

    def hossz(self, d, t): return sum(d.textlength(x, font=f) for f, x in self.futasok(t))

    def ir(self, d, xy, t, fill):
        x, y = xy
        for f, x_t in self.futasok(t):
            d.text((x, y), x_t, font=f, fill=fill); x += d.textlength(x_t, font=f)


def hex2rgb(h): h = h.lstrip("#"); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))


def tordel(d, szoveg, font, szel, max_sor=None):
    sorok, sor = [], ""
    for szo in szoveg.split():
        proba = f"{sor} {szo}".strip()
        if font.hossz(d, proba) > szel and sor:
            sorok.append(sor); sor = szo
        else:
            sor = proba
    if sor: sorok.append(sor)
    if max_sor and len(sorok) > max_sor:
        sorok = sorok[:max_sor]; sorok[-1] = re.sub(r"[\s,.;:]*\S*$", "", sorok[-1]) + "…"
    return sorok


def csomopontok():
    out = {}
    for p in sorted(glob.glob(os.path.join(ROOT, "tartalom", "0[1234]-*", "*.md"))):
        t = open(p, encoding="utf-8").read()
        m = re.match(r"^---\n(.*?)\n---\n(.*)$", t, re.S)
        fm = yaml.safe_load(m.group(1)); body = m.group(2)
        szek = {}
        for blk in re.split(r"^## ", body, flags=re.M)[1:]:
            fej, _, tor = blk.partition("\n"); szek[fej.strip()] = tor.strip()
        fm["tedd"] = szek.get("Mit lehet vele kezdeni?", ""); fm["mi"] = szek.get("Mi ez?", "")
        out[fm["id"]] = fm
    return out


def mai_csillag(nodes, datum, engedd_vazlat):
    ids = sorted(nodes)               # ugyanaz a sorrend, mint az oldalon
    n = len(ids)
    nap = (datum - datetime.date(1970, 1, 1)).days
    st = 7
    while math.gcd(st, n) != 1: st += 1
    # az oldalon az i-edik napi jelölt (nap*st)%n; ha az nem engedélyezett, a következő engedélyezettre lépünk
    for lep in range(n):
        i = ids[(nap * st + lep) % n]
        if engedd_vazlat or nodes[i].get("allapot") in ("felulvizsgalt", "kesz"):
            return nodes[i]
    return None


def rajz(n):
    img = Image.new("RGB", (W, H), "#f8fafc"); px = img.load()
    for y in range(H):                                   # átmenet #f8fafc -> #e2e8f0
        t = y / H; c = tuple(round(a + (b - a) * t) for a, b in zip((248, 250, 252), (226, 232, 240)))
        for x in range(W): px[x, y] = c
    szin = hex2rgb(n["szin"])
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); gp = glow.load(); cx, cy, R = int(W * .85), int(H * .12), 520
    for y in range(max(0, cy - R), min(H, cy + R)):
        for x in range(max(0, cx - R), min(W, cx + R)):
            d = math.hypot(x - cx, y - cy)
            if d < R: gp[x, y] = (*szin, int(90 * (1 - d / R)))
    img = Image.alpha_composite(img.convert("RGBA"), glow).convert("RGB")
    d = ImageDraw.Draw(img)
    d.rectangle([80, 96, 200, 104], fill=szin)
    Betu("inter-latin-600-normal",30).ir(d, (80, 130), RETEG[n["reteg"]], "#64748b")
    y = 230
    for s in tordel(d, n["cim"], Betu("cardo-latin-700-normal",84), W - 160, 3):
        Betu("cardo-latin-700-normal",84).ir(d, (80, y), s, "#0f172a"); y += 96
    y += 30
    for s in tordel(d, "„" + n["megfogo"] + "”", Betu("cardo-latin-400-italic",44), W - 160, 4):
        Betu("cardo-latin-400-italic",44).ir(d, (80, y), s, "#334155"); y += 58
    Betu("inter-latin-600-normal",30).ir(d, (80, y + 60), "MIT LEHET VELE KEZDENI?", "#0F5C4A")
    y += 120
    for s in tordel(d, n["tedd"] or n["mi"], Betu("inter-latin-400-normal",38), W - 160, 8):
        Betu("inter-latin-400-normal",38).ir(d, (80, y), s, "#1e293b"); y += 56
    Betu("inter-latin-400-normal",26).ir(d, (80, H - 150), "Ez ismeretterjesztés, nem diagnózis. Ha nehéz: Lelki Elsősegély 116-123", "#475569")
    Betu("cardo-latin-700-normal",34).ir(d, (80, H - 105), "Belső térkép", "#1e3a8a")
    return img


HASH = {"erzes": ["érzelmek", "érzelmiintelligencia"], "jelenseg": ["lelkiegészség", "önismeret"],
        "minta": ["önismeret", "mintázatok"], "gyoker": ["önismeret", "lelkigyökerek"]}


def kepalairas(n, datum):
    """Magyar képaláírás a kártyához: megfogó, kipróbálható lépés, figyelmeztetés, hashtagek. A szerkesztő még átnézi."""
    cimke = re.sub(r"[^0-9a-záéíóöőúüű]", "", n["cim"].lower())
    tagek = ["#" + t for t in ["belsotérkép".replace("é", "e"), cimke] + HASH[n["reteg"]] + ["pszichológia", "mentálhigiénia"]]
    return (f"{n['cim']}\n\n„{n['megfogo']}”\n\nMit lehet vele kezdeni?\n{n['tedd'] or n['mi']}\n\n"
            "Ez ismeretterjesztés, nem diagnózis. Ha tartósan nehéz, kérj szakmai segítséget. "
            "Lelki Elsősegély: 116-123, Kék Vonal (gyerekeknek, fiataloknak, szülőknek): 116-111, veszélyben: 112.\n\n"
            + " ".join(dict.fromkeys(tagek)) + "\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--datum"); ap.add_argument("--engedd-vazlat", action="store_true")
    a = ap.parse_args()
    datum = datetime.date.fromisoformat(a.datum) if a.datum else datetime.date.today()
    nodes = csomopontok()
    n = mai_csillag(nodes, datum, a.engedd_vazlat)
    if not n:
        sys.exit("Nincs közzétehető (felulvizsgalt/kesz) csomópont. Előnézethez: --engedd-vazlat")
    ki = os.path.join(ROOT, "docs", "napi"); os.makedirs(ki, exist_ok=True)
    kep = rajz(n)
    kep.save(os.path.join(ki, f"kartya-{datum}.png")); kep.save(os.path.join(ki, "legfrissebb.png"))
    open(os.path.join(ki, "legfrissebb.txt"), "w", encoding="utf-8").write(kepalairas(n, datum))
    json.dump({"datum": str(datum), "id": n["id"], "cim": n["cim"], "allapot": n.get("allapot")}, open(os.path.join(ki, "legfrissebb.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print(f"{datum}: {n['cim']} ({n.get('allapot')}) -> docs/napi/kartya-{datum}.png")


if __name__ == "__main__":
    main()
