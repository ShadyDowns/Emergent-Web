# Emergent Structures Lab

Statická webová laboratoř a atlas struktur pro výzkum emergence z elementárních změn **+ΔL / −ΔL**. Projekt je čistě klientský (HTML + CSS + JavaScript ES modules, bez serveru, bez placených API a bez build kroku) a připravený k nasazení na GitHub Pages.

- Repozitář: <https://github.com/ShadyDowns/Emergent-Web>
- Živá verze (po zapnutí GitHub Pages): <https://shadydowns.github.io/Emergent-Web/>

> **Výzkumná opatrnost.** Nejde o důkaz nové fyziky ani nové matematické operace. Simulační režimy jsou deterministické porty dodaných referenčních Python skriptů (ΔL Network v0.1, V8D Frames v0.10, Křížení a pořadí v0.8, Dva řetězce v0.5, Univerzální primitivum v0.1). Nativní běh na první kartě je aplikací vytvořený deterministický generátor postavený na stejném lokálním pravidle v0.1 (viz sekce *Nativní běh a přiložený výstup v0.2* níže); nejde o port skriptu v0.2, protože ten v dodaných podkladech není. Klasifikace `KNOWN / CANDIDATE / UNCLASSIFIED`, štítky nativního běhu i štítky referenčních tříd vypovídají pouze o shodě s katalogem v tomto repozitáři.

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

### Křížení a pořadí (`#order`)

Dvě referenční laboratoře v jedné sekci; přepínačem **Čtyři řetězce · v0.8 / Dva řetězce · v0.5** se volí experiment. Obě jsou porty dodaných Python skriptů a používají jen lokální pravidlo sčítání v uzlech.

- **Čtyři řetězce (v0.8)** — čtyři řetězce po čtyřech znaménkových hranách (`C0`–`C3`), šest křížení, kde každé křížení sdílí jeden uzel mezi dvěma řetězci. Znaménka hran jsou pevná, mění se jen **pořadí křížení** na každém řetězci.
  - Pět rodin polarit `F1`–`F5` (All positive, Alternating, Asymmetric, Mirror pairs, Mixed); pro každou rodinu se v prohlížeči spočítá všech `6⁴ = 1 296` pořadí a porovná s referenčními souhrny `SOUHRN_v08.json` (štítek „matches reference“).
  - Graf slitých řetězců se zvýrazněným křížením, přepínače „late activity / echoes / full cross-coupling / synchronization“, sloupcové grafy výstupů po řetězcích lidsky čitelné měřítko, tabulka prvních 12 hodnot `ΔL`.
  - **Úpravy:** klikni na křížení a pak na jiné křížení stejného řetězce (nebo použij šipky ◀ ▶) = výměna sousedů. Tlačítka **Reset**, **Nejlepší výměna · A / B** (uloží dvě nejlepší pořadí z celého skenu dané rodiny), **Náhodná sousední výměna**. Poznámka vždy ukáže, co se změnilo: výstupní vzdálenost L1, `max |ΔL|` před/po a růstový poměr před/po.
  - Souhrn rodiny: počet případů, chování, cyklické/acyklické, recirkulující, plné křížení, rostoucí, silné, maximum `|ΔL|`, největší růst, max reziduum superpozice.
- **Dva řetězce (v0.5)** — dva řetězce délek 2–5 sdílejí jeden vnitřní uzel `X`; mění se délka, znaménka hran a pozice křížení na obou řetězcích.
  - Presety **Synchronize**, **Cancel**, **Amplify**, **Time-shifted**, **Multi-pulse**; libovolná úprava preset zruší a přepočítá výsledek živě.
  - Graf propletení, 6 řádků výstupů (coupled A/B, isolated A/B, přenos A→B a B→A), statistika efektu křížení, přenosu, zesílení, vyrušení, synchronizace a multi-pulsu.
  - **Kontrola superpozice:** coupled = (A-only) + (B-only) po každém kroku, reziduum je přesně 0. Je to kontrola linearity referenčního pravidla, nikoli objev.
  - Sčítací census v0.5 (19 306 dvojic délek 2–5): 257 tříd chování, 2 614 zesílených, 2 516 s vyrušením, 1 988 synchronizovaných, max reziduum 0.

### Jeden zákon, mnoho rolí (`#primitives`)

Sedm pohledů na tentýž přechod `O_next = O_current + ΔL`; každá role přidává jen jinou interpretaci (počátek, pravdivostní kódování, platnou oblast, nulový test). Vše se počítá živě v prohlížeči a každá role má vlastní referenční self-check.

- **01 Coordinate** — počátek, řetěz ΔL kroků, posunutý (rebased) počátek, kontrola uzavřené smyčky. Výchozí `(5, −3)` + `(+4, +2)` → `(+9, −1)`; přepínač „Rozbít jeden krok cyklu“ ukáže nenulové reziduum.
- **02 Vector** — 100 kopií vektoru `(1, −1)` + 450 párů šumu (900 dílčích kroků) → výslednice `(100, −100)`, šum se přesně vyruší. Šum je generovaný aplikací (`mulberry32`), páry jsou syntetické.
- **03 Boolean gate** — `True = +1`, `False = −1`; `AND` = součet ≥ 0, `OR` = součet ≥ 2, `XOR` = součet = 0. Přepínání vstupů A/B mění pravdivostní tabulku i statistiky.
- **04 Memory** — stopa `±1` událostí; reziduum `P − N`, objem zkušenosti `P + N`, spárovaná aktivita, nepárový přebytek. Přidání `+1`/`−1`, undo, clear a presety (`balanced_long` apod.).
- **05 Rollback runtime** — program `ΔL` kroků s platnou oblastí `[min, max]`; kandidát mimo oblast se vrátí zpět (`−ΔL`), commit/rollback se vypíše v tabulce. Výchozí `[0, 5]`, start 0, program `[2, 2, 3, −1, −6, 1]` → finále `+4`, 2 rollbacky. Vlastní program se odděluje čárkami/mezerami.
- **06 Two registers** — dva registry `(A, B)` a smyčka `ΔL = (−1, +1)`, dokud `A = 0`; výchozí `(7, 3)` → `(0, +10)` za 7 kroků.
- **07 Byte as chain** — 8 bitů = 8 kroků `±1`; hodnota 21 → bitový vzor `00010101`, reziduum `−2`. Přepínání bitů, zadání hodnoty 0–255, náhodný bajt, graf všech 256 bajtových drah a rozdělení do 9 tříd rezidua (1, 8, 28, 56, 70, 56, 28, 8, 1).

### Atlas (`#atlas`)

- **Katalog (`Katalog · 13`)** — 13 statických položek `DL-NET-0001` … `DL-NET-0013`: 8 ověřených motivů `KNOWN`, 3 `CANDIDATE`, 2 `UNCLASSIFIED`.
  - Chování každé položky se **počítá živě** z matematického jádra, nikoli opisem z tabulky.
  - Filtry podle stavu, fulltextové hledání (ID, název, hrany, štítky).
  - **Detail** v modálním okně: topologie, chování vstup→výstup, ΔL reprezentace, prvních 24 kroků výstupu a kumulovaného `L`, zdroj, seed.
  - **Porovnání dvou struktur** (`Compare`): behaviorální podobnost, překryv hran, shoda periody a stavu, verdikt. Porovnává se vždy topologie **i** funkční chování.
  - **Načtení do laboratoře** (`Load`, jako první a hlavní tlačítko karty) u všech položek včetně statického katalogu, mazání uložených položek.
  - **AUTO-SCAN** spouští těžké skenování v **Web Workeru** (`js/worker/analysis-worker.js`): deterministicky generuje stovky kandidátních grafů, deduplikuje je podle kanonické reprezentace a vrací nejzajímavější `CANDIDATE` grafy. Worker importuje pouze čisté matematické jádro, takže neblokuje UI.
- **Referenční třídy (`Referenční třídy · 30`)** — přepínač zobrazí všech **30 tříd** z přiloženého výstupu v0.2 (1 043 topologií, 240 příkladů, 8 na třídu):
  - Karta třídy `REF-xx`: velikost a pořadí (`182 topologií · rank 1 / 30`), náhled topologie, popis chování, motiv, prvních 20 hodnot `ΔL`, výpis hran příkladu a tlačítko **Load to lab** (načte příklad do laboratoře jako síť se 6 uzly a zobrazí hlášku).
  - Štítky `Familiar` (22 tříd) / `Composite` (8 tříd) jsou **relativní posudek vůči katalogu aplikace** (20kroková stopa proti malému katalogu), nikoli vlastnost referenčního výstupu.
  - Přepínání 8 příkladů u každé karty (◀ / ▶), filtr podle štítku, fulltextové hledání napříč ID, chováním, motivem, stopou, hranami a štítkem. V tomto zobrazení jsou ovládací prvky katalogu (filtr stavu, auto-scan, compare) skryté.
  - Všechny příklady jsou ověřené kanonické topologie s výstupem v nejvyšším dosažitelném uzlu; načtení do laboratoře jen prohodí výstupní uzel s indexem 5, aby odpovídal konvenci laboratoře.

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

Žádný „ΔL algoritmus“ není v tomto projektu vymyšlený. Použity jsou dodané referenční skripty a výstupy:

| Režim | Původní referenční soubor (mimo tento webový repozitář) | Co je převzato |
| --- | --- | --- |
| ΔL Network v0.1 | `Reference/Delta L - první experimenty/delta_l_emergence_lab.py` | `d_(t+1)(v) = Σ σ(u,v) · d_t(u)`, `L_(t+1) = L_t + d_(t+1)`, deterministický impulz na uzlu 0, výstup na uzlu `n−1` |
| V8D Frames v0.10 | `Reference/Delta L - první experimenty/delta_l_v8d_relational_lab_v10.py` | 24 orientací rámců, 6 řetězců, 14 lokálních akcí, pole `H = d_prev + d_next + wI·Σd_foreign + χ·(d_prev × d_next)`, deterministické řešení remíz (zachovat akci, pak nižší index) |
| Křížení a pořadí v0.8 | `Reference/Delta L - první experimenty/Delta_L_Order_Lab_v08_s_demo.zip` (`delta_l_order_lab_v08.py`, `DEMO/SOUHRN_v08.json`) | Čtyři řetězce, šest křížení, `6⁴ = 1 296` pořadí na rodinu; všech 5 rodin (`F1`–`F5`) přepočítáno v prohlížeči a porovnáno se souhrny (počty případů, tříd chování, cyklických/acyklických, recirkulujících, plně křížených, rostoucích, silných, `max |ΔL|`, max růst, max reziduum superpozice). Nejlepší výměna A/B je spočtená z téhož skenu. |
| Dva řetězce v0.5 | `Reference/Delta L - první experimenty/Delta_L_Intersection_Lab_v05_s_demo.zip` (`delta_l_intersection_lab_v05.py`, `DEMO/`) | Dva řetězce délek 2–5 sdílející uzel `X`; 5 presetů, 19 306 dvojic v referenčním censu (257 tříd chování, 2 614 zesílených, 2 516 s vyrušením, 1 988 synchronizovaných, max reziduum 0). |
| Univerzální primitivum v0.1 | `Reference/Delta L - první experimenty/Delta_L_univerzalni_primitiv_experiment_v01/delta_l_univerzalni_primitiv_lab_v01.py` | Sedm rolí jednoho přechodu `O_next = O_current + ΔL` a jejich referenční self-check; výchozí čísla rolí (počátek `(5, −3)`, vektor `(100, −100)`, logika `±1`, paměť `balanced_long`, runtime `[0, 5]` s 2 rollbacky, registry `(7, 3)` → `(0, +10)`, bajt 21) odpovídají referenčnímu výstupu. |
| Referenční třídy (výstup v0.2) | `Behaviorální ekvivalence.txt` (30 tříd, 1 043 topologií) | Katalog `REF-01`…`REF-30` s velikostmi, pořadím a 8 příklady na třídu; příklady jsou uložené kanonické topologie a jejich shoda s výstupem je ověřená. Nejde o skript v0.2 (ten v podkladech není). |

Další kontext (teorie, výsledky) je v původní dokumentaci `Reference/Delta L - první experimenty/Delta_L_V8D_ucelena_dokumentace_v01.md`, která také není součástí tohoto webového repozitáře.

### Nativní běh a přiložený výstup v0.2

- Přiložený soubor `Behaviorální ekvivalence.txt` je **výstup** běhu ΔL Emergence Lab v0.2 (30 tříd, 1043 topologií, řazeno podle velikosti třídy). Samotný skript v0.2 se v dodaných podkladech nenašel — k dispozici jsou verze v0.1, v0.3/v0.4 a novější.
- Nativní běh proto není portem neexistujícího skriptu: je to aplikací vytvořený deterministický generátor, který používá stejné lokální pravidlo jako v0.1 (`simulateNetwork` v `delta-engine.js`) a stejný způsob seskupení podle přesné shody 20krokové stopy `ΔL` jako v0.3. Průřez napříč seedy je nadstavba této aplikace: třídy slučuje globálně podle shodné stopy `ΔL` a seed mění jen losování a mutace kandidátních topologií.
- Třicet stop `ΔL` z přiloženého výstupu je vloženo do `js/math/emergence-run.js` (`REFERENCE_CLASSES`) pouze pro rozpoznání shody (`Reference #N`); generátor z nich netvoří topologie.
- Přiložený výstup je zároveň vyložen v `js/math/reference-catalogue.js` jako 30 tříd s velikostí, pořadím a 240 příklady (8 na třídu) pro záložku **Referenční třídy** v atlasu. Příklady jsou kanonické topologie; ověření kontroluje, že každý příklad skutečně náleží své třídě a že výstupem je nejvýše číslovaný dosažitelný uzel. Zobrazení je jen jiný pohled na tentýž výstup, ne nový experiment.
- Pokusy o odvození jsou deterministické přes `mulberry32(seed)` (každý seed průřezu má vlastní generátor); stejný režim, seed a stejná verze kódu dají identickou posloupnost tříd. To je reprodukovatelnost běhu, nikoli důkaz nové matematické operace. Markdown export odpovídá formátu přiloženého výstupu (třídy seřazené podle počtu topologií).

**Důležité meze:**

- Verze **v0.11** (růst topologie) a **v0.12** (prostředí a závislost na cestě) nejsou součástí této aplikace; dokumentace je zmiňuje jen jako kontext.
- Štítky nativního běhu `Známé / Složené / Na hranici` jsou posudky vůči malému vestavěnému katalogu stop; `Na hranici` znamená „tento katalog pro stopu nemá kompaktní popis“, nikoli „matematicky neznámé“.
- Klasifikace `KNOWN` znamená **přesnou shodu topologie** s ověřeným motivem a shodu jeho výstupního chování. Nejde o důkaz, že motiv je „základní operací“ matematiky.
- `CANDIDATE` je heuristicky zvýrazněná struktura k dalšímu zkoumání, nikoli objev.
- `UNCLASSIFIED` znamená pouze „v tomto katalogu není shoda“. Katalog je malý a neúplný.
- V8D rámce jsou v tomto buildu měřeny, ale **neklasifikují se** do síťového atlasu a nelze je ukládat do atlasu.
- **Křížení a pořadí:** všech 1 296 pořadí na rodinu a census 19 306 dvojic v0.5 jsou jen úplné přehrání konečného referenčního pravidla. Nulové reziduum superpozice (`coupled = A-only + B-only`) je důsledek linearity pravidla, ne objev. Výměna křížení mění propojení řetězců (které pozice sdílejí uzel), nikoli lokální pravidlo; rozdíly výstupů proto nejsou novou matematickou operací.
- **Univerzální primitivum:** všech sedm rolí je jeden a tentýž přechod `O_next = O_current + ΔL` s různou interpretací. Výchozí čísla odpovídají referenčnímu self-checku skriptu. Šum v roli Vector je generovaný aplikací (`mulberry32`) jako syntetické páry, které se přesně vyruší; nejde o empirická data. Klasifikace bajtů na 9 tříd rezidua je triviální kombinatorika 8 bitů (`±1`), nikoli objev. Žádná role nezavádí nový zákon.
- **Referenční třídy v atlasu:** štítky `Familiar` / `Composite` jsou posudek relativní k malému katalogu aplikace, nikoli popis referenčního výstupu. Počet 1 043 topologií a 30 tříd je jen přepis přiloženého textového výstupu.

### Kde je co implementováno

| Soubor | Odpovědnost |
| --- | --- |
| `js/math/delta-engine.js` | Čisté matematické jádro sítě: `NetworkEngine`, `simulateNetwork`, `analyzeNetwork`, `generateGraph`, klasifikace, layout, DSL parser, geometrie hran. Bez DOM. |
| `js/math/emergence-run.js` | Deterministický nativní běh (`NativeEmergenceRun` pro jeden seed, `NativeEmergenceSweep` pro průřez napříč seedy): kanonizace topologií, znaménkové mutace, klasifikace stop, motivy, 30 referenčních signatur z přiloženého výstupu. Bez DOM. |
| `js/math/reference-catalogue.js` | 30 referenčních tříd a 240 příkladů z přiloženého výstupu v0.2, mapování příkladu na hrany laboratoře. Bez DOM. |
| `js/math/order-engine.js` | Čisté jádro Křížení a pořadí: rodiny `F1`–`F5`, vyčerpávající sken 1 296 pořadí, nejlepší výměna A/B, presety a analýza dvou řetězců v0.5, census. Bez DOM. |
| `js/math/primitive-engine.js` | Čisté jádro sedmi rolí univerzálního primitiva, bajtový census 256 drah a referenční self-check. Bez DOM. |
| `js/math/v8d-engine.js` | Čisté matematické jádro V8D: `V8DEngine`, `findRichV8DSeed`, analýza period/intersekcí. Bez DOM. |
| `js/viz/camera.js` | 2D kamera (svět ↔ obrazovka, zoom k bodu, pan, fit). |
| `js/viz/graph-view.js` | Vykreslování sítě na canvas, pulzy, průniky, cykly, interakce, ambientní režim pro hero. |
| `js/viz/frame-view.js` | 3D projekce a vykreslování V8D řetězců, rotace/pan/zoom, výběr segmentu. |
| `js/atlas.js` | Katalog, hydratace živým jádrem, `localStorage`, náhledové SVG, porovnání, skóre a verdikty. |
| `js/order-lab.js` | UI Křížení a pořadí: editor řetězců, grafy SVG, přepínače rodin, presety v0.5, superpozice, census. |
| `js/primitive-lab.js` | UI Jeden zákon, mnoho rolí: sedm panelů, ovládání, SVG grafy, tabulky a auditní panel. |
| `js/reference-view.js` | UI záložky Referenční třídy v atlasu: karty `REF-xx`, příklady, filtry, hledání, načtení do laboratoře. |
| `js/i18n.js` | Načtení slovníků, `t()` s interpolací, aplikace překladů na DOM, přepínání jazyka. |
| `js/worker/analysis-worker.js` | Modulový Web Worker pro auto-sken; importuje jen `delta-engine.js`. |
| `locales/en.js`, `locales/cs.js` | Ploché slovníky (klíč → text). |
| `app.js` | Kompozice: stav, ovládání, smyčka simulace, historie, inspektor, atlas (katalog i referenční třídy), Křížení a pořadí, primitiva, export, URL hash, giscus, navigace. |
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
├── index.html                     # jednostránková aplikace (emerge, hero, lab, order, primitives, atlas, docs, discussion)
├── style.css                      # vizuální systém, responzivita, reduced-motion
├── app.js                         # aplikační logika a propojení modulů
├── package.json                   # ESM + npm run serve
├── locales/
│   ├── en.js                      # anglický slovník (výchozí)
│   └── cs.js                      # český slovník
├── js/
│   ├── atlas.js                   # katalog, ukládání, porovnání, SVG náhledy
│   ├── i18n.js                    # překladový engine
│   ├── order-lab.js               # UI Křížení a pořadí (v0.8 + v0.5)
│   ├── primitive-lab.js           # UI Jeden zákon, mnoho rolí
│   ├── reference-view.js          # UI Referenční třídy v atlasu
│   ├── math/
│   │   ├── delta-engine.js        # síťový model v0.1 (čisté jádro)
│   │   ├── emergence-run.js       # deterministický nativní běh a klasifikace stop
│   │   ├── order-engine.js        # Křížení a pořadí v0.8 a v0.5 (čisté jádro)
│   │   ├── primitive-engine.js    # sedm rolí univerzálního primitiva v0.1 (čisté jádro)
│   │   ├── reference-catalogue.js # 30 referenčních tříd a 240 příkladů (výstup v0.2)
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
