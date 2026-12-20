# Belső térkép

Pszichológia mindenkinek: érzések, jelenségek és minták egy felfedezhető csillagtérképen.

- `SEMA.md`: a csomópontok felépítése
- `tartalom/`: Obsidian-jegyzetek (egy jegyzet = egy csillag)

Állapot: 57 csomópont négy rétegben (érzések, jelenségek, minták, gyökerek), 7 téma, 16 kategóriás check-in, ovis nézet, 5 vizuális stílus, külön telefonos elrendezés (vázlat, szakmai átnézés vár).

## Futtatás

```
python3 build.py        # tartalom/ -> docs/terkep.json + docs/data.js
open docs/index.html     # vagy bármilyen statikus szerverrel
```

A `build.py` hibával áll le, ha törött kapcsolat, árva csomópont, ismeretlen check-in hivatkozás, ismeretlen szakaszcím, hibás színkód, hiányos gyerekszakasz (Mondat/Mese/Együtt) vagy dupla id van. A kimenet determinisztikus; a `build-check` CI munkafolyamat hibázik, ha a `docs/data.js` vagy `docs/terkep.json` elmarad a jegyzetektől (futtasd a buildet commit előtt).

## Napi kártya

`python3 tools/napi_kartya.py` elkészíti a mai csillag megosztható képét (1080×1350 PNG) a `docs/napi/` mappába (ez nincs verziókövetve). Alapértelmezésben csak átnézett (`felulvizsgalt` vagy `kesz`) csomópontot választ; előnézethez `--engedd-vazlat`. Függőség: `pip install pillow pyyaml fonttools brotli`. A `legfrissebb.txt` kész magyar képaláírást ad hashtagekkel és a segélyvonalakkal (posztolás előtt olvasd át). A GitHub Actions `Napi kártya` munkafolyamata kézzel indítható, és a képet letölthető artefaktumként adja.

## Helyzetből indulok

A `tartalom/helyzetek.yml` hétköznapi mondatokhoz (pl. „A kamaszom becsapja az ajtót”) rendel csomópontokat. A build ellenőrzi, hogy minden hivatkozott csomópont létezik. A Témák panelben jelennek meg, onnan a csomópontok megnyithatók vagy a térképen megjelölhetők.
