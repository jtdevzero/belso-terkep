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
W, H = 2400, 1300
SZEKCIOK = {
    "Mi ez?": "mi", "A testben": "test", "A viselkedésben": "viselkedes",
    "Mit lehet vele kezdeni?": "tedd", "Szülőknek": "szulo",
    "Tiniknek és fiatal felnőtteknek": "tini",
}
GY = "Gyerekeknek (ovisoknak, szülővel)"
RETEG_Y = {"minta": 0.11, "jelenseg": 0.37, "erzes": 0.64, "gyoker": 0.89}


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
    for p in sorted(glob.glob(os.path.join(TARTALOM, "0[1234]-*", "*.md"))):
        fm, body = parse(p)
        if fm["id"] != os.path.basename(p)[:-3]:
            sys.exit(f"Az id nem egyezik a fájlnévvel: {p}")
        n = {k: fm[k] for k in ("id", "cim", "reteg", "szin", "megfogo")}
        n["kapcsolatok"] = list(dict.fromkeys(fm.get("kapcsolatok") or []))
        if not re.fullmatch(r"#[0-9a-fA-F]{6}", str(n["szin"])):
            sys.exit(f"Hibás szín ({n['szin']}): {p}")
        n["kep"] = fm.get("kep") or ""
        n["allapot"] = fm.get("allapot", "vazlat")
        for h in re.findall(r"^## (.*)$", body, flags=re.M):
            if h.strip() not in SZEKCIOK and h.strip() != GY and not h.startswith("Hová vezet"):
                sys.exit(f"Ismeretlen szakaszcím ({h.strip()}): {p}")
        n.update(szekciok(body))
        if "gy" in n and set(n["gy"]) != {"mondat", "mese", "egyutt"}:
            sys.exit(f"Hiányos gyerekszakasz (Mondat/Mese/Együtt kell): {p}")
        if n["id"] in nodes:
            sys.exit(f"Dupla id: {n['id']}")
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
    for a, c in sorted(edges):
        if c not in nodes[a]["kapcsolatok"]:
            nodes[a]["kapcsolatok"].append(c)
        if a not in nodes[c]["kapcsolatok"]:
            nodes[c]["kapcsolatok"].append(a)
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

    for reteg, gap in (("jelenseg", 0.036), ("minta", 0.06), ("gyoker", 0.1)):
        ids = [i for i, n in nodes.items() if n["reteg"] == reteg]
        init = []
        for i in ids:
            ref = [x[t] for t in szomszed(i) if t in x]
            init.append((i, sum(ref) / len(ref) if ref else 0.5))
        x.update(spread(init, gap))

    # a jelenségek két sorba csúsznak (váltakozva), hogy elférjenek
    sor = {}
    for k, i in enumerate(sorted((i for i, n in nodes.items() if n["reteg"] == "jelenseg"), key=lambda q: x[q])):
        sor[i] = -0.055 if k % 2 == 0 else 0.055
    for k, i in enumerate(sorted((i for i, n in nodes.items() if n["reteg"] == "minta"), key=lambda q: x[q])):
        sor[i] = -0.035 if k % 2 == 0 else 0.035
    for k, i in enumerate(sorted((i for i, n in nodes.items() if n["reteg"] == "gyoker"), key=lambda q: x[q])):
        sor[i] = -0.04 if k % 2 == 0 else 0.04
    out_nodes = []
    for i, n in nodes.items():
        n = dict(n)
        n["x"] = round(x[i] * W)
        n["y"] = round((RETEG_Y[n["reteg"]] + sor.get(i, 0) + jitter(i, 0.025)) * H)
        n["r"] = {"erzes": 11, "jelenseg": 14, "minta": 17, "gyoker": 19}[n["reteg"]]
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

    # függőleges (telefonos) elrendezés: sorokba tördelt rétegek
    PW, PH = 1100, 2000
    by = {r: sorted((n for n in out_nodes if n["reteg"] == r), key=lambda q: q["x"]) for r in RETEG_Y}
    def tordel(lista, per_sor, y0, dy):
        sorok = [lista[i:i + per_sor] for i in range(0, len(lista), per_sor)]
        for si, sor_ in enumerate(sorok):
            for k, nd in enumerate(sor_):
                off = (0.5 if len(sor_) == per_sor else (per_sor - len(sor_)) / 2 + 0.5)
                stag = 0.18 * PW / per_sor if si % 2 else 0
                nd["x2"] = round(min(max((k + off) / per_sor * PW + (stag if k + off < per_sor else 0), 70), PW - 70))
                nd["y2"] = round(y0 + si * dy)
        return y0 + (len(sorok) - 1) * dy
    ye = tordel(by["minta"], 4, 230, 185)
    yj0 = ye + 300
    yj = tordel(by["jelenseg"], 5, yj0, 160)
    ee0 = yj + 300
    yl = tordel(by["erzes"], 4, ee0, 175)
    gg0 = yl + 300
    yg = tordel(by["gyoker"], 4, gg0, 185)
    PH = yg + 150
    layers = {"land": [RETEG_Y["minta"], RETEG_Y["jelenseg"], RETEG_Y["erzes"], RETEG_Y["gyoker"]],
              "port": [110, yj0 - 135, ee0 - 135, gg0 - 135]}
    temak = yaml.safe_load(open(os.path.join(TARTALOM, "temak.yml"), encoding="utf-8"))
    for t in temak:
        for c in t["csomopontok"]:
            if c not in nodes:
                sys.exit(f"Téma ismeretlen csomópont: {t['id']}: {c}")
    for t in temak:
        for c in t.get("seta", []):
            if c not in t["csomopontok"] or c not in nodes:
                sys.exit(f"Séta hibás pont: {t['id']}: {c}")
    helyzetek = yaml.safe_load(open(os.path.join(TARTALOM, "helyzetek.yml"), encoding="utf-8"))
    hid = set()
    for h in helyzetek:
        if h["id"] in hid:
            sys.exit(f"Dupla helyzet: {h['id']}")
        hid.add(h["id"])
        for c in h["csomopontok"]:
            if c not in nodes:
                sys.exit(f"Helyzet ismeretlen csomópont: {h['id']}: {c}")
    data = {"helyzetek": helyzetek, "temak": temak, "w": W, "h": H, "pw": PW, "ph": PH, "layers": layers, "nodes": out_nodes,
            "edges": [list(e) for e in sorted(edges)], "checkin": checkin}
    os.makedirs(WEB, exist_ok=True)
    js = json.dumps(data, ensure_ascii=False, indent=1)
    open(os.path.join(WEB, "terkep.json"), "w", encoding="utf-8").write(js)
    open(os.path.join(WEB, "data.js"), "w", encoding="utf-8").write("window.TERKEP = " + js + ";\n")
    print(f"{len(out_nodes)} csomópont, {len(edges)} kapcsolat, "
          f"{sum(len(c['mondatok']) for c in checkin)} check-in mondat -> docs/")


if __name__ == "__main__":
    main()
