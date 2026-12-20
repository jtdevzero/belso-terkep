#!/usr/bin/env python3
"""A tartalom/ jegyzeteiből docs/terkep.json és docs/data.js készül.

Használat: python3 build.py
Hibával áll le, ha törött link, árva csomópont vagy ismeretlen check-in hivatkozás van.
"""
import glob, json, os, re, sys, zlib
import yaml

ROOT = os.path.dirname(os.path.abspath(__file__))
TARTALOM = os.path.join(ROOT, "tartalom")
WEB = os.path.join(ROOT, "docs")
W, H = 2400, 1000
SZEKCIOK = {
    "Mi ez?": "mi", "A testben": "test", "A viselkedésben": "viselkedes",
    "Mit lehet vele kezdeni?": "tedd", "Szülőknek": "szulo",
    "Tiniknek és fiatal felnőtteknek": "tini",
}
GY = "Gyerekeknek (ovisoknak, szülővel)"
RETEG_Y = {"minta": 0.16, "jelenseg": 0.50, "erzes": 0.84}


def parse(path):
    t = open(path, encoding="utf-8").read()
    m = re.match(r"^---\n(.*?)\n---\n(.*)$", t, re.S)
    if not m:
        sys.exit(f"Hiányzó frontmatter: {path}")
    return yaml.safe_load(m.group(1)), m.group(2)


def szekciok(body):
    out = {}
    for blk in re.split(r"^## ", body, flags=re.M)[1:]:
        head, _, rest = blk.partition("\n")
        if head.strip() == GY:
            gy = {}
            for ln in rest.strip().splitlines():
                m = re.match(r"- (Mondat|Mese|Együtt): (.+)", ln)
                if m:
                    gy[{"Mondat": "mondat", "Mese": "mese", "Együtt": "egyutt"}[m.group(1)]] = m.group(2)
            out["gy"] = gy
            continue
        k = SZEKCIOK.get(head.strip())
        if k:
            out[k] = rest.strip()
    return out


def jitter(id_, amp):
    return ((zlib.crc32(id_.encode()) % 1000) / 1000 - 0.5) * 2 * amp


def spread(items, gap):
    """items: [(id, x)] -> x-ek szétnyomása min. gap távolságra, 0..1 között."""
    items = sorted(items, key=lambda a: a[1])
    xs = [x for _, x in items]
    for _ in range(200):
        moved = False
        for i in range(1, len(xs)):
            if xs[i] - xs[i - 1] < gap:
                d = (gap - (xs[i] - xs[i - 1])) / 2
                xs[i - 1] -= d
                xs[i] += d
                moved = True
        lo, hi = 0.05, 0.95
        xs = [min(max(x, lo), hi) for x in xs]
        if not moved:
            break
    return {items[i][0]: xs[i] for i in range(len(items))}


def main():
    nodes = {}
    for p in sorted(glob.glob(os.path.join(TARTALOM, "0[123]-*", "*.md"))):
        fm, body = parse(p)
        if fm["id"] != os.path.basename(p)[:-3]:
            sys.exit(f"Az id nem egyezik a fájlnévvel: {p}")
        n = {k: fm[k] for k in ("id", "cim", "reteg", "szin", "megfogo")}
        n["kapcsolatok"] = fm.get("kapcsolatok") or []
        n["kep"] = fm.get("kep") or ""
        n["allapot"] = fm.get("allapot", "vazlat")
        n.update(szekciok(body))
        nodes[n["id"]] = n

    # kapcsolatok ellenőrzése, élek (irányítatlan, egyszer)
    bejovo = {i: 0 for i in nodes}
    edges = set()
    for i, n in nodes.items():
        for t in n["kapcsolatok"]:
            if t not in nodes:
                sys.exit(f"Törött kapcsolat: {i} -> {t}")
            bejovo[t] += 1
            edges.add(tuple(sorted((i, t))))
    arva = [i for i, c in bejovo.items() if c == 0]
    if arva:
        sys.exit(f"Árva csomópont: {arva}")

    # elrendezés: érzések egy sorban, a többi a kapcsolt csillagok átlagán
    sorrend = ["orom", "bizalom", "meglepetes", "varakozas", "felelem", "undor", "duh", "szomorusag"]
    erzesek = [i for i, n in nodes.items() if n["reteg"] == "erzes"]
    sorrend = [i for i in sorrend if i in erzesek] + [i for i in erzesek if i not in sorrend]
    x = {i: (k + 0.5) / len(sorrend) for k, i in enumerate(sorrend)}

    def szomszed(i):
        return {t for e in edges if i in e for t in e if t != i}

    for reteg, gap in (("jelenseg", 0.036), ("minta", 0.085)):
        ids = [i for i, n in nodes.items() if n["reteg"] == reteg]
        init = []
        for i in ids:
            ref = [x[t] for t in szomszed(i) if t in x]
            init.append((i, sum(ref) / len(ref) if ref else 0.5))
        x.update(spread(init, gap))

    # a jelenségek két sorba csúsznak (váltakozva), hogy elférjenek
    sor = {}
    for k, i in enumerate(sorted((i for i, n in nodes.items() if n["reteg"] == "jelenseg"), key=lambda q: x[q])):
        sor[i] = -0.075 if k % 2 == 0 else 0.075
    out_nodes = []
    for i, n in nodes.items():
        n = dict(n)
        n["x"] = round(x[i] * W)
        n["y"] = round((RETEG_Y[n["reteg"]] + sor.get(i, 0) + jitter(i, 0.025)) * H)
        n["r"] = {"erzes": 11, "jelenseg": 14, "minta": 17}[n["reteg"]]
        out_nodes.append(n)

    # check-in
    checkin = []
    for p in sorted(glob.glob(os.path.join(TARTALOM, "00-check-in", "*.md"))):
        fm, _ = parse(p)
        for m in fm["mondatok"]:
            for c in m["csomopontok"]:
                if c not in nodes:
                    sys.exit(f"Check-in ismeretlen csomópont: {p}: {c}")
        checkin.append({"id": fm["id"], "cim": fm["cim"], "szin": fm["szin"],
                        "mondatok": [{"szoveg": m["szoveg"], "csomopontok": m["csomopontok"]}
                                     for m in fm["mondatok"]]})

    data = {"w": W, "h": H, "nodes": out_nodes,
            "edges": [list(e) for e in sorted(edges)], "checkin": checkin}
    os.makedirs(WEB, exist_ok=True)
    js = json.dumps(data, ensure_ascii=False, indent=1)
    open(os.path.join(WEB, "terkep.json"), "w", encoding="utf-8").write(js)
    open(os.path.join(WEB, "data.js"), "w", encoding="utf-8").write("window.TERKEP = " + js + ";\n")
    print(f"{len(out_nodes)} csomópont, {len(edges)} kapcsolat, "
          f"{sum(len(c['mondatok']) for c in checkin)} check-in mondat -> docs/")


if __name__ == "__main__":
    main()
