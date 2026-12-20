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

A `build.py` hibával áll le, ha törött kapcsolat, árva csomópont vagy ismeretlen check-in hivatkozás van.
