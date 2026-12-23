import {
  ENGINE_ID,
  analyzeNetwork,
  classifyNetwork,
  computeLayout,
  serializeEdges,
} from './math/delta-engine.js';

export const SAVED_KEY = 'esl.atlas.saved.v1';

const CATALOG = [
  {
    id: 'DL-NET-0001',
    status: 'KNOWN',
    name: { en: 'Direct transmission', cs: 'Přímý přenos' },
    operation: { en: 'Identity with a one-step impulse', cs: 'Identita s jedno-krokovým impulzem' },
    topology: {
      en: 'Two nodes joined by a single positive edge.',
      cs: 'Dva uzly spojené jedinou kladnou hranou.',
    },
    behavior: {
      en: 'A unit impulse arrives at the output unchanged in the next step.',
      cs: 'Jednotkový impulz dorazí na výstup nezměněný v následujícím kroku.',
    },
    edges: [[0, 1, 1]],
    tags: ['single-path', 'acyclic'],
  },
  {
    id: 'DL-NET-0002',
    status: 'KNOWN',
    name: { en: 'Sign inversion', cs: 'Inverze znaménka' },
    operation: { en: 'Negation of the impulse polarity', cs: 'Negace polarity impulzu' },
    topology: {
      en: 'Two nodes joined by a single negative edge.',
      cs: 'Dva uzly spojené jedinou zápornou hranou.',
    },
    behavior: {
      en: 'The output receives −1 where the direct motif receives +1.',
      cs: 'Výstup obdrží −1 tam, kde přímý motiv obdrží +1.',
    },
    edges: [[0, 1, -1]],
    tags: ['single-path', 'sign-flip'],
  },
  {
    id: 'DL-NET-0003',
    status: 'KNOWN',
    name: { en: 'Two-step delay', cs: 'Dvoukrokové zpoždění' },
    operation: { en: 'Delay line', cs: 'Zpožďovací linka' },
    topology: {
      en: 'A linear chain of three nodes with two positive edges.',
      cs: 'Lineární řetězec tří uzlů se dvěma kladnými hranami.',
    },
    behavior: {
      en: 'The impulse reaches the output after two elementary steps.',
      cs: 'Impulz dorazí na výstup po dvou elementárních krocích.',
    },
    edges: [[0, 1, 1], [1, 2, 1]],
    tags: ['chain'],
  },
  {
    id: 'DL-NET-0004',
    status: 'KNOWN',
    name: { en: 'Fan-out (copy)', cs: 'Větvení (kopie)' },
    operation: { en: 'Copy into two branches', cs: 'Kopie do dvou větví' },
    topology: {
      en: 'One source node branches into two positive edges.',
      cs: 'Zdrojový uzel se větví do dvou kladných hran.',
    },
    behavior: {
      en: 'Both branches receive the same impulse in the same step.',
      cs: 'Obě větve obdrží stejný impulz ve stejném kroku.',
    },
    edges: [[0, 1, 1], [0, 2, 1]],
    tags: ['branch'],
  },
  {
    id: 'DL-NET-0005',
    status: 'KNOWN',
    name: { en: 'Coincident sum', cs: 'Souběžný součet' },
    operation: { en: 'Addition of two coincident +ΔL contributions', cs: 'Součet dvou současných příspěvků +ΔL' },
    topology: {
      en: 'A source fans out, then both branches merge into one node.',
      cs: 'Zdroj se větví a obě větve se slévají do jednoho uzlu.',
    },
    behavior: {
      en: 'The merge receives +2 in a single step: 1 + 1.',
      cs: 'Sloučení obdrží +2 v jediném kroku: 1 + 1.',
    },
    edges: [[0, 1, 1], [0, 2, 1], [1, 3, 1], [2, 3, 1]],
    tags: ['branch', 'merge', 'addition'],
  },
  {
    id: 'DL-NET-0006',
    status: 'KNOWN',
    name: { en: 'Destructive merge', cs: 'Destruktivní sloučení' },
    operation: { en: 'Cancellation (+1 and −1)', cs: 'Vyrušení (+1 a −1)' },
    topology: {
      en: 'Fan-out into one positive and one negative branch, merged again.',
      cs: 'Větvení na kladnou a zápornou větev, následně sloučené.',
    },
    behavior: {
      en: 'The two opposite contributions annihilate; the output stays at zero.',
      cs: 'Dva opačné příspěvky se vyruší; výstup zůstává nulový.',
    },
    edges: [[0, 1, 1], [0, 2, -1], [1, 3, 1], [2, 3, 1]],
    tags: ['branch', 'merge', 'cancellation'],
  },
  {
    id: 'DL-NET-0007',
    status: 'KNOWN',
    name: { en: 'Negative-feedback oscillator', cs: 'Oscilátor se zápornou zpětnou vazbou' },
    operation: { en: 'Period-4 alternation', cs: 'Alternace s periodou 4' },
    topology: {
      en: 'A short chain closes back with a negative edge.',
      cs: 'Krátký řetězec se uzavírá zápornou hranou.',
    },
    behavior: {
      en: 'Output ΔL: 0, +1, 0, −1, 0, +1 … — a stable period-4 attractor.',
      cs: 'Výstupní ΔL: 0, +1, 0, −1, 0, +1 … — stabilní atraktor s periodou 4.',
    },
    edges: [[0, 1, 1], [1, 2, 1], [2, 1, -1]],
    tags: ['cycle', 'oscillation'],
  },
  {
    id: 'DL-NET-0008',
    status: 'KNOWN',
    name: { en: 'Positive-feedback pulse loop', cs: 'Pulzní smyčka s kladnou vazbou' },
    operation: { en: 'Period-2 pulse circulation', cs: 'Cirkulace pulzu s periodou 2' },
    topology: {
      en: 'A two-node cycle fed by one positive input edge.',
      cs: 'Dvouuzlová smyčka napájená jednou kladnou vstupní hranou.',
    },
    behavior: {
      en: 'The impulse circulates; the output alternates 0, +1, 0, +1 …',
      cs: 'Impulz cirkuluje; výstup alternuje 0, +1, 0, +1 …',
    },
    edges: [[0, 1, 1], [1, 2, 1], [2, 1, 1]],
    tags: ['cycle', 'period-2'],
  },
  {
    id: 'DL-NET-0009',
    status: 'CANDIDATE',
    name: { en: 'Phase-shifted recursive loop', cs: 'Fázově posunutá rekurzivní smyčka' },
    operation: { en: 'None identified', cs: 'Neznámá operace' },
    topology: {
      en: 'Two coupled cycles, two merges and three branches on six nodes.',
      cs: 'Dvě vázané smyčky, dvě sloučení a tři větvení na šesti uzlech.',
    },
    behavior: {
      en: 'Produces a period-5 output signature with sign changes and repeated zero phases.',
      cs: 'Vytváří výstupní signaturu s periodou 5 se změnami znaménka a nulovými fázemi.',
    },
    edges: [[0, 3, 1], [0, 4, -1], [1, 5, -1], [2, 1, 1], [2, 3, 1], [3, 2, -1], [4, 1, -1], [5, 0, 1], [5, 4, -1]],
    seed: 4,
    tags: ['cycle', 'branch', 'merge', 'candidate'],
  },
  {
    id: 'DL-NET-0010',
    status: 'CANDIDATE',
    name: { en: 'Six-step interference lattice', cs: 'Interferenční mřížka s periodou 6' },
    operation: { en: 'None identified', cs: 'Neznámá operace' },
    topology: {
      en: 'A dense six-node graph with three cycles and several cross-sign merges.',
      cs: 'Hustý graf šesti uzlů se třemi smyčkami a několika sloučeními opačných znamének.',
    },
    behavior: {
      en: 'Settles into a period-6 sequence without an established operation name.',
      cs: 'Usazuje se na sekvenci s periodou 6 bez zavedeného jména operace.',
    },
    edges: [[0, 2, -1], [0, 5, 1], [1, 3, -1], [2, 0, -1], [2, 4, -1], [3, 4, 1], [4, 3, -1], [5, 0, -1], [5, 2, 1]],
    seed: 3,
    tags: ['cycle', 'merge', 'candidate'],
  },
  {
    id: 'DL-NET-0011',
    status: 'CANDIDATE',
    name: { en: 'Three-step twin merge', cs: 'Trojková smyčka s dvojitým sloučením' },
    operation: { en: 'None identified', cs: 'Neznámá operace' },
    topology: {
      en: 'A six-node topology where a small cycle is coupled to two merge points.',
      cs: 'Topologie šesti uzlů, kde je malá smyčka vázaná na dva body sloučení.',
    },
    behavior: {
      en: 'Repeats a mixed-sign signature with period 3 and a non-zero accumulated output.',
      cs: 'Opakuje signaturu se smíšenými znaménky s periodou 3 a nenulovým kumulovaným výstupem.',
    },
    edges: [[0, 3, 1], [0, 5, -1], [1, 2, -1], [2, 0, 1], [2, 1, 1], [2, 4, 1], [3, 5, 1], [5, 2, -1], [5, 3, 1]],
    seed: 8,
    tags: ['cycle', 'merge', 'candidate'],
  },
  {
    id: 'DL-NET-0012',
    status: 'KNOWN',
    name: { en: 'Four-step delay through a sign cascade', cs: 'Čtyřkrokové zpoždění přes kaskádu znamének' },
    operation: { en: 'Delay line (4 steps) with alternating edge signs', cs: 'Zpožďovací linka (4 kroky) se střídavými znaménky' },
    topology: {
      en: 'A one-way chain of four negative edges.',
      cs: 'Jednosměrný řetězec čtyř záporných hran.',
    },
    behavior: {
      en: 'Each edge flips the sign, so four flips cancel: the output receives +1 after four steps (0, 0, 0, +1, 0 …).',
      cs: 'Každá hrana obrací znaménko, takže čtyři obrácení se vyruší: výstup obdrží +1 po čtyřech krocích (0, 0, 0, +1, 0 …).',
    },
    edges: [[0, 1, -1], [1, 2, -1], [2, 3, -1], [3, 4, -1]],
    tags: ['chain', 'acyclic', 'delay'],
  },
  {
    id: 'DL-NET-0013',
    status: 'UNCLASSIFIED',
    name: { en: 'Unresolved branched cascade', cs: 'Nevyřešená rozvětvená kaskáda' },
    operation: { en: 'None identified', cs: 'Neznámá operace' },
    topology: {
      en: 'Branches and merges appear, but the topology contains no cycle.',
      cs: 'Objevují se větvení a sloučení, ale topologie neobsahuje žádnou smyčku.',
    },
    behavior: {
      en: 'The output responds weakly and then falls silent. The catalogue has no matching operation.',
      cs: 'Výstup slabě reaguje a poté utichne. Katalog nemá odpovídající operaci.',
    },
    edges: [[0, 1, 1], [0, 2, -1], [1, 3, 1], [2, 3, -1], [3, 4, 1]],
    tags: ['branch', 'merge', 'acyclic'],
  },
  {
    id: 'DL-NET-0014',
    status: 'KNOWN',
    name: { en: 'Three-step delay', cs: 'Trojkrokové zpoždění' },
    operation: { en: 'Delay line of three steps', cs: 'Zpožďovací linka o třech krocích' },
    topology: {
      en: 'A linear chain of four nodes with three positive edges.',
      cs: 'Lineární řetězec čtyř uzlů se třemi kladnými hranami.',
    },
    behavior: {
      en: 'The impulse reaches the output after three elementary steps: 0, 0, +1, 0 …',
      cs: 'Impulz dorazí na výstup po třech elementárních krocích: 0, 0, +1, 0 …',
    },
    edges: [[0, 1, 1], [1, 2, 1], [2, 3, 1]],
    tags: ['chain', 'delay'],
  },
  {
    id: 'DL-NET-0015',
    status: 'KNOWN',
    name: { en: 'Inverting delay', cs: 'Zpožděná inverze' },
    operation: { en: 'Delayed sign inversion (subtraction)', cs: 'Zpožděná inverze znaménka (odečtení)' },
    topology: {
      en: 'Three nodes in a chain: one positive edge followed by one negative edge.',
      cs: 'Tři uzly v řetězci: jedna kladná hrana následovaná jednou zápornou.',
    },
    behavior: {
      en: 'The output receives −1 two steps after the impulse: 0, −1, 0 …',
      cs: 'Výstup obdrží −1 dva kroky po impulzu: 0, −1, 0 …',
    },
    edges: [[0, 1, 1], [1, 2, -1]],
    tags: ['chain', 'sign-flip', 'delay'],
  },
  {
    id: 'DL-NET-0016',
    status: 'KNOWN',
    name: { en: 'Sign alternator', cs: 'Střídač znaménka' },
    operation: { en: 'Alternation of sign every step', cs: 'Střídání znaménka každým krokem' },
    topology: {
      en: 'Four edges on three nodes: the source feeds both nodes and nodes 1 and 2 are cross-coupled by negative edges.',
      cs: 'Čtyři hrany na třech uzlech: zdroj napájí oba uzly a uzly 1 a 2 jsou vzájemně propojené zápornými hranami.',
    },
    behavior: {
      en: 'Output ΔL: +1, −1, +1, −1 … with no zero phases (period 2). Reference recurrence family #3 (h[t] = −h[t−1]).',
      cs: 'Výstupní ΔL: +1, −1, +1, −1 … bez nulových fází (perioda 2). Referenční rodina rekurencí #3 (h[t] = −h[t−1]).',
    },
    edges: [[0, 1, 1], [0, 2, 1], [1, 2, -1], [2, 1, -1]],
    tags: ['cycle', 'oscillation', 'period-2', 'alternation'],
  },
  {
    id: 'DL-NET-0017',
    status: 'KNOWN',
    name: { en: 'Sustained constant level', cs: 'Trvalá konstantní úroveň' },
    operation: { en: 'Memory of a constant level', cs: 'Paměť konstantní úrovně' },
    topology: {
      en: 'Four edges on three nodes: the source feeds node 1 positively and node 2 negatively, and nodes 1 and 2 are cross-coupled by negative edges.',
      cs: 'Čtyři hrany na třech uzlech: zdroj napájí uzel 1 kladně a uzel 2 záporně, uzly 1 a 2 jsou vzájemně propojené zápornými hranami.',
    },
    behavior: {
      en: 'Output ΔL stays at −1 every step (period 1), so the accumulated L falls linearly. Reference recurrence family #4 (h[t] = h[t−1]).',
      cs: 'Výstupní ΔL zůstává každý krok na −1 (perioda 1), kumulované L tedy lineárně klesá. Referenční rodina rekurencí #4 (h[t] = h[t−1]).',
    },
    edges: [[0, 1, 1], [0, 2, -1], [1, 2, -1], [2, 1, -1]],
    tags: ['cycle', 'memory', 'period-1'],
  },
  {
    id: 'DL-NET-0018',
    status: 'KNOWN',
    name: { en: 'Fibonacci accumulation', cs: 'Fibonacciho akumulace' },
    operation: { en: 'Fibonacci recurrence h[t] = h[t−1] + h[t−2]', cs: 'Fibonacciho rekurence h[t] = h[t−1] + h[t−2]' },
    topology: {
      en: 'Five positive edges on three nodes: the source feeds both nodes, both nodes return into the source, and node 1 also feeds node 2.',
      cs: 'Pět kladných hran na třech uzlech: zdroj napájí oba uzly, oba uzly se vracejí do zdroje a uzel 1 navíc napájí uzel 2.',
    },
    behavior: {
      en: 'Output ΔL: 1, 1, 2, 3, 5, 8, 13, 21 … — every term is the sum of the previous two. Reference recurrence family #11.',
      cs: 'Výstupní ΔL: 1, 1, 2, 3, 5, 8, 13, 21 … — každý člen je součtem předchozích dvou. Referenční rodina rekurencí #11.',
    },
    edges: [[0, 1, 1], [0, 2, 1], [1, 0, 1], [1, 2, 1], [2, 0, 1]],
    tags: ['cycle', 'recurrence', 'fibonacci', 'growth'],
  },
  {
    id: 'DL-NET-0019',
    status: 'KNOWN',
    name: { en: 'Geometric doubling', cs: 'Geometrické zdvojnásobení' },
    operation: { en: 'Exponential growth (×2 every two steps)', cs: 'Exponenciální růst (×2 každé dva kroky)' },
    topology: {
      en: 'Four edges on three nodes: the source feeds node 1 positively and node 2 (the output) negatively, and both nodes send a return edge to the source with the same sign.',
      cs: 'Čtyři hrany na třech uzlech: zdroj napájí uzel 1 kladně a uzel 2 (výstup) záporně a oba uzly posílají zpětnou hranu do zdroje se stejným znaménkem.',
    },
    behavior: {
      en: 'Output ΔL: −1, 0, −2, 0, −4, 0, −8 … — the magnitude doubles every two steps and odd steps stay at zero. Reference recurrence family #7 (h[t] = 2·h[t−2]).',
      cs: 'Výstupní ΔL: −1, 0, −2, 0, −4, 0, −8 … — velikost se každé dva kroky zdvojnásobí a liché kroky zůstávají nulové. Referenční rodina rekurencí #7 (h[t] = 2·h[t−2]).',
    },
    edges: [[0, 1, 1], [0, 2, -1], [1, 0, 1], [2, 0, -1]],
    tags: ['cycle', 'amplification', 'growth'],
  },
  {
    id: 'DL-NET-0020',
    status: 'KNOWN',
    name: { en: 'Three-phase oscillator', cs: 'Třífázový oscilátor' },
    operation: { en: 'Period-3 recurrence h[t] = −h[t−1] − h[t−2]', cs: 'Rekurence s periodou 3: h[t] = −h[t−1] − h[t−2]' },
    topology: {
      en: 'Five signed edges on three nodes: 0→1+, 0→2+, 1→0+, 1→2− and 2→0−.',
      cs: 'Pět znaménkových hran na třech uzlech: 0→1+, 0→2+, 1→0+, 1→2− a 2→0−.',
    },
    behavior: {
      en: 'Output ΔL repeats 1, −1, 0, 1, −1, 0 … (period 3). Reference recurrence family #10.',
      cs: 'Výstupní ΔL opakuje 1, −1, 0, 1, −1, 0 … (perioda 3). Referenční rodina rekurencí #10.',
    },
    edges: [[0, 1, 1], [0, 2, 1], [1, 0, 1], [1, 2, -1], [2, 0, -1]],
    tags: ['cycle', 'oscillation', 'period-3', 'recurrence'],
  },
  {
    id: 'DL-NET-0021',
    status: 'KNOWN',
    name: { en: 'Six-phase oscillator', cs: 'Šestifázový oscilátor' },
    operation: { en: 'Period-6 recurrence h[t] = h[t−1] − h[t−2]', cs: 'Rekurence s periodou 6: h[t] = h[t−1] − h[t−2]' },
    topology: {
      en: 'Five signed edges on three nodes: 0→1+, 0→2+, 1→0+, 1→2+ and 2→0−; only the return from the output to the source is negative.',
      cs: 'Pět znaménkových hran na třech uzlech: 0→1+, 0→2+, 1→0+, 1→2+ a 2→0−; záporná je jen zpětná hrana z výstupu do zdroje.',
    },
    behavior: {
      en: 'Output ΔL repeats 1, 1, 0, −1, −1, 0 … (period 6). Reference recurrence family #9.',
      cs: 'Výstupní ΔL opakuje 1, 1, 0, −1, −1, 0 … (perioda 6). Referenční rodina rekurencí #9.',
    },
    edges: [[0, 1, 1], [0, 2, 1], [1, 0, 1], [1, 2, 1], [2, 0, -1]],
    tags: ['cycle', 'oscillation', 'period-6', 'recurrence'],
  },
];

/* ------------------------------------------------------------------ */
/* Generated catalogue families                                       */
/* ------------------------------------------------------------------ */

const CS_NUM = { 4: 'čtyř', 5: 'pěti', 6: 'šesti', 7: 'sedmi', 8: 'osmi', 9: 'devíti', 10: 'deseti', 11: 'jedenácti' };

function chainEdges(steps, inverted) {
  const edges = [];
  for (let i = 0; i < steps; i++) edges.push([i, i + 1, inverted && i === steps - 1 ? -1 : 1]);
  return edges;
}

function ringEdges(length, inverted) {
  const edges = [[0, 1, 1]];
  for (let i = 1; i < length; i++) edges.push([i, i + 1, 1]);
  edges.push([length, 1, inverted ? -1 : 1]);
  return edges;
}

function chainTrace(steps, inverted) {
  const zeros = Array.from({ length: steps - 1 }, () => '0');
  return [...zeros, inverted ? '−1' : '+1', '0'].join(', ') + ' …';
}

function cycleTrace(length, inverted) {
  const unit = inverted
    ? Array.from({ length: 2 * length }, (_, i) => (i === length - 1 ? '+1' : i === 2 * length - 1 ? '−1' : '0'))
    : Array.from({ length }, (_, i) => (i === length - 1 ? '+1' : '0'));
  return `${unit.join(', ')}, ${unit[0]} …`;
}

function buildFamilyEntries() {
  const entries = [];
  let nextId = 22;
  const makeId = () => `DL-NET-${String(nextId++).padStart(4, '0')}`;

  for (let steps = 4; steps <= 11; steps++) {
    entries.push({
      id: makeId(),
      status: 'KNOWN',
      name: { en: `${steps}-step delay`, cs: `${CS_NUM[steps]}krokové zpoždění` },
      operation: { en: `Delay line (${steps} steps)`, cs: `Zpožďovací linka (${steps} kroků)` },
      topology: {
        en: `A linear chain of ${steps + 1} nodes with positive edges only.`,
        cs: `Lineární řetězec ${steps + 1} uzlů, všechny hrany jsou kladné.`,
      },
      behavior: {
        en: `The impulse reaches the output after ${steps} steps: ${chainTrace(steps, false)}`,
        cs: `Impulz dorazí na výstup po ${steps} krocích: ${chainTrace(steps, false)}`,
      },
      edges: chainEdges(steps, false),
      tags: ['chain', 'delay'],
    });
  }

  for (let steps = 3; steps <= 11; steps++) {
    entries.push({
      id: makeId(),
      status: 'KNOWN',
      name: { en: `Inverting ${steps}-step delay`, cs: `Zpožděná inverze o ${steps} krocích` },
      operation: { en: `Delayed sign inversion (${steps} steps)`, cs: `Zpožděná inverze znaménka (${steps} kroků)` },
      topology: {
        en: `A linear chain of ${steps + 1} nodes whose last edge is negative and the others positive.`,
        cs: `Lineární řetězec ${steps + 1} uzlů, jehož poslední hrana je záporná a ostatní kladné.`,
      },
      behavior: {
        en: `The impulse reaches the output after ${steps} steps inverted: ${chainTrace(steps, true)}`,
        cs: `Impulz dorazí na výstup po ${steps} krocích obrácený: ${chainTrace(steps, true)}`,
      },
      edges: chainEdges(steps, true),
      tags: ['chain', 'sign-flip', 'delay'],
    });
  }

  for (let length = 3; length <= 11; length++) {
    entries.push({
      id: makeId(),
      status: 'KNOWN',
      name: { en: `Pulse loop (${length} steps)`, cs: `Pulzní smyčka (${length} kroků)` },
      operation: { en: `Period-${length} pulse circulation`, cs: `Cirkulace pulzu s periodou ${length}` },
      topology: {
        en: `A positive cycle through nodes 1–${length} fed by one positive input edge 0→1; the output is node ${length} inside the cycle.`,
        cs: `Kladná smyčka přes uzly 1–${length} napájená jednou kladnou vstupní hranou 0→1; výstup je uzel ${length} uvnitř smyčky.`,
      },
      behavior: {
        en: `The impulse circulates and the output fires once every ${length} steps (period ${length}): ${cycleTrace(length, false)}`,
        cs: `Impulz cirkuluje a výstup vyšle pulz jednou za ${length} kroků (perioda ${length}): ${cycleTrace(length, false)}`,
      },
      edges: ringEdges(length, false),
      tags: ['cycle', 'oscillation', `period-${length}`],
    });
  }

  for (let length = 3; length <= 6; length++) {
    entries.push({
      id: makeId(),
      status: 'KNOWN',
      name: { en: `Negative-feedback ring (${length} nodes)`, cs: `Smyčka se zápornou zpětnou vazbou (${length} uzlů)` },
      operation: { en: `Period-${2 * length} alternation`, cs: `Alternace s periodou ${2 * length}` },
      topology: {
        en: `A cycle through nodes 1–${length} closed by a negative edge ${length}→1, fed by a positive input edge 0→1; the output is node ${length} inside the cycle.`,
        cs: `Smyčka přes uzly 1–${length} uzavřená zápornou hranou ${length}→1, napájená kladnou vstupní hranou 0→1; výstup je uzel ${length} uvnitř smyčky.`,
      },
      behavior: {
        en: `The impulse returns with a flipped sign on every round; output ΔL repeats with period ${2 * length}: ${cycleTrace(length, true)}`,
        cs: `Impulz se při každém oběhu vrací s obráceným znaménkem; výstupní ΔL se opakuje s periodou ${2 * length}: ${cycleTrace(length, true)}`,
      },
      edges: ringEdges(length, true),
      tags: ['cycle', 'oscillation', `period-${2 * length}`],
    });
  }

  entries.push(
    {
      id: makeId(),
      status: 'KNOWN',
      name: { en: 'Two-step echo', cs: 'Dvoukroková ozvěna' },
      operation: { en: 'Echo with the sign preserved (period 2)', cs: 'Ozvěna se zachováním znaménka (perioda 2)' },
      topology: {
        en: 'Three nodes with three edges: 0→1+, 0→2− and the feedback 1→0+.',
        cs: 'Tři uzly se třemi hranami: 0→1+, 0→2− a zpětná vazba 1→0+.',
      },
      behavior: {
        en: 'Output ΔL: −1, 0, −1, 0 … — the impulse returns every two steps with the same sign. Reference recurrence family #6 (h[t] = h[t−2]).',
        cs: 'Výstupní ΔL: −1, 0, −1, 0 … — impulz se vrací každé dva kroky se stejným znaménkem. Referenční rodina rekurencí #6 (h[t] = h[t−2]).',
      },
      edges: [[0, 1, 1], [0, 2, -1], [1, 0, 1]],
      tags: ['cycle', 'recurrence', 'period-2', 'echo'],
    },
    {
      id: makeId(),
      status: 'KNOWN',
      name: { en: 'Sign-inverting two-step echo', cs: 'Dvoukroková ozvěna s obrácením znaménka' },
      operation: {
        en: 'Echo with the sign inverted every two steps (period 4)',
        cs: 'Ozvěna s obrácením znaménka každé dva kroky (perioda 4)',
      },
      topology: {
        en: 'Three nodes with three edges: 0→1−, 0→2− and the feedback 1→0+.',
        cs: 'Tři uzly se třemi hranami: 0→1−, 0→2− a zpětná vazba 1→0+.',
      },
      behavior: {
        en: 'Output ΔL: −1, 0, +1, 0, −1, 0 … (period 4). Reference recurrence family #5 (h[t] = −h[t−2]).',
        cs: 'Výstupní ΔL: −1, 0, +1, 0, −1, 0 … (perioda 4). Referenční rodina rekurencí #5 (h[t] = −h[t−2]).',
      },
      edges: [[0, 1, -1], [0, 2, -1], [1, 0, 1]],
      tags: ['cycle', 'recurrence', 'period-4', 'echo'],
    },
    {
      id: makeId(),
      status: 'KNOWN',
      name: { en: 'Alternating doubling', cs: 'Střídavé zdvojnásobení' },
      operation: { en: 'Exponential growth ×(−2) every two steps', cs: 'Exponenciální růst ×(−2) každé dva kroky' },
      topology: {
        en: 'Four edges on three nodes: 0→1+, 1→0−, 1→2+ and 2→1− (the output is node 2).',
        cs: 'Čtyři hrany na třech uzlech: 0→1+, 1→0−, 1→2+ a 2→1− (výstup je uzel 2).',
      },
      behavior: {
        en: 'Output ΔL: 0, +1, 0, −2, 0, +4, 0, −8 … — the magnitude doubles every two steps and the sign alternates. Reference recurrence family #8 (h[t] = −2·h[t−2]).',
        cs: 'Výstupní ΔL: 0, +1, 0, −2, 0, +4, 0, −8 … — velikost se každé dva kroky zdvojnásobí a znaménko se střídá. Referenční rodina rekurencí #8 (h[t] = −2·h[t−2]).',
      },
      edges: [[0, 1, 1], [1, 0, -1], [1, 2, 1], [2, 1, -1]],
      tags: ['cycle', 'amplification', 'growth', 'recurrence'],
    },
    {
      id: makeId(),
      status: 'KNOWN',
      name: { en: 'Alternating Fibonacci growth', cs: 'Střídavá Fibonacciho akumulace' },
      operation: { en: 'Fibonacci recurrence with alternating sign', cs: 'Fibonacciho rekurence se střídavým znaménkem' },
      topology: {
        en: 'Five signed edges on three nodes: 0→1+, 0→2−, 1→0+, 1→2+ and 2→0−.',
        cs: 'Pět znaménkových hran na třech uzlech: 0→1+, 0→2−, 1→0+, 1→2+ a 2→0−.',
      },
      behavior: {
        en: 'Output ΔL: −1, +1, −2, +3, −5, +8, −13 … — magnitudes follow the Fibonacci numbers and the sign alternates. Reference recurrence family #12 (h[t] = −h[t−1] + h[t−2]).',
        cs: 'Výstupní ΔL: −1, +1, −2, +3, −5, +8, −13 … — velikosti sledují Fibonacciho čísla a znaménko se střídá. Referenční rodina rekurencí #12 (h[t] = −h[t−1] + h[t−2]).',
      },
      edges: [[0, 1, 1], [0, 2, -1], [1, 0, 1], [1, 2, 1], [2, 0, -1]],
      tags: ['cycle', 'recurrence', 'fibonacci', 'growth'],
    },
  );

  return entries;
}

for (const entry of buildFamilyEntries()) CATALOG.push(entry);

const hydrationCache = new Map();

export function hydrateEntry(entry) {
  const key = `${entry.source ?? 'catalog'}|${entry.id}|${serializeEdges(entry.edges)}|${entry.impulse ?? 1}|${entry.status ?? ''}`;
  if (hydrationCache.has(key)) return hydrationCache.get(key);
  const n = entry.n ?? Math.max(...entry.edges.flatMap(([u, v]) => [u, v])) + 1;
  const analysis = analyzeNetwork({
    n,
    edges: entry.edges,
    steps: 24,
    impulse: entry.impulse ?? 1,
  });
  const classification = classifyNetwork(analysis);
  const hydrated = {
    ...entry,
    n: analysis.n,
    impulse: entry.impulse ?? 1,
    analysis,
    classification,
    canonical: analysis.canonical,
    status: entry.status ?? classification.status,
    source: entry.source ?? 'catalog',
  };
  hydrationCache.set(key, hydrated);
  return hydrated;
}

export function getCatalogEntries() {
  return CATALOG.map((entry) => hydrateEntry({ ...entry, source: 'catalog' }));
}

export function readSavedEntries() {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry) => entry && Array.isArray(entry.edges) && Number.isFinite(entry.n))
      .map((entry) => hydrateEntry({ ...entry, source: 'saved' }));
  } catch {
    return [];
  }
}

export function writeSavedEntries(entries) {
  try {
    localStorage.setItem(
      SAVED_KEY,
      JSON.stringify(
        entries.map((entry) => ({
          id: entry.id,
          n: entry.n,
          edges: entry.edges,
          impulse: entry.impulse ?? 1,
          status: entry.status,
          name: entry.name,
          topology: entry.topology,
          behavior: entry.behavior,
          operation: entry.operation,
          tags: entry.tags ?? [],
          seed: entry.seed,
          savedAt: entry.savedAt,
          source: 'saved',
        })),
      ),
    );
    return true;
  } catch {
    return false;
  }
}

export function saveEntry(entry) {
  const saved = readSavedEntries();
  if (saved.some((existing) => existing.canonical === entry.canonical)) return { saved: false, reason: 'duplicate' };
  const record = {
    id: `USER-${Date.now().toString(36).toUpperCase()}`,
    n: entry.n,
    edges: entry.edges.map((edge) => edge.slice()),
    impulse: entry.impulse ?? 1,
    status: entry.classification?.status ?? entry.status ?? 'UNCLASSIFIED',
    name: {
      en: `Saved structure ${shortSignature(entry.canonical)}`,
      cs: `Uložená struktura ${shortSignature(entry.canonical)}`,
    },
    topology: {
      en: `${entry.n} nodes, ${entry.edges.length} signed edges.`,
      cs: `${entry.n} uzlů, ${entry.edges.length} hran se znaménkem.`,
    },
    behavior: {
      en: behaviorSentence(entry.analysis),
      cs: behaviorSentence(entry.analysis),
    },
    operation: { en: 'None identified', cs: 'Neznámá operace' },
    tags: entry.analysis?.labels ?? [],
    seed: entry.seed ?? null,
    savedAt: new Date().toISOString(),
    source: 'saved',
  };
  saved.push(record);
  writeSavedEntries(saved);
  hydrationCache.clear();
  return { saved: true, entry: hydrateEntry(record) };
}

export function deleteSavedEntry(id) {
  const saved = readSavedEntries().filter((entry) => entry.id !== id);
  writeSavedEntries(saved);
  hydrationCache.clear();
}

export function makeEntryFromGraph({ n, edges, seed = null, status = null, source = 'scan', name = null }) {
  const analysis = analyzeNetwork({ n, edges, steps: 24 });
  const classification = classifyNetwork(analysis);
  const canonical = serializeEdges(edges);
  return {
    id: `SCAN-${canonical.length}-${hashString(canonical)}`,
    n,
    edges: edges.map((edge) => edge.slice()),
    impulse: 1,
    seed,
    status: status ?? classification.status,
    classification,
    analysis,
    canonical,
    source,
    name: name ?? {
      en: `Scan result ${shortSignature(canonical)}`,
      cs: `Výsledek skenu ${shortSignature(canonical)}`,
    },
    operation: { en: 'None identified', cs: 'Neznámá operace' },
    topology: {
      en: `${n} nodes, ${edges.length} signed edges.`,
      cs: `${n} uzlů, ${edges.length} hran se znaménkem.`,
    },
    behavior: {
      en: behaviorSentence(analysis),
      cs: behaviorSentence(analysis),
    },
    tags: analysis.labels,
  };
}

function behaviorSentence(analysis) {
  const output = analysis.deltaOut
    .slice(0, 8)
    .map((x) => (x > 0 ? `+${x}` : x))
    .join(', ');
  const period = analysis.period ? `period ${analysis.period}` : 'period 0';
  return `ΔL: ${output} · ${period}`;
}

export function shortSignature(canonical) {
  return canonical.length > 22 ? `${canonical.slice(0, 20)}…` : canonical;
}

function hashString(text) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  return Math.abs(h).toString(36);
}

export function previewSVG(entry, width = 260, height = 124) {
  const layout = computeLayout(entry.n, entry.edges, 260, 124);
  const positions = layout.positions;
  const nodeRadius = entry.n > 7 ? 6 : 7;
  const lines = entry.edges
    .map(([u, v, s]) => {
      const a = positions.get(u);
      const b = positions.get(v);
      const colour = s > 0 ? '#5fe1ff' : '#ff9b45';
      return `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${colour}" stroke-width="1.5" stroke-opacity=".8" />`;
    })
    .join('');
  const incoming = new Array(entry.n).fill(0);
  entry.edges.forEach(([, v]) => incoming[v]++);
  const roots = entry.analysis?.cycleNodes ?? new Set();
  const nodes = Array.from({ length: entry.n }, (_, node) => {
    const p = positions.get(node);
    const merged = incoming[node] > 1;
    const ring = node === entry.n - 1 ? '#37f2c9' : node === 0 ? '#3f8cff' : merged ? '#c46bff' : 'rgba(180,220,245,.6)';
    const halo = roots.has(node) ? `<circle cx="${p.x}" cy="${p.y}" r="${nodeRadius + 4}" fill="none" stroke="#c46bff" stroke-opacity=".35" stroke-width="1" />` : '';
    return `${halo}<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${nodeRadius}" fill="#071523" stroke="${ring}" stroke-width="1.4" />`;
  }).join('');
  return `<svg viewBox="0 0 260 124" width="${width}" height="${height}" role="img" aria-hidden="true">${lines}${nodes}</svg>`;
}

export function behaviorVector(entry, length = 12) {
  const sequence = entry.analysis?.deltaOut ?? [];
  return Array.from({ length }, (_, i) => sequence[i] ?? 0);
}

export function compareEntries(a, b) {
  const va = behaviorVector(a);
  const vb = behaviorVector(b);
  const norm = va.reduce((sum, x) => sum + Math.abs(x), 0) + vb.reduce((sum, x) => sum + Math.abs(x), 0);
  const diff = va.reduce((sum, x, i) => sum + Math.abs(x - vb[i]), 0);
  const behavioral = norm === 0 ? 1 : Math.max(0, 1 - diff / norm);

  const setA = new Set(a.edges.map((edge) => edge.join(':')));
  const setB = new Set(b.edges.map((edge) => edge.join(':')));
  let shared = 0;
  for (const edge of setA) if (setB.has(edge)) shared++;
  const union = setA.size + setB.size - shared;
  const structural = union === 0 ? 1 : shared / union;

  const samePeriod = a.analysis.period === b.analysis.period;
  const sameShape = a.n === b.n && structural === 1;
  let verdict = 'different';
  if (sameShape && behavioral > 0.94) verdict = 'equivalent';
  else if (behavioral > 0.72) verdict = 'similar';
  else if (samePeriod && a.analysis.period > 0) verdict = 'period-only';

  return {
    behavioral,
    structural,
    samePeriod,
    sameShape,
    sameStatus: a.classification.status === b.classification.status,
    verdict,
    a,
    b,
  };
}

export function statusCounts(entries) {
  return entries.reduce(
    (acc, entry) => {
      const status = entry.status ?? 'UNCLASSIFIED';
      acc[status] = (acc[status] ?? 0) + 1;
      return acc;
    },
    { KNOWN: 0, UNCLASSIFIED: 0, CANDIDATE: 0 },
  );
}

export { ENGINE_ID };
