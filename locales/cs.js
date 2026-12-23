const cs = {
  /* ---------------- common ---------------- */
  'common.skip': 'Přejít na nativní běh',
  'common.close': 'Zavřít',
  'common.cancel': 'Zrušit',
  'common.yes': 'ano',
  'common.no': 'ne',
  'common.backLive': 'Zpět na živý běh',
  'common.loading': 'Načítám experiment…',

  /* ---------------- brand / navigation ---------------- */
  'brand.name': 'EMERGENTNÍ GENERÁTOR',
  'brand.tag': 'VÝZKUMNÉ ROZHRANÍ ΔL',
  'nav.emerge': 'Nativní běh',
  'nav.lab': 'Laboratoř',
  'nav.atlas': 'Atlas',
  'nav.docs': 'Dokumentace',
  'nav.discussion': 'Diskuze',
  'nav.menu': 'Menu',

  /* ---------------- native run ---------------- */
  'emerge.index': '01 / NATIVNÍ BĚH',
  'emerge.title': 'Emergence v reálném čase',
  'emerge.lede':
    'Nic nenastavujete. Nativní běh se spustí sám při otevření stránky: ze znaménkových topologií se odvozují další a každá dosud neviděná 20kroková stopa ΔL se stane novou behaviorální třídou. Výchozí průřez slučuje objevy napříč po sobě jdoucími seedy.',
  'emerge.algorithm':
    'DETERMINISTICKÝ NATIVNÍ BĚH · SLUČOVÁNÍ NAPŘÍČ PO SOBĚ JDOUCÍMI SEEDY · LOKÁLNÍ PRAVIDLO ΔL v0.1 · 20 KROKŮ',
  'emerge.algorithmSingle':
    'DETERMINISTICKÝ NATIVNÍ BĚH · JEDEN SEED · LOKÁLNÍ PRAVIDLO ΔL v0.1 · 20 KROKŮ',
  'emerge.disclaimerTitle': 'Co tu znamená „vzniklo“',
  'emerge.disclaimer':
    'Každá třída je stopa, kterou běh ještě neviděl, odvozená z dřívější topologie. Napříč seedy se třídy slučují podle shodné stopy; seed mění jen to, které kandidátní topologie se losují a mutují, nikdy ne lokální pravidlo. „Známé“, „složené“ a „na hranici“ jsou posudky vůči malému vestavěnému katalogu — ne tvrzení, že vzor matematika dosud nezná. Žádný nový zákon ΔL se nepřidává.',
  'emerge.mode.aria': 'Režim běhu',
  'emerge.mode.label': 'REŽIM',
  'emerge.mode.sweep': 'Napříč seedy',
  'emerge.mode.single': 'Jeden seed',
  'emerge.modeNote.sweep':
    'Každý seed přispěje až {quota} novými třídami, pak průřez přejde na další po sobě jdoucí seed. Třídy se napříč seedy slučují podle shodné stopy ΔL; seed mění jen to, které topologie se losují a mutují.',
  'emerge.modeNote.single':
    'Jeden pevný seed reprodukuje jednu cestu hledání. Přepněte na Napříč seedy, chcete-li slučovat třídy přes po sobě jdoucí seedy.',
  'emerge.controls.pause': 'Pozastavit',
  'emerge.controls.resume': 'Pokračovat',
  'emerge.controls.restart': 'Restart',
  'emerge.controls.newRun': 'Nový běh',
  'emerge.controls.seed': 'SEED',
  'emerge.controls.baseSeed': 'POČÁTEČNÍ SEED',
  'emerge.controls.useSeed': 'Spustit seed',
  'emerge.controls.pace': 'TEMPO',
  'emerge.controls.copyLink': 'Kopírovat odkaz na běh',
  'emerge.controls.exportMd': 'Export .md',
  'emerge.controls.exportJson': 'Export .json',
  'emerge.pace.slow': 'Klidné',
  'emerge.pace.normal': 'Normální',
  'emerge.pace.fast': 'Rychlé',
  'emerge.pace.rapid': 'Svižné',
  'emerge.stats.classes': 'BEHAVIORÁLNÍ TŘÍDY',
  'emerge.stats.tests': 'OTESTOVANÉ TOPOLOGIE',
  'emerge.stats.frontier': 'FORMY NA HRANICI',
  'emerge.stats.reference': 'SHODY S REFERENCÍ',
  'emerge.stats.novelty': 'NOVÉ TŘÍDY / TEST',
  'emerge.stats.generation': 'NEJHLUBŠÍ ODVOZENÍ',
  'emerge.stats.seeds': 'SEEDY V PRŮŘEZU',
  'emerge.stats.currentSeed': 'AKTUÁLNÍ SEED',
  'emerge.stats.seedsTitle':
    'Průřez od počátečního seedu {start}: každý seed přispěje až {quota} novými třídami, pak přejde na další po sobě jdoucí seed.',
  'emerge.stats.referenceTitle':
    'Shoda s jednou z {total} behaviorálních tříd v souboru Behaviorální ekvivalence.txt (výstup ΔL Emergence Lab v0.2)',
  'emerge.now.kicker': 'POSLEDNÍ VZNIK',
  'emerge.now.title': 'Třída',
  'emerge.now.graphLabel': 'AKTUÁLNÍ TOPOLOGIE · VSTUP 0 → VÝSTUP n−1',
  'emerge.now.sparkLabel': 'STOPA ΔL V 20 KROCÍCH',
  'emerge.now.lineage': 'JAK VZNIKLA',
  'emerge.now.openLab': 'Otevřít v laboratoři',
  'emerge.now.derived': 'Z třídy #{parent} · generace {gen} — {mutation}',
  'emerge.now.ancestor': 'Výchozí topologie — {mutation}',
  'emerge.now.meta': '{n} uzlů · {edges} hran · generace {gen} · poprvé při testu {test}',
  'emerge.now.graphAria': 'Topologie s {n} uzly a {edges} hranami: {topology}',
  'emerge.now.sparkAria': 'Stopa ΔL ve 20 krocích: {values}',
  'emerge.now.countSweep': 'Topologie v tomto běhu: {count} · objeveno v seedu {seed}',
  'emerge.seeds.one': '1 seed',
  'emerge.seeds.few': '{count} seedy',
  'emerge.seeds.many': '{count} seedů',
  'emerge.card.class': 'Třída',
  'emerge.card.delta': 'ΔL',
  'emerge.card.L': 'L',
  'emerge.card.motif': 'Motiv',
  'emerge.card.examples': 'Příklady topologií',
  'emerge.card.topologies': 'Topologie v tomto běhu: {count}',
  'emerge.card.new': 'NOVÉ',
  'emerge.card.ref': 'Reference #{id}',
  'emerge.card.refTitle': 'Stejná stopa ΔL jako třída {id} v souboru Behaviorální ekvivalence.txt',
  'emerge.card.open': 'Otevřít v laboratoři',
  'emerge.card.firstSeen': 'poprvé při testu {n}',
  'emerge.card.firstSeed': 'první seed {seed}',
  'emerge.card.seedsTitle': 'Různé seedy, které zatím tuto stopu ΔL vyprodukovaly',
  'emerge.card.lineage': 'z třídy #{parent} · gen {gen}',
  'emerge.card.ancestor': 'výchozí předek',
  'emerge.card.exampleTitle': 'Otevřít tuto topologii v laboratoři',
  'emerge.tier.familiar': 'Známé',
  'emerge.tier.composite': 'Složené',
  'emerge.tier.frontier': 'Na hranici',
  'emerge.filter.all': 'Vše',
  'emerge.filter.familiar': 'Známé',
  'emerge.filter.composite': 'Složené',
  'emerge.filter.frontier': 'Na hranici',
  'emerge.filter.reference': 'V referenci',
  'emerge.sort.label': 'ŘADIT',
  'emerge.sort.newest': 'Nejnovější první',
  'emerge.sort.oldest': 'Nejstarší první',
  'emerge.sort.largest': 'Největší třída první',
  'emerge.feed.kicker': 'PROUD VZNIKLÝCH TŘÍD',
  'emerge.feed.title': 'Vzniklé behaviorální třídy',
  'emerge.feed.note':
    'Dvacet kroků ΔL na výstupu, kumulativní L, opakovatelný motiv a až osm příkladů topologií. V režimu Napříč seedy ukazuje každá třída, v kolika seedech se už objevila. Kliknutím na kteroukoli topologii ji otevřete v laboratoři.',
  'emerge.feed.empty': 'Tomuto filtru zatím neodpovídá žádná třída. Nechte běh pokračovat.',
  'emerge.feed.emptyReference':
    'Zatím žádná shoda s referencí. Shoda se rozpozná, když běh zopakuje stopu ze souboru Behaviorální ekvivalence.txt.',
  'emerge.mutation.root': 'preset {name}',
  'emerge.mutation.flip': 'přepnutí polarity hrany {edge} na {sign}',
  'emerge.mutation.retarget': 'přesměrování hrany {u}→{from} na {u}→{to}',
  'emerge.mutation.add': 'přidání hrany {edge} ({sign})',
  'emerge.mutation.remove': 'odebrání hrany {edge} ({sign})',
  'emerge.mutation.reverse': 'otočení hrany {edge} ({sign})',
  'emerge.mutation.grow': 'připojení uzlu {node} jako nového výstupu: {edge} ({sign})',
  'emerge.mutation.flipPair': 'přepnutí polarity hran {list}',
  'emerge.behavior.zero': 'nulová odezva — úplné vyrušení',
  'emerge.behavior.impulseDirect': 'přímý impuls (+1)',
  'emerge.behavior.invertDirect': 'inverze znaménka (−1)',
  'emerge.behavior.impulseScaled': 'zesílený impuls (×{value})',
  'emerge.behavior.delay': 'čisté zpoždění (impuls v kroku {steps})',
  'emerge.behavior.delayedInvert': 'zpožděná inverze (krok {steps}, ×−1)',
  'emerge.behavior.delayedScaled': 'zpožděný impuls (krok {steps}, ×{value})',
  'emerge.behavior.constant': 'konstantní výstup ({value})',
  'emerge.behavior.period2Pulse': 'střídavé pulzy (perioda 2)',
  'emerge.behavior.period2Oscillation': 'kmitání s nulovou střední hodnotou (perioda 2)',
  'emerge.behavior.periodic': 'cyklus s periodou {period}',
  'emerge.behavior.longPeriod': 'dlouhý cyklus s periodou {period}',
  'emerge.behavior.geometric': 'geometrický růst (poměr {ratio})',
  'emerge.behavior.geometricAlternating': 'střídavý geometrický růst (poměr −{ratio})',
  'emerge.behavior.linear': 'lineární drift (směrnice {slope}, start {start})',
  'emerge.behavior.quadratic': 'kvadratický růst (druhá diference {secondDiff})',
  'emerge.behavior.finite': 'konečná odezva (ustálí se po {steps} krocích)',
  'emerge.behavior.finiteLong': 'dlouhá konečná odezva (ustálí se po {steps} krocích)',
  'emerge.behavior.step': 'krátký přechod, pak periodický chvost s periodou {period}',
  'emerge.behavior.transient': 'dlouhý přechod, pak periodický chvost s periodou {period}',
  'emerge.behavior.fibonacci': 'rekurence fibonacciovského typu (aₙ = aₙ₋₁ + aₙ₋₂)',
  'emerge.behavior.padovan': 'rekurence padovanovského typu (aₙ = aₙ₋₂ + aₙ₋₃)',
  'emerge.behavior.recurrence': 'lineární rekurence řádu {order} (koeficienty: {coeffs})',
  'emerge.behavior.sparse': 'řídká stopa ({count} nenulové kroky)',
  'emerge.behavior.frontier': 'v rámci vestavěného katalogu nezařazeno',
  'emerge.export.mdTitle': 'nativní běh',
  'emerge.export.mdIntro':
    'Deterministický nativní běh · seed `{seed}` · třídy: {classes} · otestované topologie: {tests} · shody s referencí: {hits}/{total}.',
  'emerge.export.sweepTitle': 'nativní průřez seedy',
  'emerge.export.sweepIntro':
    'Deterministický nativní průřez po sobě jdoucími seedy od `{seed}` · prověřené seedy: {seeds} · třídy: {classes} · otestované topologie: {tests} · shody s referencí: {hits}/{total}.',
  'emerge.export.seed': 'seed',
  'emerge.export.classHeading': 'Třída {id} — {count} topologií v tomto běhu',
  'emerge.export.motif': 'motiv',
  'emerge.export.behavior': 'chování',
  'emerge.export.origin': 'původ',
  'emerge.toast.linkCopied': 'Odkaz na běh zkopírován.',
  'emerge.toast.linkFailed':
    'Odkaz se nepodařilo zkopírovat automaticky. Adresní řádek obsahuje sdílitelnou URL tohoto běhu.',
  'emerge.toast.seedStarted': 'Nativní běh restartován se seedem {seed}.',
  'emerge.toast.sweepSeedStarted': 'Průřez seedy restartován od počátečního seedu {seed}.',
  'emerge.toast.newRun': 'Spuštěn nový nativní běh se seedem {seed}.',
  'emerge.toast.sweepNew': 'Spuštěn nový průřez seedy od seedu {seed}.',
  'emerge.toast.restarted': 'Nativní běh restartován se stejným seedem.',
  'emerge.toast.sweepRestarted': 'Průřez seedy restartován od stejného počátečního seedu.',
  'emerge.toast.modeSweep': 'Spuštěn průřez seedy od seedu {seed}.',
  'emerge.toast.modeSingle': 'Spuštěn běh s jedním seedem {seed}.',
  'emerge.toast.mdExported': 'Nativní běh exportován jako Markdown.',
  'emerge.toast.jsonExported': 'Nativní běh exportován jako JSON.',

  /* ---------------- hero ---------------- */
  'hero.eyebrow': 'ROZHRANÍ PRO VÝZKUM EMERGENCE',
  'hero.status': 'DEMO JÁDRO · ONLINE',
  'hero.subtitle': 'Zkoumání matematických struktur, které vznikají z elementárních změn.',
  'hero.text':
    'Co kdyby matematické operace nebyly výchozím bodem, ale výsledkem něčeho jednoduššího? Prozkoumej systém postavený z elementárních přírůstků a úbytků. Pozoruj jeho struktury, zkoumej jejich chování a objevuj, co z něj vzniká.',
  'hero.enter': 'VSTOUPIT DO LABORATOŘE',
  'hero.atlas': 'PROZKOUMAT ATLAS',
  'hero.discussion': 'PŘIPOJIT SE K DISKUZI',
  'hero.metaPositive': 'přírůstek',
  'hero.metaNegative': 'úbytek',
  'hero.metaCycle': 'uzavřené řetězce zvýrazněny',
  'hero.metaCrossing': 'průniky označeny',
  'hero.sideNote': 'deterministická lokální pravidla · žádná skrytá náhoda',
  'hero.scroll': 'POSOUVEJ A POZORUJ',

  /* ---------------- principles band ---------------- */
  'principles.observe.title': 'Pozoruj',
  'principles.observe.text':
    'Každá elementární změna je vidět. Sleduj impulz sítí uzlů a hran, krok za krokem.',
  'principles.experiment.title': 'Experimentuj',
  'principles.experiment.text':
    'Vlož vlastní strukturu, změň lokální parametry a zopakuj běh se stejným seedem.',
  'principles.verify.title': 'Ověřuj',
  'principles.verify.text':
    'Porovnávej topologii i chování. Než něco označíš za nové, ověř, zda už vzor není v katalogu.',
  'principles.noteLabel': 'VÝZKUMNÝ POSTOJ',
  'principles.note':
    'Toto rozhraní neobhajuje předem připravené závěry. Je to místo pro pozorování, experimentování, porovnávání, ověřování a objevování — s výslovnou výzkumnou opatrností u každé klasifikace.',

  /* ---------------- laboratory ---------------- */
  'lab.index': '02 / LABORATOŘ',
  'lab.title': 'Laboratoř vznikající struktury',
  'lab.lede':
    'Deterministický simulační stůl pro elementární změny +ΔL a −ΔL. Spusť krokovač, čti síť, prozkoumej kterýkoli uzel a ověř, co atlas dokáže — nebo nedokáže — rozpoznat.',
  'lab.algorithm': 'ΔL SÍŤ v0.1 · RELAČNÍ RÁMCE V8D v0.10 · PORTY REFERENČNÍCH ALGORITMŮ',
  'lab.controls': 'Ovládání experimentu',
  'lab.start': 'START',
  'lab.pause': 'PAUZA',
  'lab.step': 'KROK',
  'lab.reset': 'RESET',
  'lab.random': 'NÁHODNĚ',
  'lab.speed': 'Rychlost',
  'lab.keyboardHint': 'MEZERNÍK = jeden elementární krok (mimo textová pole)',
  'lab.mode': 'Režim mechanismu',
  'lab.modeNetwork': 'ΔL síť',
  'lab.modeV8D': 'V8D rámce',
  'lab.modeBadgeNetwork': 'SÍŤ v0.1',
  'lab.modeBadgeV8D': 'V8D v0.10',
  'lab.stageModeNetwork': 'ΔL SÍŤ · v0.1',
  'lab.stageModeV8D': 'RELAČNÍ RÁMCE V8D · v0.10',
  'lab.nodes': 'Uzly',
  'lab.edges': 'Hrany se znaménkem',
  'lab.customStructure': 'Počáteční struktura (volitelné)',
  'lab.customHelp': 'DSL hran: 0>1:+; 1>2:-; 2>1:+ — uzel 0 je vstup, nejvyšší uzel je výstup.',
  'lab.applyStructure': 'Použít strukturu',
  'lab.chains': 'Řetězce',
  'lab.length': 'Segmentů v řetězci',
  'lab.wi': 'wI',
  'lab.chi': 'χ',
  'lab.eta': 'η preference remízy',
  'lab.etaHint': 'Při shodě skóre upřednostní zachování současné lokální akce.',
  'lab.v8dHint': 'Každý segment nese znaménko a jednu z 24 orientací lokálního rámce. Pole H spojuje sousedy, průniky a chiralitu.',
  'lab.seed': 'Seed',
  'lab.apply': 'Použít',
  'lab.seedHint': 'Používá se pro generované struktury a rámce V8D. Připravené příklady na něm nezávisí.',
  'lab.applyParams': 'Použít parametry',
  'lab.generatorTitle': 'Vygenerovat náhodnou strukturu ze seedu',
  'lab.generatorHint': 'Použije uzly, hrany a seed výše. Nahradí strukturu zapsanou v textovém poli.',
  'lab.generate': 'Vygenerovat strukturu',
  'lab.copyLink': 'Zkopírovat odkaz na experiment',
  'lab.export': 'Export JSON',
  'lab.exportJson': 'Exportovat výsledky jako JSON',
  'lab.provenanceNote':
    'Běhy jsou deterministické. Parametry jsou zakódované ve sdíleném odkazu. Nepotřebuje server ani placené API.',
  'lab.fit': 'Přizpůsobit',
  'lab.resetView': 'Obnovit pohled',
  'lab.stageHint': 'tažením posouváš · kolečkem nebo pinch přibližuješ · klikni na uzel · dvojklik přizpůsobí',
  'lab.stageHintV8D': 'tažením otáčíš · shift+tažení posouvá · kolečko nebo pinch přibližuje · klikni na segment',
  'lab.legendPositive': 'příspěvek +ΔL',
  'lab.legendNegative': 'příspěvek −ΔL',
  'lab.legendMerge': 'slučovací uzel',
  'lab.legendCrossing': 'průnik hran',
  'lab.legendCycle': 'uzel / hrana cyklu',
  'lab.hudStep': 'Krok',
  'lab.hudNodes': 'Uzly',
  'lab.hudChains': 'Řetězce',
  'lab.hudEdges': 'Hrany',
  'lab.hudFrames': 'Rámce',
  'lab.hudPeriod': 'Perioda',
  'lab.hudExtraNetwork': 'Průniky',
  'lab.hudExtraV8D': 'Průniky',
  'lab.hudStatus': 'Stav',
  'lab.history': 'Historie kroků',
  'lab.historyEmpty': 'Zatím žádné kroky. Stiskni KROK nebo START a začni pozorovat.',
  'lab.classification': 'Klasifikace',
  'lab.saveAtlas': 'Uložit do atlasu',
  'lab.saveAtlasDisabled': 'Ukládání konfigurací rámců V8D do síťového atlasu není součástí tohoto buildu.',
  'lab.classificationNote':
    'Stav popisuje pouze míru shody v tomto atlasu. Není důkazem nové matematické operace.',
  'lab.metrics': 'Měření',
  'lab.selection': 'Vybraný objekt',
  'lab.reproducibility': 'Reprodukovatelnost',
  'lab.reproducibilityNote':
    'Reset vrátí přesný počáteční stav. Export obsahuje seed, parametry, celou historii kroků i snímek klasifikace, takže běh lze přehrát nebo auditovat.',
  'lab.backLive': 'Zpět na živý běh',
  'lab.previewLabel': 'NÁHLED HISTORIE · krok {step} z {total}',
  'lab.quiescent': 'UTICHLO',
  'lab.noMetrics': 'Nejsou dostupná žádná měření.',

  /* ---------------- quick-start guide ---------------- */
  'guide.kicker': 'RYCHLÝ START · 3 KROKY',
  'guide.title': 'Jak laboratoř funguje',
  'guide.intro':
    'Síť uzlů a šipek se znaménkem. Jeden KROK posune všechny pulzy najednou: každý uzel pošle svou hodnotu po odchozích šipkách a uzly, které dostanou víc hodnot, je sečtou. Nic není náhodné.',
  'guide.fullDocs': 'Přečíst celé vysvětlení',
  'guide.hide': 'Skrýt průvodce',
  'guide.button': 'Průvodce',
  'guide.progress': 'Hotovo {done} / {total}',
  'guide.progressComplete': 'Vše hotovo — zkoumej dál',
  'guide.step1.title': 'Pošli signál',
  'guide.step1.text': 'Stiskni KROK. Impulz +1 opustí IN a vydá se po šipkách.',
  'guide.step1.action': 'Udělat krok',
  'guide.step2.title': 'Nahlédni do uzlu',
  'guide.step2.text': 'Vyber uzel a uvidíš jeho příchozí a odchozí hrany, aktuální ΔL a kumulované L.',
  'guide.step2.action': 'Vybrat výstup',
  'guide.step3.title': 'Vyzkoušej smyčku',
  'guide.step3.text': 'Načti oscilátor se zápornou zpětnou vazbou. Pulz začne kroužit a nezmizí.',
  'guide.step3.action': 'Spustit oscilátor',

  /* ---------------- live "what is happening" strip ---------------- */
  'now.kicker': 'CO SE PRÁVĚ DĚJE',
  'now.output': 'Výstupní ΔL',
  'now.accumulated': 'Kumulované L',
  'now.changed': 'Změněné segmenty',
  'now.intersections': 'Průniky',
  'now.atStart':
    'Krok 0: vstupní uzel IN drží impulz +1. Stiskni KROK nebo START a vydá se po šipkách.',
  'now.atNode': 'Krok {step}: signál je v {nodes}.',
  'now.nodePair': '{name} {value}',
  'now.quiet':
    'Krok {step}: neputuje žádný signál — všechny pulzy opustily síť. Zkus RESET nebo jiný příklad.',
  'now.cycle': 'Stav se opakuje s periodou {period}.',
  'now.preview':
    'Náhled historie · krok {step}: díváš se na síť, jak vypadala v tomto kroku. Tlačítkem „Zpět na živý běh“ se vrátíš.',
  'now.v8dStart':
    'Krok 0: rámce V8D jsou připravené. Každý KROK přepočítá všechny segmenty podle sousedů a lokálního pole H.',
  'now.v8dStep':
    'Krok {step}: změněné segmenty {changed}; průniky {intersections}.',
  'now.v8dCycle': 'Konfigurace rámců se opakuje s periodou {period}.',

  /* ---------------- known examples ---------------- */
  'preset.try': 'Vyzkoušej známý příklad',
  'preset.hint': 'Každý příklad načte hotovou strukturu. Stiskni KROK nebo START a sleduj ji.',
  'preset.delay': 'Zpožďovací linka',
  'preset.fanout': 'Větvení (kopie)',
  'preset.sum': 'Souběžný součet',
  'preset.cancellation': 'Vyrušení',
  'preset.oscillator': 'Oscilátor',
  'preset.active': 'Právě načteno',
  'preset.flow.delay': 'IN → n1 → OUT',
  'preset.flow.fanout': 'IN → n1, OUT',
  'preset.flow.sum': 'IN → n1,n2 → OUT',
  'preset.flow.cancellation': 'IN → ±1 → OUT',
  'preset.flow.oscillator': 'IN → n1 → OUT ↺',
  'preset.desc.delay': 'Přímý řetěz IN → n1 → OUT. Impulz +1 dorazí do OUT ve druhém kroku.',
  'preset.desc.fanout': 'IN se rozdvojí do n1 a OUT. Obě větve dostanou +1 ve stejném kroku.',
  'preset.desc.sum': 'IN se rozdvojí do n1 a n2, které se slijí do OUT. OUT dostane +1 + 1 = +2.',
  'preset.desc.cancellation':
    'IN se rozdvojí na větev +1 a větev −1, které se slijí do OUT. Příspěvky se vyruší, takže OUT zůstane 0.',
  'preset.desc.oscillator':
    'IN napájí n1 → OUT a OUT se záporným znaménkem posílá signál zpět do n1. Výstup střídá 0, +1, 0, −1… napořád.',
  'toast.presetApplied': 'Načteno: {name}. Stiskni KROK nebo START a sleduj ji.',
  'toast.presetRun': 'Načteno: {name}. Pulz teď krouží v uzavřené smyčce — pro zkoumání stiskni PAUZA.',
  'toast.generated': 'Ze seedu byla vygenerována nová náhodná struktura.',

  /* ---------------- status words ---------------- */
  'status.ready': 'PŘIPRAVENO',
  'status.running': 'BĚŽÍ',
  'status.paused': 'POZASTAVENO',
  'status.preview': 'NÁHLED',
  'status.quiescent': 'UTICHLO',

  /* ---------------- tooltip ---------------- */
  'tooltip.node': 'uzel {node}',
  'tooltip.edge': 'hrana {u} → {v}',
  'tooltip.nodeDelta': 'ΔL nyní',
  'tooltip.nodeL': 'kumulované L',
  'tooltip.nodeDegree': 'vstupy / výstupy',
  'tooltip.merge': 'slučovací bod',
  'tooltip.branch': 'větvicí bod',
  'tooltip.cycle': 'v uzavřeném řetězci',
  'tooltip.edgeSign': 'polarita',
  'tooltip.segment': 'řetězec {chain} · segment {index}',
  'tooltip.sign': 'znaménko',
  'tooltip.orientation': 'rámec',
  'tooltip.position': 'poloha',

  /* ---------------- selection / details ---------------- */
  'selection.empty': 'Nic nevybráno',
  'selection.networkHint': 'Klikni na uzel v síti a prozkoumej jeho příchozí a odchozí změny ΔL.',
  'selection.v8dHint': 'Klikni na segment řetězce a prozkoumej jeho znaménko, lokální rámec a polohu.',
  'selection.node': 'UZEL',
  'selection.segment': 'SEGMENT',
  'detail.role': 'Role',
  'detail.input': 'vstup',
  'detail.output': 'výstup',
  'detail.internal': 'vnitřní',
  'detail.currentDelta': 'Aktuální ΔL',
  'detail.accumulated': 'Kumulované L',
  'detail.incoming': 'Příchozí hrany',
  'detail.outgoing': 'Odchozí hrany',
  'detail.cycle': 'Uzavřený řetězec',
  'detail.merge': 'Sloučení / průnik',
  'detail.edgeListEmpty': 'žádné',
  'detail.chain': 'Řetězec',
  'detail.segment': 'Segment',
  'detail.sign': 'Znaménko σ',
  'detail.orientation': 'Orientace rámce',
  'detail.position': 'Poloha v mřížce',
  'detail.next': 'Další poloha',
  'detail.field': 'Velikost lokálního pole',
  'detail.matrix': 'Lokální matice 3×3',
  'detail.yes': 'ano',
  'detail.no': 'ne',

  /* ---------------- metrics ---------------- */
  'metric.nodes': 'Uzly',
  'metric.edges': 'Hrany se znaménkem',
  'metric.chains': 'Řetězce',
  'metric.branches': 'Větvicí uzly',
  'metric.merges': 'Slučovací uzly',
  'metric.paths': 'Cesty vstup → výstup',
  'metric.cycle': 'Orientovaný cyklus',
  'metric.period': 'Perioda výstupu',
  'metric.sensitivity': 'Citlivost na polaritu',
  'metric.score': 'Skóre zajímavosti',
  'metric.accumulated': 'Kumulovaný výstup L',
  'metric.intersections': 'Průnikové body',
  'metric.pairs': 'Interagující dvojice řetězců',
  'metric.clusters': 'Trvalé shluky',
  'metric.largestCluster': 'Největší shluk',
  'metric.frames': 'Lokální rámce',
  'metric.changed': 'Změněné akce / krok',
  'metric.crossings': 'Křížení hran',
  'metric.cycleStart': 'Atraktor začíná krokem',

  /* ---------------- classification ---------------- */
  'classification.status.KNOWN': 'ZNÁMÁ',
  'classification.status.UNCLASSIFIED': 'NEKLASIFIKOVÁNO',
  'classification.status.CANDIDATE': 'KANDIDÁT',
  'classification.known.identity': 'Přímý přenos (motiv identity)',
  'classification.known.negation': 'Inverze znaménka (motiv negace)',
  'classification.known.delay': 'Zpožďovací linka o dvou krocích',
  'classification.known.copy': 'Větvení (motiv kopie)',
  'classification.known.addition': 'Souběžný součet (motiv adice)',
  'classification.known.cancellation': 'Destruktivní sloučení (vyrušení)',
  'classification.known.oscillator': 'Oscilátor se zápornou zpětnou vazbou',
  'classification.known.pulse-loop': 'Pulzní smyčka s kladnou zpětnou vazbou',
  'classification.known.delay-n': 'Zpožďovací linka o {steps} krocích',
  'classification.known.inverted-delay-n': 'Zpožděná inverze o {steps} krocích',
  'classification.known.inverted-delay': 'Zpožděná inverze (zpožděná negace)',
  'classification.known.pulse-loop-n': 'Pulzní smyčka s kladnou zpětnou vazbou o {steps} krocích (perioda {period})',
  'classification.known.oscillator-n': 'Oscilátor se zápornou zpětnou vazbou o {steps} uzlech (perioda {period})',
  'classification.known.echo-2': 'Dvoukroková ozvěna (perioda 2)',
  'classification.known.echo-invert-2': 'Dvoukroková ozvěna s obrácením znaménka (perioda 4)',
  'classification.known.doubling-alt': 'Střídavé zdvojnásobení (×(−2) každé dva kroky)',
  'classification.known.fibonacci-alt': 'Střídavá Fibonacciho akumulace',
  'classification.known.alternator': 'Střídač znaménka (perioda 2)',
  'classification.known.latch': 'Trvalá konstantní úroveň (paměť)',
  'classification.known.fibonacci': 'Fibonacciho akumulace',
  'classification.known.doubling': 'Geometrické zdvojnásobení (zesílení)',
  'classification.known.period-3': 'Třífázový oscilátor rekurence',
  'classification.known.period-6': 'Šestifázový oscilátor rekurence',
  'classification.candidate.title': 'Nevyřešená struktura s pozoruhodným chováním',
  'classification.unclassified.title': 'Žádná shoda v katalogu',
  'classification.v8dTitle': 'Relační rámce V8D',
  'classification.v8dReason':
    'Rámce V8D jsou samostatný relační model (v0.10) pro pozorování dynamiky lokálních rámců. Zde se měří, ale neklasifikují proti síťovému atlasu.',
  'classification.reason.known.identity':
    'Přesná shoda topologie s ověřeným motivem přímé hrany; impulz opustí výstup beze změny (+1).',
  'classification.reason.known.negation':
    'Přesná shoda topologie s ověřeným motivem záporné hrany; znaménko impulzu se obrátí (−1).',
  'classification.reason.known.delay':
    'Přesná shoda topologie s ověřeným řetězcem dvou hran; impulz dorazí po dvou krocích.',
  'classification.reason.known.copy':
    'Přesná shoda topologie s ověřeným větvením; jeden krok doručí stejný impulz do obou větví.',
  'classification.reason.known.addition':
    'Přesná shoda topologie s ověřeným sloučením dvou stejných kladných příspěvků; výstup obdrží +2.',
  'classification.reason.known.cancellation':
    'Přesná shoda topologie s ověřeným sloučením větví +1 a −1; příspěvky se vyruší a výstup zůstává 0.',
  'classification.reason.known.oscillator':
    'Přesná shoda topologie s ověřenou smyčkou se zápornou zpětnou vazbou; výstup střídá periodu 4 (0, +1, 0, −1 …).',
  'classification.reason.known.pulse-loop':
    'Přesná shoda topologie s ověřenou smyčkou s kladnou zpětnou vazbou; impulz cirkuluje jako pulzní sekvence s periodou 2.',
  'classification.reason.known.delay-n':
    'Přesná shoda topologie s ověřeným řetězcem o {steps} hranách se sudým počtem záporných hran; impulz dorazí na výstup po {steps} krocích nezměněný (+1).',
  'classification.reason.known.inverted-delay-n':
    'Přesná shoda topologie s ověřeným řetězcem o {steps} hranách s lichým počtem záporných hran; impulz dorazí na výstup po {steps} krocích obrácený (−1).',
  'classification.reason.known.pulse-loop-n':
    'Přesná shoda topologie s ověřenou smyčkou s kladnou zpětnou vazbou a cyklem o {steps} uzlech; impulz cirkuluje a výstup vyšle +1 jednou za {steps} kroků.',
  'classification.reason.known.oscillator-n':
    'Přesná shoda topologie s ověřenou smyčkou se zápornou zpětnou vazbou a cyklem o {steps} uzlech; výstup střídá +1 a −1 s periodou {period}.',
  'classification.reason.known.echo-2':
    'Přesná shoda topologie s ověřenou tříuzlovou realizací referenční rodiny rekurencí #6 (h[t] = h[t−2]); výstup opakuje −1, 0, −1, 0 …',
  'classification.reason.known.echo-invert-2':
    'Přesná shoda topologie s ověřenou tříuzlovou realizací referenční rodiny rekurencí #5 (h[t] = −h[t−2]); výstup opakuje −1, 0, +1, 0 …',
  'classification.reason.known.doubling-alt':
    'Přesná shoda topologie se zástupcem referenční rodiny rekurencí #8 (h[t] = −2·h[t−2]); výstup je 0, +1, 0, −2, 0, +4, 0, −8 …',
  'classification.reason.known.fibonacci-alt':
    'Přesná shoda topologie se zástupcem referenční rodiny rekurencí #12 (h[t] = −h[t−1] + h[t−2]); výstup je −1, +1, −2, +3, −5, +8 …',
  'classification.reason.known.inverted-delay':
    'Přesná shoda topologie s ověřeným řetězcem dvou hran s jednou zápornou hranou; výstup obdrží −1 po dvou krocích (0, −1, 0 …).',
  'classification.reason.known.alternator':
    'Přesná shoda topologie se zástupcem referenční rodiny rekurencí #3 (h[t] = −h[t−1]); výstup střídá +1, −1, +1, −1 … s periodou 2.',
  'classification.reason.known.latch':
    'Přesná shoda topologie se zástupcem referenční rodiny rekurencí #4 (h[t] = h[t−1]); výstup drží každý krok −1, kumulované L tedy lineárně klesá.',
  'classification.reason.known.fibonacci':
    'Přesná shoda topologie se zástupcem referenční rodiny rekurencí #11 (h[t] = h[t−1] + h[t−2]); výstup roste 1, 1, 2, 3, 5, 8, 13 …',
  'classification.reason.known.doubling':
    'Přesná shoda topologie se zástupcem referenční rodiny rekurencí #7 (h[t] = 2·h[t−2]); velikost výstupu se každé dva kroky zdvojnásobí (−1, 0, −2, 0, −4, 0 …).',
  'classification.reason.known.period-3':
    'Přesná shoda topologie se zástupcem referenční rodiny rekurencí #10 (h[t] = −h[t−1] − h[t−2]); výstup opakuje 1, −1, 0 … s periodou 3.',
  'classification.reason.known.period-6':
    'Přesná shoda topologie se zástupcem referenční rodiny rekurencí #9 (h[t] = h[t−1] − h[t−2]); výstup opakuje 1, 1, 0, −1, −1, 0 … s periodou 6.',
  'classification.reason.candidate':
    'Žádná katalogizovaná operace neodpovídá, ale topologie překročila heuristickou hranici zajímavosti. Je to výzva k další analýze, nikoli objev.',
  'classification.reason.unclassified':
    'Nebyl nalezen ověřený motiv ani překročena heuristická hranice kandidáta. Nepřítomnost v databázi nedokazuje, že existuje něco nového.',
  'classification.saved': 'Uloženo do atlasu jako {id}.',
  'classification.duplicate': 'Tato struktura už je v atlasu uložena.',
  'classification.saveFailed': 'Atlas se nepodařilo uložit (lokální úložiště není dostupné).',
  'classification.engineTitle': 'CHOVÁNÍ',
  'classification.noClassification': 'Pro klasifikaci struktury spusť mechanismus.',

  'metric.label.cycle': 'cyklus',
  'metric.label.branch': 'větvení',
  'metric.label.merge': 'slučování',
  'metric.label.polarity-change': 'změna polarity',
  'metric.label.amplification': 'zesílení',
  'metric.label.return-to-zero': 'návrat k nule',
  'metric.label.rich-trace': 'bohatý průběh',
  'metric.label.single-path': 'jediná cesta',
  'metric.label.acyclic': 'acyklický',
  'metric.label.sign-flip': 'obrácení znaménka',
  'metric.label.chain': 'řetězec',
  'metric.label.addition': 'sčítání',
  'metric.label.cancellation': 'vyrušení',
  'metric.label.oscillation': 'oscilace',
  'metric.label.delay': 'zpoždění',
  'metric.label.alternation': 'střídání',
  'metric.label.memory': 'paměť',
  'metric.label.recurrence': 'rekurence',
  'metric.label.fibonacci': 'Fibonacci',
  'metric.label.growth': 'růst',
  'metric.label.echo': 'ozvěna',
  'metric.label.candidate': 'kandidát',
  'metric.label.period-1': 'perioda 1',
  'metric.label.period-2': 'perioda 2',
  'metric.label.period-3': 'perioda 3',
  'metric.label.period-4': 'perioda 4',
  'metric.label.period-5': 'perioda 5',
  'metric.label.period-6': 'perioda 6',
  'metric.label.period-7': 'perioda 7',
  'metric.label.period-8': 'perioda 8',
  'metric.label.period-9': 'perioda 9',
  'metric.label.period-10': 'perioda 10',
  'metric.label.period-11': 'perioda 11',
  'metric.label.period-12': 'perioda 12',
  'metric.label.period-13': 'perioda 13',
  'metric.label.period-14': 'perioda 14',
  'metric.label.period-15': 'perioda 15',
  'metric.label.period-16': 'perioda 16',
  'metric.label.period-17': 'perioda 17',
  'metric.label.period-18': 'perioda 18',
  'metric.label.period-19': 'perioda 19',
  'metric.label.period-20': 'perioda 20',
  'metric.label.period-21': 'perioda 21',
  'metric.label.period-22': 'perioda 22',

  /* ---------------- timeline ---------------- */
  'timeline.step': 'Krok {step}',
  'timeline.delta': 'ΔL {value}',
  'timeline.active': '{count} aktivních hran',

  /* ---------------- errors / feedback ---------------- */
  'structure.error.empty': 'Zadej alespoň jednu hranu.',
  'structure.error.token': 'Nepodařilo se přečíst „{token}“. Použij tvar 0>1:+ nebo 1>2:-.',
  'structure.error.unreachable': 'Výstup není dosažitelný z uzlu 0.',
  'structure.error.nodeRange': 'Struktura potřebuje 2 až 12 uzlů.',
  'structure.error.tooManyNodes': 'Indexy uzlů jsou omezeny na 63.',
  'structure.ok': 'Struktura načtena · {n} uzlů, {m} hran',
  'structure.applied': 'Počáteční struktura byla použita. Experiment byl resetován.',

  /* ---------------- toasts ---------------- */
  'toast.linkCopied': 'Odkaz na experiment byl zkopírován do schránky.',
  'toast.linkFailed': 'Odkaz se nepodařilo zkopírovat. Adresní řádek přesto obsahuje reprodukovatelnou URL.',
  'toast.exported': 'Výsledky byly exportovány jako JSON.',
  'toast.exportFailed': 'Export selhal v tomto prohlížeči.',
  'toast.loaded': 'Struktura byla načtena do laboratoře.',
  'toast.removed': 'Uložená struktura byla z atlasu odstraněna.',
  'toast.scanDone': 'Auto-sken dokončen: analyzováno {scanned} grafů, ponecháno {kept} kandidátů.',
  'toast.scanFailed': 'Analytický worker nedokázal sken dokončit.',
  'toast.structureApplied': 'Počáteční struktura byla použita.',
  'toast.paramsApplied': 'Parametry byly použity. Experiment byl resetován.',
  'toast.randomized': 'Byly vygenerovány nové počáteční podmínky.',
  'toast.reset': 'Experiment byl vrácen do počátečního stavu.',
  'toast.stepPreview': 'Je aktivní náhled historie — pro pokračování použij Zpět na živý běh.',
  'toast.previewStopped': 'Návrat do živého běhu.',
  'toast.unknownCommand': 'Neznámý příkaz.',

  /* ---------------- atlas ---------------- */
  'atlas.index': '03 / ATLAS',
  'atlas.title': 'Atlas matematických struktur',
  'atlas.lede':
    'Katalog motivů pozorovaných v elementárních ΔL systémech. Každá položka zaznamenává topologii, chování vstupu a výstupu a stav klasifikace. Tlačítkem Načíst otevřeš kteroukoli položku přímo v laboratoři.',
  'atlas.disclaimerTitle': 'Nepřítomnost v atlasu není objev.',
  'atlas.disclaimer':
    'Stavy vypovídají o tomto katalogu, nejsou matematickým důkazem. ZNÁMÁ znamená přesnou ověřenou shodu s katalogizovaným motivem. KANDIDÁT znamená, že si chování zaslouží další analýzu. NEKLASIFIKOVÁNO znamená jen to, že nebyla nalezena žádná katalogová shoda. Před jakýmkoli závěrem porovnej chování i tvar.',
  'atlas.filterAll': 'Vše',
  'atlas.filterKnown': 'Známé',
  'atlas.filterCandidate': 'Kandidáti',
  'atlas.filterUnclassified': 'Neklasifikované',
  'atlas.searchPlaceholder': 'Hledat id, název, hranu nebo štítek…',
  'atlas.autoscan': 'AUTO-SKEN',
  'atlas.scanning': 'Auto-sken běží ve Web Workeru… {done} %',
  'atlas.scanResult': 'Výsledek auto-skenu — ponecháno {count} nadějných grafů. Načti některý do laboratoře nebo ho ulož do atlasu.',
  'atlas.empty': 'Filtru neodpovídá žádná struktura.',
  'atlas.comparison': 'Porovnání',
  'atlas.compare': 'Porovnat',
  'atlas.compareAdded': 'Přidáno do porovnání',
  'atlas.compareLimit': 'Porovnávací lišta pojme dvě struktury. Nejprve jednu odeber.',
  'atlas.compareHint': 'Vyber dvě položky tlačítkem Porovnat a porovnej topologii i funkční chování vedle sebe.',
  'atlas.remove': 'Odebrat',
  'atlas.details': 'Podrobnosti',
  'atlas.close': 'Zavřít',
  'atlas.delete': 'Odstranit uloženou položku',
  'atlas.deleteTitle': 'Odstranit tuto uloženou strukturu z atlasu',
  'atlas.loadLab': 'Načíst do laboratoře',
  'atlas.loadShort': 'Načíst',
  'atlas.representation': 'Reprezentace ΔL',
  'atlas.topology': 'Topologie',
  'atlas.behavior': 'Chování vstup → výstup',
  'atlas.operation': 'Známá operace',
  'atlas.seed': 'Seed',
  'atlas.source': 'Zdroj',
  'atlas.sourceCatalog': 'Vestavěný katalog',
  'atlas.sourceSaved': 'Uloženo z laboratoře',
  'atlas.sourceScan': 'Výsledek auto-skenu',
  'atlas.id': 'Identifikátor',
  'atlas.requiredImpulse': 'Vstupní impulz',
  'atlas.status': 'Stav',
  'atlas.behaviorSequence': 'Výstupní sekvence ΔL (prvních 24 kroků)',
  'atlas.behaviorSequenceShort': 'Výstupní sekvence ΔL (prvních 12 kroků)',
  'atlas.accumulatedSequence': 'Kumulovaný výstup L',
  'atlas.verdict': 'Verdikt',
  'atlas.verdict.equivalent': 'Topologie i krátkodobé chování se shodují',
  'atlas.verdict.similar': 'Chování je podobné, topologie se liší',
  'atlas.verdict.period-only': 'Stejná třída periody, jiný průběh',
  'atlas.verdict.different': 'Topologie i chování se liší',
  'atlas.behavioralSimilarity': 'Behaviorální podobnost',
  'atlas.structuralOverlap': 'Překryv hran',
  'atlas.samePeriod': 'Stejná perioda výstupu',
  'atlas.sameStatus': 'Stejný stav',
  'atlas.verdictLabel': 'verdikt',
  'atlas.yes': 'ano',
  'atlas.no': 'ne',
  'atlas.compareInstructions': 'Porovnání A a B na prvních 12 krocích výstupu.',
  'atlas.copyId': 'Identifikátor',
  'atlas.tags': 'Štítky',
  'atlas.count': '{shown} z {total} struktur',
  'atlas.deleteConfirm': 'Odstranit uloženou položku?',
  'atlas.detailsTitle': 'Podrobnosti struktury',
  'atlas.savedEntry': 'Uložená struktura',
  'atlas.scanEntry': 'Kandidát ze skenu',
  'atlas.noOperation': 'Nenalezena',

  /* ---------------- documentation ---------------- */
  'docs.index': '04 / DOKUMENTACE',
  'docs.title': 'Jak ze změny vzniká struktura',
  'docs.lede':
    'Srozumitelný průvodce hypotézou ΔL a přesnými lokálními pravidly, která toto rozhraní používá. Nepředpokládá hlubší matematické vzdělání.',
  'docs.contents': 'OBSAH',
  'docs.principle.title': 'Princip ΔL',
  'docs.principle.body': `
    <p>Vezmi dva po sobě jdoucí stavy čehokoli: hodnotu před, <em>L(t)</em>, a hodnotu po, <em>L(t+1)</em>. Rozdíl mezi nimi je jedna elementární změna:</p>
    <div class="formula">ΔL = L(t+1) − L(t)</div>
    <p><strong>+ΔL</strong> je lokální přírůstek, <strong>−ΔL</strong> lokální úbytek a 0 znamená žádnou změnu. Výzkumná hypotéza klade vědomě skromnou otázku: mohly by uspořádané řetězce takových elementárních změn reprezentovat operace, rovnice a výpočetní procesy, které běžně považujeme za primitivní?</p>
    <p>Hypotéza netvrdí, že ΔL je nová částice nebo nový fyzikální zákon. Software zde testuje pouze výpočetní reprezentaci.</p>`,
  'docs.increment.title': 'Elementární přírůstek a úbytek',
  'docs.increment.body': `
    <p>Nejmenší událostí je jediný krok o jednotku se znaménkem: +1 nebo −1. V síťovém modelu znaménko putuje po hraně a k hodnotě, která dorazí do dalšího uzlu, buď přičte, nebo odečte.</p>
    <p>Záleží na poloze, kontextu a historii. Hodnota +1 přicházející z jedné strany se může s hodnotou −1 z jiné strany vyrušit; dva příchody +1 se sečtou. V rozšířeném modelu V8D nese každá změna i vlastní prostorový rámec se šesti polaritami X±, Y±, Z±, zatímco T± vyjadřuje orientaci v čase, nikoli další prostorovou osu.</p>
    <div class="formula">+1 v X+ následované +1 v X+ → přímé pokračování<br />+1 v X+ následované +1 v Y+ → ohyb</div>
    <p>Stejná číselná hodnota tedy může vytvořit různou geometrii podle lokálních vztahů.</p>`,
  'docs.chains.title': 'Skládání řetězců',
  'docs.chains.body': `
    <p>Řetězec je uspořádaný seznam elementárních změn: <span class="mono">ΔL₁ → ΔL₂ → ΔL₃ → …</span>. Pořadí je informace. Stejná množina přírůstků v jiném uspořádání tvoří jiný řetězec.</p>
    <p>Referenční experimenty ukázaly, že samotné pořadí průniků může změnit dlouhodobé chování systému, i když lokální primitivum zůstává přesně stejné. Proto laboratoř ukládá celou historii kroků, nikoli jen konečný stav.</p>
    <p>Řetězec lze zapsat stručně, například <span class="mono">+ΔL, −ΔL, +ΔL</span>. Jeho chování měříme na výstupu — posledním uzlu — jako sekvenci výstupních změn.</p>`,
  'docs.structures.title': 'Vznik struktur',
  'docs.structures.body': `
    <p>Spoj několik řetězců do sítě uzlů a hran se znaménkem. Síť v režimu <strong>ΔL síť</strong> používá přesné lokální pravidlo z referenčního <em>ΔL Emergence Lab v0.1</em>:</p>
    <div class="formula">d<sub>t+1</sub>(v) = Σ<sub>u</sub> σ(u,v) · d<sub>t</sub>(u)<br />L<sub>t+1</sub> = L<sub>t</sub> + d<sub>t+1</sub></div>
    <p>Na uzel 0 se vloží impulz +1. V každém kroku každá hrana vynásobí aktuální změnu svého zdroje svým znaménkem a výsledek doručí do cíle. Příspěvky, které ve stejném kroku dorazí do stejného uzlu, se sečtou. Kumulovaný stav <em>L</em> je průběžný součet všech změn.</p>
    <p>Žádné pravidlo nezmiňuje oscilátor, kopii ani součet. Tyto motivy se stanou viditelnými teprve tehdy, když začnou spolupracovat topologie a aktualizační pravidlo. Běh je deterministický: seed zvolí počáteční topologii a poté už nic není náhodné.</p>`,
  'docs.branching.title': 'Větvení, slučování a průniky',
  'docs.branching.body': `
    <p>Větvení pošle jednu změnu do několika cest. Slučování shromáždí několik změn do jednoho uzlu. Když se potkají kladné a záporné příspěvky, interferují: stejná znaménka se posilují, opačná se ruší. Laboratoř přímo na plátně označuje slučovací uzly, křížení hran a uzavřené řetězce.</p>
    <p>V referenčních experimentech průniky změnily chování v každé testované konfiguraci; zpětnovazební smyčky vytvořily stabilní periody a synchronizaci. Systém je na této úrovni lineární, takže sloučení se chová jako součet — ale tvar sítě rozhoduje o tom, co a kdy se sčítá.</p>
    <p>Zde může poprvé vzniknout „vyšší operace“ jako jméno pro stabilní topologii, nikoli pro jedinou instrukci.</p>`,
  'docs.recursion.title': 'Rekurzivní skládání a lokální rámce',
  'docs.recursion.body': `
    <p>Režim <strong>V8D rámce</strong> implementuje referenční relační model v0.10. Šest řetězců segmentů leží na diskrétní mřížce. Každý segment nese znaménko σ a jednu z 24 možných orientací lokálního prostorového rámce. Krokem je znaménko krát lokální osa X daného rámce.</p>
    <p>Každý segment volí jednu ze 14 lokálních akcí: jednu ze sedmi transformací rámce (identita nebo ±90° kolem X, Y, Z), případně v kombinaci s obrácením znaménka. Volba maximalizuje souhlas s polem složeným pouze ze sousedů a setkání:</p>
    <div class="formula">H = d<sub>−</sub> + d<sub>+</sub> + w<sub>I</sub> · Σ d<sub>cizí</sub> + χ · (d<sub>−</sub> × d<sub>+</sub>)</div>
    <p>Remízy se řeší deterministicky: zachovat současnou akci, poté nižší index akce. Všechny segmenty se aktualizují současně. Protože je stavový prostor konečný, každý běh se nakonec zopakuje; laboratoř hlásí krok vstupu do atraktoru a periodu.</p>
    <p>Rekurze zde znamená opakované lokální přehodnocování struktury, která se sama mění. Širší referenční program později nechává topologii růst, větvit se a uzavírat (v0.11) a zkoumá prostředí a závislost na cestě (v0.12); tyto verze nejsou součástí tohoto buildu a jsou popsány ve zdrojovém repozitáři.</p>`,
  'docs.recognition.title': 'Rozpoznávání matematických operací',
  'docs.recognition.body': `
    <p>Struktura se nikdy nehodnotí jen podle obrázku. Engine zaznamenává dvě věci: <strong>topologii</strong> (uzly, hrany se znaménkem, větvení, sloučení, cykly) a <strong>behaviorální signaturu</strong> (sekvenci výstupních hodnot ΔL za 24 kroků, kumulovaný stav a jeho periodu).</p>
    <ul>
      <li><strong>ZNÁMÁ</strong> — přesná shoda topologie s katalogizovaným motivem, jehož očekávaný výstup byl ověřen podle lokálního pravidla.</li>
      <li><strong>KANDIDÁT</strong> — žádná operace neodpovídá, ale cykly, větvení nebo periodický výstup překročí průhlednou heuristickou hranici. To si žádá další matematickou analýzu.</li>
      <li><strong>NEKLASIFIKOVÁNO</strong> — žádná katalogová shoda. Není to důkaz objevu; katalog je malý a neúplný.</li>
    </ul>
    <p>Atlas umožňuje porovnat dvě struktury strukturálně (sdílené hrany se znaménkem) i behaviorálně (shoda výstupních sekvencí). Dvě různé topologie mohou dávat stejný krátký výstup a stejná topologie může vypadat různě podle toho, kde čteme výstup.</p>`,
  'docs.questions.title': 'Otevřené výzkumné otázky',
  'docs.questions.body': `
    <p>Laboratoř je záměrně otevřená. Mezi otázky, které stojí za testování, patří:</p>
    <ul>
      <li>Které chování se zachovává mezi různými topologiemi se stejnou výstupní signaturou a jak dlouho se signatury shodují?</li>
      <li>Jakou roli hrají větvicí a slučovací body při vzniku trvalých oscilací místo jediného pulzu?</li>
      <li>V režimu V8D: jaká nejmenší změna wI nebo χ přesune systém mezi pevným bodem a periodickým atraktorem?</li>
      <li>Lze uzavřený řetězec zkrátit nebo nahradit menším motivem se stejným chováním vstupu a výstupu?</li>
      <li>Kolik z historie systému lze přečíst z jeho konečné topologie?</li>
    </ul>
    <p>Navrhni experiment ve veřejné diskuzi, popiš seed a parametry a porovnej výsledek s atlasem.</p>`,
  'docs.provenance.title': 'Zdroje, verze a meze',
  'docs.provenance.body':
    'Oba režimy jsou deterministické javascriptové porty dodaných pythonových předloh: delta_l_emergence_lab.py (šíření v síti) a delta_l_v8d_relational_lab_v10.py (relační rámce V8D). v0.11/v0.12 jsou zmíněny jen pro kontext. Jde o výpočetní demonstraci reprezentace, nikoli empirický důkaz širší fyzikální hypotézy. Klasifikace je relativní vzhledem ke katalogu.',
  'docs.provenance.versions': 'ENGINE delta-l.network.v0.1 · delta-l.v8d.relational.v0.10',

  /* ---------------- discussion ---------------- */
  'discussion.index': '05 / VEŘEJNÁ DISKUZE',
  'discussion.title': 'Veřejná diskuze',
  'discussion.lede':
    'Klidně se ptej, testuj hypotézy, nahlas replikaci a navrhuj experimenty. Vlákno je veřejné a propojené s projektem přes GitHub Discussions.',
  'discussion.howTitle': 'JAK TO FUNGUJE',
  'discussion.howHeading': 'Veřejný sešit laboratoře',
  'discussion.howText':
    'Diskuze je vložena pomocí giscus, který každý komentář ukládá jako GitHub Discussion v repozitáři projektu. Nic neběží na soukromém serveru a není potřeba placená služba.',
  'discussion.point1': 'Diskutuj o konkrétních strukturách — uveď identifikátor z atlasu nebo přesný seznam hran.',
  'discussion.point2': 'Sdílej hypotézy spolu se seedem a parametry, které k nim vedly.',
  'discussion.point3': 'Navrhuj replikace, porovnávej behaviorální signatury a upozorňuj na chyby klasifikace.',
  'discussion.loginNote': 'Čtení a přidávání komentářů vyžaduje účet GitHub. Až tě panel giscus vyzve, přihlas se přes GitHub; pro nepřihlášené návštěvníky je panel jen ke čtení.',
  'discussion.openGithub': 'Otevřít GitHub Discussions',
  'discussion.setupTitle': 'INTEGRACE GISCUS',
  'discussion.setupHeading': 'Diskuze je připravena k připojení',
  'discussion.setupText':
    'Tento build obsahuje zástupný blok giscus, protože ID repozitáře závisí na nasazení. Pro aktivaci veřejných komentářů:',
  'discussion.setupStep1': 'V nastavení repozitáře zapni GitHub Discussions.',
  'discussion.setupStep2': 'Nainstaluj aplikaci giscus a na giscus.app vyber kategorii diskuze.',
  'discussion.setupStep3': 'Vlož repository, repository ID, category a category ID do GISCUS_CONFIG na začátku app.js a publikuj na GitHub Pages.',
  'discussion.openGiscus': 'Nastavit giscus na giscus.app ↗',
  'discussion.setupNote': 'Vložený panel informuje návštěvníky, že publikování komentáře vyžaduje přihlášení přes GitHub.',

  /* ---------------- footer ---------------- */
  'footer.tagline': 'Statická laboratoř bez serveru pro pozorování struktur, které vznikají z elementárních změn.',
  'footer.version': 'ΔL LAB · v0.1.0',
  'footer.static': 'STATICKÉ · GITHUB PAGES',
  'footer.backTop': 'Nahoru ↑',
  'footer.disclaimer':
    'Výzkumný prototyp. Experimenty jsou výpočetní reprezentace myšlenky ΔL; neprokazují novou fyziku a označení NEKLASIFIKOVÁNO nikdy není důkazem nové operace.'
};

export default cs;
