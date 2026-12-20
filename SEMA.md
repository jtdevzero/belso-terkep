# Belső térkép – csomópont-séma

Minden csomópont egy Obsidian-jegyzet a `tartalom/` mappában. A frontmatter adja a gépi adatot, a törzs az emberi tartalmat. A weboldal ezekből épül.

## Frontmatter

| Mező | Típus | Jelentés |
|---|---|---|
| `id` | szöveg | Egyedi azonosító, megegyezik a fájlnévvel (kisbetű, kötőjel). A `[[wikilink]]` is erre mutat. |
| `cim` | szöveg | Megjelenő név. |
| `reteg` | `erzes` / `jelenseg` / `minta` / `gyoker` | Melyik réteghez tartozik. |
| `szin` | hex | A csillag színe a térképen. Az érzéseké az érzelemkerék színe, a jelenségeké a hozzájuk tartozó érzések keveréke, a mintáké arany/barna. |
| `megfogo` | szöveg | Egy mondat, amely a csillagra kattintva elsőként látszik. |
| `kapcsolatok` | lista | Az `id`-k, amelyekhez csillagvonal vezet. |
| `kep` | útvonal | Kép vagy videó helye (a Higgsfield/X-Field keretből). Üres, amíg nincs. |
| `allapot` | `vazlat` / `ellenorzendo` / `felulvizsgalt` / `kesz` | Szakmai átnézés állapota. Az `ellenorzendo` azt jelzi, hogy az állítások kutatási hátterét külön érdemes ellenőrizni (például szeretetnyelvek, sémák, kötődés, gyász, kiégés). |

## Törzs (fix szakaszok, ebben a sorrendben)

1. Idézet: a megfogó mondat.
2. **Mi ez?** Rövid magyarázat.
3. **A testben.** Hogyan érezhető.
4. **A viselkedésben.** Hogyan látszik kívülről.
5. **Mit lehet vele kezdeni?** Kis, kipróbálható lépések.
6. **Szülőknek.** Hogyan magyarázd el a gyereknek.
7. **Tiniknek és fiatal felnőtteknek.** Közvetlen megszólítás.
8. **Hová vezet tovább?** Wikilinkek a kapcsolatokhoz.

A későbbi gyerekes, mesés nézet új szakaszként kerül ide (`## Gyerekeknek`), a meglévő mezők változatlanok maradnak.

## Szabályok

- A kapcsolatok kölcsönösek legyenek, ahol van értelme, és minden csomópontnak legyen legalább egy bejövő linkje (árva csomópont nem lehet).
- Nem diagnózis. Ha testi vagy lelki állapot tartós és akadályoz, a szöveg szakemberhez irányít.
- Ahol a tudományos háttér gyenge vagy vitatott (például a szeretetnyelvek), a szöveg ezt kimondja.
- A `allapot: vazlat` csomópontokat szakmailag át kell nézni, mielőtt kikerülnek élesbe.

## Az első szelet (49 csomópont)

- **Érzések (8):** öröm, bizalom és szeretet, félelem, meglepetés, szomorúság, düh, undor, várakozás.
- **Jelenségek (29):** bűntudat, szégyen, bosszú, irigység, féltékenység, lámpaláz, győzelmi mámor, szerelem, igazságérzet, megbánás, magány, szorongás, neheztelés, hála, büszkeség, unalom, remény, gyász, kiégés, empátia, megkönnyebbülés, csalódottság, kíváncsiság, csodálat, nosztalgia, zavar, túlterheltség, magabiztosság, megvetés.
- **Minták (12):** kötődési stílusok, megfelelési kényszer, szeretetnyelvek, sémák, belső kritikus, perfekcionizmus, személyes határok, halogatás, önegyüttérzés, konfliktuskerülés, asszertivitás, önértékelés.

## Következő lépések

1. Szakmai átnézés és szövegfinomítás (te).
2. `build.py`: a jegyzetekből `terkep.json`.
3. 2D canvas térkép a három réteggel és a repüléssel.
4. Kész: első működő térkép (`docs/index.html`) és check-in. Következő: szakmai átnézés, képek/videók (`kep` mező), GitHub Pages beállítás.

## "Most mit érzek" (check-in)

A `tartalom/00-check-in/` mappában kategóriák vannak, mindegyikben olyan mondatok, amelyeket az ember önmagáról mondana ("Folyton másokhoz hasonlítom magam"). Minden mondat 1-2 csomópontra mutat (`csomopontok`). A felhasználó kiválaszt egy vagy több mondatot, a térkép pedig kiemeli a hozzájuk tartozó csillagokat, és onnan lehet barangolni. Ez nem diagnózis, hanem irány: "ez lehet, hogy ez".

Az első verzióban 17 kategória és 44 mondat van. A mondatok a saját megfogalmazásaink, külső anyagból nem másolunk.

## Gyökerek és témák

- A **gyökér** réteg (`tartalom/04-gyokerek/`, 8 csomópont) a legmélyebb szint: alapvető szükségletek, korai kötődés, idegrendszer, értékek, hovatartozás, kontroll, sebezhetőség, érzelmi tanulás. Fentről lefelé: minta, jelenség, érzés, gyökér.
- A **témák** (`tartalom/temak.yml`, 7 db) csillagképek: összetartozó csomópontok listája minden rétegből. A térképen a "Témák" gombbal választhatók, kigyúlnak a tagjai. Új téma: egy új elem a fájlban (`id`, `cim`, `szin`, `leiras`, `csomopontok`).
- A kapcsolatokat a build kölcsönössé teszi, így egy gyökér chipje megjelenik a hozzá kapcsolt csomópontnál is.
