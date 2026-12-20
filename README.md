# Belső térkép

Pszichológia mindenkinek: érzések, jelenségek és minták egy felfedezhető csillagtérképen.

- `SEMA.md`: a csomópontok felépítése
- `tartalom/`: Obsidian-jegyzetek (egy jegyzet = egy csillag)

Állapot: első szelet (24 csomópont, 11 kategóriás check-in, 12 csomóponthoz ovis nézet, vázlat).

## Futtatás

```
python3 build.py        # tartalom/ -> docs/terkep.json + docs/data.js
open docs/index.html     # vagy bármilyen statikus szerverrel
```

A `build.py` hibával áll le, ha törött kapcsolat, árva csomópont vagy ismeretlen check-in hivatkozás van.
