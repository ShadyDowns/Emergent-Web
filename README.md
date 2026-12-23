# Emergent Structures Lab

Statická webová laboratoř a atlas struktur pro výzkum emergence z elementárních změn **+ΔL / −ΔL**. Projekt je čistě klientský (HTML + CSS + JavaScript ES modules, bez serveru, bez placených API a bez build kroku) a připravený k nasazení na GitHub Pages.

- Repozitář: <https://github.com/ShadyDowns/Emergent-Web>
- Živá verze (po zapnutí GitHub Pages): <https://shadydowns.github.io/Emergent-Web/>

> **Výzkumná opatrnost.** Nejde o důkaz nové fyziky ani nové matematické operace. Oba simulační režimy jsou deterministické porty dodaných referenčních Python skriptů. Nativní běh na první kartě je aplikací vytvořený deterministický generátor postavený na stejném lokálním pravidle v0.1 (viz sekce *Nativní běh a přiložený výstup v0.2* níže); nejde o port skriptu v0.2, protože ten v dodaných podkladech není. Klasifikace `KNOWN / CANDIDATE / UNCLASSIFIED` i štítky nativního běhu vypovídají pouze o shodě s katalogem v tomto repozitáři.

---

## Rychlý start

Aplikace používá ES moduly a Web Worker, proto ji **nelze spolehlivě otevřít přes `file://`**. Spusťte jednoduchý statický server v kořeni projektu:

```powershell
# varianta 1 — Python
python -m http.server 4173

# varianta 2 — přes npm skript
npm run serve
```

Poté otevřete <http://localhost:4173>.

Produkční build není potřeba — kořen složky je zároveň statickým webem.

---

## Nasazení na GitHub Pages

Webový repozitář je již založený (`ShadyDowns/Emergent-Web`, branch `main`). Stačí:

1. Na GitHubu otevřít **Settings → Pages**.
2. Jako **Source** zvolit **Deploy from a branch**, branch `main` a složku `/ (root)`.
3. Po chvíli bude web dostupný na <https://shadydowns.github.io/Emergent-Web/>.
4. Cesty v projektu jsou relativní, takže aplikace funguje jak v kořeni domény, tak v podadresáři projektu.

> Poznámka: Původní výzkumné podklady (`Reference/`) nejsou součástí tohoto webového repozitáře. Aplikace je při běhu nepotřebuje; jejich jména jsou uvedena níže jako provenience portu.

---

## Co aplikace umí

### Nativní běh (`#emerge`)

První karta aplikace se po otevření stránky sama rozjede — není potřeba nic nastavovat. Výchozí režim **Napříč seedy** slučuje objevy přes po sobě jdoucí seedy; přepínačem **Režim** lze kdykoli zvolit i **Jeden seed**.

- **Deterministický generátor tříd:** vychází z pěti příkladů laboratoře (Delay line, Fan-out, Coincident sum, Cancellation, Oscillator) a z každé již objevené třídy odvozuje další topologii znaménkovou mutací (přepnutí polarity, přesměrování, přidání/odebrání/otočení hrany, prodloužení řetězce). Každá nová 20kroková stopa `ΔL` na výstupu `n−1` (vstupní impulz na uzlu 0) se stane novou behaviorální třídou a zároveň základem pro další odvození. Rané třídy jsou proto známé průběhy, později přibývají složené a na hranici katalogu.
- **Napříč seedy (výchozí, průřez):** běh začne na počátečním seedu a každý seed smí přidat až 12 nových tříd, pak průřez přejde na další po sobě jdoucí seed (`seed + 1`, …). Třídy se slučují globálně podle přesné shody 20krokové stopy `ΔL`; seed mění jen to, které kandidátní topologie se losují a mutují, nikdy lokální pravidlo. Třída, kterou už některý seed vyprodukoval, se nezaloží znovu — jen se jí zvýší počet seedů. Každá karta proto nese štítek „N seedů“ (v češtině 1 seed / 2–4 seedy / 5+ seedů) a v patičce „první seed …“; panel statistik navíc ukazuje `SEEDY V PRŮŘEZU` a `AKTUÁLNÍ SEED`. Karty ukazují nejnovější objev celého průřezu.
- **Jeden seed:** původní chování — jeden pevný seed a jedna cesta hledání bez slučování přes seedy. Sem míří i starší sdílené odkazy `#emerge?seed=…&pace=…` bez parametru `mode`.
- **Formát tříd:** číslo třídy, počet topologií v tomto běhu (v průřezu jde o unikátní topologie napříč celým průřezem, každá se testuje nejvýše jednou), `ΔL`, kumulativní `L`, nejkratší opakující se motiv (nebo celá stopa, pokud se přesně neopakuje) a příklady topologií zapsané `0 -+→ 1 | 2 --→ 3`. Stejný zápis jako v přiloženém výstupu `Behaviorální ekvivalence.txt`.
- **Třídění relativně ke katalogu:** `Známé` (impuls, zpoždění, konstanta, krátké periody, geometrický/lineární/kvadratický průběh, krátká konečná odezva, Fibonacciho typ), `Složené` (delší periody, dlouhé přechody, lineární rekurence malého řádu) a `Na hranici` (v tomto katalogu bez kompaktního popisu). Štítek `Reference #N` znamená přesnou shodu `ΔL` se třídou N z přiloženého výstupu.
- **Ovládání:** přepínač režimu (Napříč seedy / Jeden seed), Pause/Resume, Restart (stejný seed; v průřezu od stejného počátečního seedu), Nový běh, vlastní seed (v průřezu počáteční seed), tempo (Klidné / Normální / Rychlé / Svižné), kopírování odkazu na běh, export do Markdownu (stejný formát jako attachment) a JSON.
- **Propojení s laboratoří:** tlačítko „Otevřít v laboratoři“ nebo kliknutí na příklad topologie načte danou strukturu do laboratoře jako vlastní strukturu s prvním seedem třídy a přesune na `#lab`.
- **Odkaz na běh:** `#emerge?mode=sweep&seed=20260826&pace=normal` (průřez od počátečního seedu) nebo `#emerge?mode=single&seed=20260826&pace=normal` (jeden seed); stejný režim, seed a tempo dají vždy stejný průběh. Výchozí seed je `20260826`. Starší odkaz bez `mode` (`#emerge?seed=…&pace=…`) se otevře jako jeden seed.

### Laboratoř (`#lab`)

- **START / PAUSE / STEP / RESET / RANDOM** a rychlost 0,5–16 kroků za sekundu.
- **Průvodce rychlým startem** (3 kroky: Udělat krok → Podívat se dovnitř uzlu → Vyzkoušet smyčku): zvýrazňuje další doporučenou akci, ukazuje postup a na konci nabídne volné zkoumání. Skrývá se tlačítkem i křížkem, znovu se otevře tlačítkem **GUIDE** v liště plátna. Stav se pamatuje v `localStorage` (`esl.guide.v1`).
- **Připravené příklady** (zavřený seznam známých struktur): Delay line (výchozí struktura `0>1:+;1>2:+`), Fan-out (kopie), Coincident sum, Cancellation a Oscillator. Každý příklad načte hotovou topologii a zobrazí, co dělá; právě načtený příklad je označený a popsán pod seznamem. Aplikace sama pozná, když vlastní struktura odpovídá některému příkladu.
- **Generátor náhodné struktury** (ve výchozím stavu sbalený): jezdce uzly/hrany popisují jen generátor a **Generate** z nich vytvoří novou strukturu ze seedu; **RANDOM** mění jen počáteční podmínky (seed) a ponechává velikosti z generátoru. Připravené příklady na seedu nezávisí.
- **Co se právě děje** nad HUD: lidsky popíše aktuální krok (kde je signál, kolik je výstupní ΔL a kumulované L, případně kdy se stav opakuje) v režimu ΔL Network i V8D Frames.
- **Seed** je ve vlastním poli před parametry, takže Enter v něm nespouští generování.
- Klávesa **Space** provede jeden elementární krok (mimo textová pole, checkboxy a selecty).
- **Dva režimy mechanismu:**
  - **ΔL Network v0.1** — orientovaná síť uzlů a hran se znaménkem `+1 / −1`, vstupní impulz na uzlu 0, výstup na posledním uzlu.
  - **V8D Frames v0.10** — relační model 3–6 řetězců na diskrétní mřížce, 24 orientací lokálního rámce, 6 polarit a pole `H`.
- **Vlastní počáteční struktura** zadaná DSL zápisem, např. `0>1:+; 1>2:-; 2>1:+`. Uzel 0 je vstup, nejvyšší index výstup. Chyby jsou hlášeny srozumitelně (prázdný vstup, nečitelný token, nedosažitelný výstup, rozsah uzlů).
- **Interaktivní plátno:** pan, zoom, pinch, výběr uzlu / segmentu řetězce, hover tooltip, dvojklik = přizpůsobení. V režimu V8D navíc rotace tažením a `Shift+tažením` posun.
- **Historie kroků:** kliknutím na krok se zobrazí historický snímek (náhled) včetně varovného banneru; tlačítko **Back to live** vrátí živý běh. Reset obnoví přesný počáteční stav.
- **Inspektor:** klasifikace s odůvodněním a štítky, měření (větvení, slučování, cesty, cyklus, perioda, citlivost, skóre…), detail vybraného uzlu/segmentu a tlačítka pro uložení do atlasu a export.
- **Export JSON** a **kopírování reprodukovatelného odkazu** (parametry jsou v hash `#lab?...`).
- **Uložení struktury do atlasu** (pouze režim ΔL Network) do `localStorage` pod klíčem `esl.atlas.saved.v1`.

### Atlas (`#atlas`)

- 55 statických položek katalogu `DL-NET-0001` … `DL-NET-0055`: 51 ověřených motivů `KNOWN`, 3 `CANDIDATE`, 1 `UNCLASSIFIED`.
- `KNOWN` pokrývá základní operace (identita, negace, zpoždění, kopie, součet, vyrušení, oscilátor se zápornou vazbou, kladná pulzní smyčka, zpožděná inverze, střídač znaménka, trvalá konstantní úroveň, Fibonacciho akumulace, geometrické zdvojnásobení, třífázový a šestifázový oscilátor rekurence) a dále systematické rodiny:
  - **řetězce** `0→1→…→k`: rozpoznávají se všechny kombinace znamének podle parity (sudý počet záporných hran = zpoždění, lichý = zpožděná inverze); katalog obsahuje zástupce pro k = 1…11 a engine indexuje všech 4 092 řetězců pro k = 2…11,
  - **pulzní smyčky** délky L = 2…11 (perioda L) a **smyčky se zápornou zpětnou vazbou** délky L = 2…6 (perioda 2L; delší periody přesahují 24krokové okno analýzy),
  - **realizace rekurenčních rodin** #3, #4, #5, #6, #7, #8, #9, #10, #11 a #12 z referenční tabulky `RODINY_REKURENCI.json` (třídu `DL-NET-0012` tím zpětně rozpoznává jako čtyřkrokové zpoždění přes kaskádu znamének).
- Výstupní posloupnosti všech `KNOWN` motivů jsou ověřené proti lokálnímu pravidlu v0.1; hydratace atlasu je počítá živě z matematického jádra.
- Chování každé položky se **počítá živě** z matematického jádra, nikoli opisem z tabulky.
- Filtry podle stavu, fulltextové hledání (ID, název, hrany, štítky).
- **Detail** v modálním okně: topologie, chování vstup→výstup, ΔL reprezentace, prvních 24 kroků výstupu a kumulovaného `L`, zdroj, seed.
- **Porovnání dvou struktur** (`Compare`): behaviorální podobnost, překryv hran, shoda periody a stavu, verdikt. Porovnává se vždy topologie **i** funkční chování.
- **Načtení do laboratoře** (`Load`, jako první a hlavní tlačítko karty) u všech položek včetně statického katalogu, mazání uložených položek.
- **AUTO-SCAN** spouští těžké skenování v **Web Workeru** (`js/worker/analysis-worker.js`): deterministicky generuje stovky kandidátních grafů, deduplikuje je podle kanonické reprezentace a vrací nejzajímavější `CANDIDATE` grafy. Worker importuje pouze čisté matematické jádro, takže neblokuje UI.

### Dokumentace (`#docs`)

8 článků srozumitelných i ne-matematikům: princip ΔL, elementární přírůstek/úbytek, skládání řetězců, vznik struktur, větvení/slučování/průniky, rekurzivní skládání a lokální rámce V8D, rozpoznávání operací, otevřené otázky. Na konci je blok o zdrojích, verzích a omezeních.

### Diskuze (`#discussion`)

- Veřejné komentáře přes **giscus** (GitHub Discussions) — zdarma, bez serveru.
- Dokud nejsou vyplněná ID repozitáře, zobrazuje se srozumitelný placeholder s návodem.
- Panel giscus i placeholder výslovně uvádějí, že **čtení a přidávání komentářů vyžaduje přihlášení účtem GitHub**.

### Jazyky

- Výchozí je **angličtina**, přepínačem v hlavičce lze přepnout do **češtiny**.
- Volba se pamatuje v `localStorage` (`esl.lang.v1`).
- Slovníky jsou v `locales/en.js` a `locales/cs.js`, překlad se aplikuje přes atributy `data-i18n`, `data-i18n-html` a `data-i18n-placeholder`.

---

## Nastavení giscus (veřejná diskuze)

Komentáře jsou pro repozitář `ShadyDowns/Emergent-Web` **už nakonfigurované** v `GISCUS_CONFIG` v `app.js` (`repoId`, kategorie `General` a její `categoryId`). Discussions jsou v repozitáři zapnuté. Zbývá jediný krok, který vyžaduje přihlášení správce repozitáře:

1. Nainstalujte aplikaci **giscus** na <https://github.com/apps/giscus> → **Install** → vyberte účet `ShadyDowns` → **Only select repositories** → `Emergent-Web` → **Install**. (Aplikace potřebuje práva jen ke čtení a vytváření diskuzí; nic jiného nemění.)

Po instalaci se komentáře v záložce **Diskuze** načtou samy při další návštěvě stránky, není potřeba nic dalšího publikovat. Dokud aplikace nainstalovaná není, giscus ve své oblasti zobrazí vlastní chybovou hlášku („giscus is not installed on this repository“).

Kdybyste chtěli komentáře přesunout do jiné kategorie nebo jiného repozitáře, upravte konstantu `GISCUS_CONFIG` na začátku souboru `app.js`:

```js
const GISCUS_CONFIG = {
  repo: 'ShadyDowns/Emergent-Web',
  repoId: 'R_kgDOWY6FUQ',             // ID repozitáře (z giscus.app / GitHub API)
  category: 'General',                // název kategorie
  categoryId: 'DIC_kwDOWY6FUc4DN58W', // ID kategorie
  mapping: 'pathname',
  strict: '0',
  reactionsEnabled: '1',
  inputPosition: 'top',
  theme: 'transparent_dark',
};
```

Použijte otevřenou kategorii (např. `General`), ne `Announcements` — do té mohou přispívat jen správci, takže by giscus nemohl zakládat diskuze.

Dokud `repo` obsahuje výchozí řetězec `YOUR_GITHUB_USER/...` nebo chybí `repoId`/`categoryId`, aplikace giscus vůbec nenačte a zobrazí jen vlastní návodovou kartu. Po vyplnění se načte skript `https://giscus.app/client.js` s příslušnými `data-*` atributy; odkaz na GitHub Discussions se aktualizuje na `https://github.com/<repo>/discussions`. Při přepnutí jazyka se giscus znovu inicializuje s `data-lang` (`en` / `cs`).

---

## Algoritmy a provenience

Žádný „ΔL algoritmus“ není v tomto projektu vymyšlený. Použity jsou dva dodané referenční skripty:

| Režim | Původní referenční soubor (mimo tento webový repozitář) | Co je převzato |
| --- | --- | --- |
| ΔL Network v0.1 | `Reference/Delta L - první experimenty/delta_l_emergence_lab.py` | `d_(t+1)(v) = Σ σ(u,v) · d_t(u)`, `L_(t+1) = L_t + d_(t+1)`, deterministický impulz na uzlu 0, výstup na uzlu `n−1` |
| V8D Frames v0.10 | `Reference/Delta L - první experimenty/delta_l_v8d_relational_lab_v10.py` | 24 orientací rámců, 6 řetězců, 14 lokálních akcí, pole `H = d_prev + d_next + wI·Σd_foreign + χ·(d_prev × d_next)`, deterministické řešení remíz (zachovat akci, pak nižší index) |

Další kontext (teorie, výsledky) je v původní dokumentaci `Reference/Delta L - první experimenty/Delta_L_V8D_ucelena_dokumentace_v01.md`, která také není součástí tohoto webového repozitáře.

### Nativní běh a přiložený výstup v0.2

- Přiložený soubor `Behaviorální ekvivalence.txt` je **výstup** běhu ΔL Emergence Lab v0.2 (30 tříd, 1043 topologií, řazeno podle velikosti třídy). Samotný skript v0.2 se v dodaných podkladech nenašel — k dispozici jsou verze v0.1, v0.3/v0.4 a novější.
- Nativní běh proto není portem neexistujícího skriptu: je to aplikací vytvořený deterministický generátor, který používá stejné lokální pravidlo jako v0.1 (`simulateNetwork` v `delta-engine.js`) a stejný způsob seskupení podle přesné shody 20krokové stopy `ΔL` jako v0.3. Průřez napříč seedy je nadstavba této aplikace: třídy slučuje globálně podle shodné stopy `ΔL` a seed mění jen losování a mutace kandidátních topologií.
- Třicet stop `ΔL` z přiloženého výstupu je vloženo do `js/math/emergence-run.js` (`REFERENCE_CLASSES`) pouze pro rozpoznání shody (`Reference #N`); generátor z nich netvoří topologie.
- Pokusy o odvození jsou deterministické přes `mulberry32(seed)` (každý seed průřezu má vlastní generátor); stejný režim, seed a stejná verze kódu dají identickou posloupnost tříd. To je reprodukovatelnost běhu, nikoli důkaz nové matematické operace. Markdown export odpovídá formátu přiloženého výstupu (třídy seřazené podle počtu topologií).

**Důležité meze:**

- Verze **v0.11** (růst topologie) a **v0.12** (prostředí a závislost na cestě) nejsou součástí této aplikace; dokumentace je zmiňuje jen jako kontext.
- Štítky nativního běhu `Známé / Složené / Na hranici` jsou posudky vůči malému vestavěnému katalogu stop; `Na hranici` znamená „tento katalog pro stopu nemá kompaktní popis“, nikoli „matematicky neznámé“.
- Klasifikace `KNOWN` znamená **přesnou shodu topologie** s ověřeným motivem a shodu jeho výstupního chování. Nejde o důkaz, že motiv je „základní operací“ matematiky.
- `CANDIDATE` je heuristicky zvýrazněná struktura k dalšímu zkoumání, nikoli objev.
- `UNCLASSIFIED` znamená pouze „v tomto katalogu není shoda“. Katalog je malý a neúplný.
- V8D rámce jsou v tomto buildu měřeny, ale **neklasifikují se** do síťového atlasu a nelze je ukládat do atlasu.

### Kde je co implementováno

| Soubor | Odpovědnost |
| --- | --- |
| `js/math/delta-engine.js` | Čisté matematické jádro sítě: `NetworkEngine`, `simulateNetwork`, `analyzeNetwork`, `generateGraph`, klasifikace, layout, DSL parser, geometrie hran. Bez DOM. |
| `js/math/emergence-run.js` | Deterministický nativní běh (`NativeEmergenceRun` pro jeden seed, `NativeEmergenceSweep` pro průřez napříč seedy): kanonizace topologií, znaménkové mutace, klasifikace stop, motivy, 30 referenčních signatur z přiloženého výstupu. Bez DOM. |
| `js/math/v8d-engine.js` | Čisté matematické jádro V8D: `V8DEngine`, `findRichV8DSeed`, analýza period/intersekcí. Bez DOM. |
| `js/viz/camera.js` | 2D kamera (svět ↔ obrazovka, zoom k bodu, pan, fit). |
| `js/viz/graph-view.js` | Vykreslování sítě na canvas, pulzy, průniky, cykly, interakce, ambientní režim pro hero. |
| `js/viz/frame-view.js` | 3D projekce a vykreslování V8D řetězců, rotace/pan/zoom, výběr segmentu. |
| `js/atlas.js` | Katalog, hydratace živým jádrem, `localStorage`, náhledové SVG, porovnání, skóre a verdikty. |
| `js/i18n.js` | Načtení slovníků, `t()` s interpolací, aplikace překladů na DOM, přepínání jazyka. |
| `js/worker/analysis-worker.js` | Modulový Web Worker pro auto-sken; importuje jen `delta-engine.js`. |
| `locales/en.js`, `locales/cs.js` | Ploché slovníky (klíč → text). |
| `app.js` | Kompozice: stav, ovládání, smyčka simulace, historie, inspektor, atlas, export, URL hash, giscus, navigace. |
| `index.html`, `style.css` | Statická struktura a vizuální systém. |

Matematika je tak oddělená od vykreslování: oba engine moduly neznají DOM ani canvas a lze je testovat přímo v Node.js.

---

## Reprodukovatelnost

- Běh je deterministický: **stejný seed + stejné parametry + stejná verze enginu = identický průběh**.
- Sdílený odkaz kóduje parametry do hashe:

```text
# výchozí struktura po otevření bez hashe (Two-step delay) se do odkazu uloží jako vlastní struktura
#lab?mode=network&n=3&m=2&seed=20260826&custom=0%3E1%3A%2B%3B1%3E2%3A%2B&speed=4
#lab?mode=network&n=4&m=6&seed=20260826&custom=0%3E1%3A%2B%3B...&speed=4
#lab?mode=v8d&c=6&len=10&wI=1&chi=0&eta=1&seed=20260826&speed=4
# nativní běh (první karta) — průřez napříč seedy / jeden seed
#emerge?mode=sweep&seed=20260826&pace=normal
#emerge?mode=single&seed=20260826&pace=normal
# starší odkaz bez mode se otevře jako jeden seed
#emerge?seed=20260826&pace=normal
```

- Po načtení odkazu aplikace obnoví režim, parametry, vlastní strukturu i rychlost. (V režimu V8D se ze zadaného seedu deterministicky hledá „bohatý“ seed; výsledek je pro stejný vstup vždy stejný.)
- Bez hashe (první návštěva) se laboratoř otevře s příkladem **Two-step delay** (`n=3`, 2 hrany), ne s náhodným grafem z generátoru. Jezdce generátoru zůstávají na výchozích hodnotách (6 uzlů / 9 hran), dokud je nepoužijete tlačítkem **Generate**; sdílený odkaz s `custom=` je při načtení nepřepisuje.
- Export JSON obsahuje schéma `emergent-structures-lab/export/1`, čas exportu, jazyk, režim, rychlost, engine ID, zdroj algoritmu, seed, parametry, příznak zkrácené historie, kompletní stav/ historii kroků (u sítě `history`, u V8D okna snímků) a analyticko-klasifikační data. Historie se při exportu omezuje na posledních 2000 kroků.
- Reset vrací engine do přesného počátečního stavu (znovu vytvořený graf ze stejného seedu, resp. reset V8D).

---

## Struktura projektu

```text
.
├── index.html                     # jednostránková aplikace (emerge, hero, lab, atlas, docs, discussion)
├── style.css                      # vizuální systém, responzivita, reduced-motion
├── app.js                         # aplikační logika a propojení modulů
├── package.json                   # ESM + npm run serve
├── locales/
│   ├── en.js                      # anglický slovník (výchozí)
│   └── cs.js                      # český slovník
├── js/
│   ├── atlas.js                   # katalog, ukládání, porovnání, SVG náhledy
│   ├── i18n.js                    # překladový engine
│   ├── math/
│   │   ├── delta-engine.js        # síťový model v0.1 (čisté jádro)
│   │   ├── emergence-run.js       # deterministický nativní běh a klasifikace stop
│   │   └── v8d-engine.js          # relační rámce V8D v0.10 (čisté jádro)
│   ├── viz/
│   │   ├── camera.js              # 2D kamera
│   │   ├── graph-view.js          # canvas renderer sítě
│   │   └── frame-view.js          # canvas renderer V8D rámců
│   └── worker/
│       └── analysis-worker.js     # Web Worker pro auto-sken
```

---

## Rozšíření

### Přidání dalšího známého motivu

1. V `js/math/delta-engine.js` rozšiřte `classifyNetwork()` o nové pravidlo (přesná shoda topologie + ověřené výstupní chování).
2. V `locales/en.js` a `locales/cs.js` přidejte klíče `classification.known.<klíč>`, `classification.reason.known.<klíč>` (a případně `metric.label.<štítek>`).
3. V `js/atlas.js` přidejte položku do `CATALOG` se stejnými `id`/`edges` a lokalizovanými texty `{en, cs}`.
4. Ověřte, že `hydrateEntry()` i `classifyNetwork()` dávají očekávaný stav.

### Přidání dalšího jazyka

1. Zkopírujte `locales/en.js` do `locales/<kód>.js` a přeložte hodnoty.
2. V `js/i18n.js` importujte slovník a zaregistrujte ho v `DICTIONARIES`.
3. Do `#lang-switch` v `index.html` přidejte `[data-lang-option="<kód>"]` a v `updateGiscus()` případně rozšiřte mapování `data-lang`.
4. Doplňte kód do podmínky `document.documentElement.lang` v `js/i18n.js`.

### Úprava auto-skenu

Worker v `js/worker/analysis-worker.js` přijímá `{ type: 'scan', seed, count }` a posílá průběžně `{ type: 'progress', done }` a na konci `{ type: 'done', scanned, kept, results, durationMs }`. Rozsah generovaných grafů (`n`, `m`) a počet pokusů (`attempts`) lze změnit přímo tam; výsledky se řadí podle heuristického `score`.

---

## Omezení a bezpečnost

- Vše běží v prohlížeči; žádná data se neposílají na server. Uložené struktury a jazyková preference jsou pouze v `localStorage` daného prohlížeče.
- Web Worker a moduly vyžadují HTTP(S); na `file://` se aplikace nenačte.
- Klasifikace je relativní vzhledem ke katalogu. Atlas ani sken nejsou důkazem nové matematické operace.
- Giscus je jediná externí služba (volitelně zapnutá); bez vyplněné konfigurace se nenačítá žádný skript třetí strany kromě volitelných Google Fonts použitých v `index.html`.
- Matematické jádro je možné ověřit v Node.js:

```powershell
node --check js/math/delta-engine.js
node --check js/math/emergence-run.js
node --check js/math/v8d-engine.js
node --check app.js
node --input-type=module -e "import('./js/math/delta-engine.js').then(m => console.log(m.ENGINE_ID, m.normalizeSeed('42')))"
node --input-type=module -e "import('./js/math/emergence-run.js').then(m => { const r = new m.NativeEmergenceRun({ seed: 20260826 }); for (let i = 0; i < 20; i++) r.nextClass(); console.log(JSON.stringify(r.stats())); })"
node --input-type=module -e "import('./js/math/emergence-run.js').then(m => { const r = new m.NativeEmergenceSweep({ seed: 20260826 }); for (let i = 0; i < 20; i++) r.nextClass(); console.log(JSON.stringify(r.stats())); })"
```

---

## Licence a atribuce

Kód vznikl jako výzkumný prototyp nad dodanými referenčními podklady. Při dalším šíření uveďte původní referenční skripty a dokumentaci a zachovejte výše uvedená omezení a upozornění, že se nejedná o objev nové matematické operace ani empirický důkaz fyzikální hypotézy.
