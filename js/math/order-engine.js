/**
 * Crossings and order — deterministic JavaScript ports of two reference experiments:
 *
 *   delta_l_order_lab_v08.py         (ΔL Order Lab v0.8)
 *   delta_l_intersection_lab_v05.py  (ΔL Intersection Lab v0.5)
 *
 * Both experiments keep the same linear local rule as ΔL Emergence Lab v0.1:
 *
 *     d_(t+1)(v) += s(u,v) · d_t(u),    s ∈ {−1, +1}
 *
 * and only combine contributions where chains meet. In v0.5 two chains share one
 * internal point X. In v0.8 four chains share six fixed crossings, one per pair,
 * and the only variable is the order of the three crossings along each chain.
 *
 * Nothing here is a new operation: the reference scripts verify that the coupling
 * is exactly linear (superposition residual 0). What changes with order/crossing
 * is the output trajectory, not the local law.
 */

export const ORDER_ENGINE_ID = 'delta-l.order.v0.8';
export const ORDER_SOURCE = 'delta_l_order_lab_v08.py';
export const ORDER_STEPS = 36;

export const INTERSECTION_ENGINE_ID = 'delta-l.intersection.v0.5';
export const INTERSECTION_SOURCE = 'delta_l_intersection_lab_v05.py';
export const INTERSECTION_STEPS = 12;

/**
 * Reference results of the v0.5 full census (lengths 2..5, all polarities, all
 * single internal crossings, symmetry-unique): 19,306 cases, 257 behaviour
 * classes. Recomputing the whole census in the browser is unnecessary; the
 * interactive lab simulates individual cases with the same code path.
 */
export const INTERSECTION_CENSUS = {
  cases: 19306,
  behaviourClasses: 257,
  changed: 19306,
  crossTransfer: 19306,
  amplified: 2614,
  cancelled: 2516,
  synchronized: 1988,
  maxResidual: 0,
};

/** Five fixed polarity families of v0.8 (four chains, four edges each). */
export const ORDER_FAMILIES = [
  {
    key: 'F1',
    sourceName: 'F1_vše_plus',
    signs: [
      [1, 1, 1, 1],
      [1, 1, 1, 1],
      [1, 1, 1, 1],
      [1, 1, 1, 1],
    ],
    reference: {
      behaviourClasses: 636,
      cyclic: 870,
      acyclic: 426,
      recirculating: 870,
      fullCross: 1296,
      growing: 510,
      strong: 510,
      maxAbs: 131072,
      maxGrowth: 512,
      maxResidual: 0,
    },
  },
  {
    key: 'F2',
    sourceName: 'F2_střídavé',
    signs: [
      [1, -1, 1, -1],
      [-1, 1, -1, 1],
      [1, -1, -1, 1],
      [-1, -1, 1, 1],
    ],
    reference: {
      behaviourClasses: 1213,
      cyclic: 870,
      acyclic: 426,
      recirculating: 850,
      fullCross: 1112,
      growing: 414,
      strong: 404,
      maxAbs: 19601,
      maxGrowth: 197.989899,
      maxResidual: 0,
    },
  },
  {
    key: 'F3',
    sourceName: 'F3_asymetrické',
    signs: [
      [1, 1, -1, 1],
      [-1, 1, 1, -1],
      [1, -1, 1, 1],
      [-1, -1, 1, -1],
    ],
    reference: {
      behaviourClasses: 1245,
      cyclic: 870,
      acyclic: 426,
      recirculating: 844,
      fullCross: 1112,
      growing: 416,
      strong: 414,
      maxAbs: 19601,
      maxGrowth: 210.090909,
      maxResidual: 0,
    },
  },
  {
    key: 'F4',
    sourceName: 'F4_zrcadlové_páry',
    signs: [
      [1, -1, -1, 1],
      [1, -1, -1, 1],
      [-1, 1, 1, -1],
      [-1, 1, 1, -1],
    ],
    reference: {
      behaviourClasses: 1042,
      cyclic: 870,
      acyclic: 426,
      recirculating: 858,
      fullCross: 1136,
      growing: 446,
      strong: 446,
      maxAbs: 131072,
      maxGrowth: 512,
      maxResidual: 0,
    },
  },
  {
    key: 'F5',
    sourceName: 'F5_smíšené',
    signs: [
      [-1, -1, 1, 1],
      [1, -1, 1, -1],
      [-1, 1, -1, -1],
      [1, 1, -1, 1],
    ],
    reference: {
      behaviourClasses: 1241,
      cyclic: 870,
      acyclic: 426,
      recirculating: 836,
      fullCross: 1124,
      growing: 394,
      strong: 378,
      maxAbs: 131072,
      maxGrowth: 512,
      maxResidual: 0,
    },
  },
];

export const ORDER_PEERS = [
  [1, 2, 3],
  [0, 2, 3],
  [0, 1, 3],
  [0, 1, 2],
];

/** All six permutations of [a, b, c] in a stable (lexicographic) order. */
export function permutations3(values) {
  const [a, b, c] = values;
  return [
    [a, b, c],
    [a, c, b],
    [b, a, c],
    [b, c, a],
    [c, a, b],
    [c, b, a],
  ];
}

/** 6⁴ = 1,296 orderings: one of six permutations of the three peers per chain. */
export function allOrderings() {
  const perms = ORDER_PEERS.map((peers) => permutations3(peers));
  const out = [];
  for (const o0 of perms[0]) {
    for (const o1 of perms[1]) {
      for (const o2 of perms[2]) {
        for (const o3 of perms[3]) out.push([o0, o1, o2, o3]);
      }
    }
  }
  return out;
}

export function orderKey(orders) {
  return orders.map((order) => order.join(',')).join('|');
}

/** Adjacent transpositions: one swap of two neighbouring crossings on one chain. */
export function adjacentSwapNeighbours(orders) {
  const out = [];
  for (let c = 0; c < orders.length; c++) {
    for (const i of [0, 1]) {
      const next = orders.map((order) => order.slice());
      [next[c][i], next[c][i + 1]] = [next[c][i + 1], next[c][i]];
      out.push(next);
    }
  }
  return out;
}

function findRoot(parent, x) {
  let root = x;
  while (parent[root] !== root) root = parent[root];
  while (parent[x] !== root) {
    const next = parent[x];
    parent[x] = root;
    x = next;
  }
  return root;
}

/**
 * Build the merged graph. orders[c] lists the other chains in the order in
 * which chain c meets them: orders[0] = [2, 1, 3] means X02 at position 1,
 * X01 at position 2, X03 at position 3. Position p on chain a and position q
 * on chain b that refer to the same pair (a, b) are merged into one node.
 */
export function buildOrderGraph(signs, orders) {
  const k = signs.length;
  const lengths = signs.map((seq) => seq.length);
  const rawId = [];
  const rawNodes = [];
  for (let c = 0; c < k; c++) {
    for (let p = 0; p <= lengths[c]; p++) {
      rawId.push(rawNodes.length);
      rawNodes.push([c, p]);
    }
  }
  // rawId lookup table: rawIndex[c][p]
  const rawIndex = [];
  let cursor = 0;
  for (let c = 0; c < k; c++) {
    const row = [];
    for (let p = 0; p <= lengths[c]; p++) row.push(cursor++);
    rawIndex.push(row);
  }

  const parent = Array.from({ length: rawNodes.length }, (_, i) => i);
  const intersections = [];
  for (let a = 0; a < k; a++) {
    for (let b = a + 1; b < k; b++) {
      const pa = orders[a].indexOf(b) + 1;
      const pb = orders[b].indexOf(a) + 1;
      intersections.push([a, pa, b, pb]);
      const ra = findRoot(parent, rawIndex[a][pa]);
      const rb = findRoot(parent, rawIndex[b][pb]);
      if (ra !== rb) parent[rb] = ra;
    }
  }

  const rootToMerged = new Map();
  const merged = [];
  for (let c = 0; c < k; c++) {
    const row = [];
    for (let p = 0; p <= lengths[c]; p++) {
      const root = findRoot(parent, rawIndex[c][p]);
      if (!rootToMerged.has(root)) rootToMerged.set(root, rootToMerged.size);
      row.push(rootToMerged.get(root));
    }
    merged.push(row);
  }

  const edges = [];
  for (let c = 0; c < k; c++) {
    for (let p = 0; p < lengths[c]; p++) {
      edges.push([merged[c][p], merged[c][p + 1], signs[c][p]]);
    }
  }
  const inputs = merged.map((row) => row[0]);
  const outputs = merged.map((row) => row[row.length - 1]);
  return { n: rootToMerged.size, edges, inputs, outputs, intersections };
}

export function hasCycle(n, edges) {
  const out = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) out[u].push(v);
  const color = new Uint8Array(n);
  const visit = (u) => {
    color[u] = 1;
    for (const v of out[u]) {
      if (color[v] === 1) return true;
      if (color[v] === 0 && visit(v)) return true;
    }
    color[u] = 2;
    return false;
  };
  for (let i = 0; i < n; i++) {
    if (color[i] === 0 && visit(i)) return true;
  }
  return false;
}

/** The reference rule, iterated for `steps` discrete steps. */
export function simulateOrderGraph(n, edges, inputs, outputs, steps, activeInputs) {
  let cur = new Array(n).fill(0);
  for (const i of activeInputs) cur[inputs[i]] += 1;
  const outs = outputs.map(() => new Array(steps));
  for (let t = 0; t < steps; t++) {
    const nxt = new Array(n).fill(0);
    for (const [u, v, s] of edges) {
      if (cur[u] !== 0) nxt[v] += s * cur[u];
    }
    for (let j = 0; j < outputs.length; j++) outs[j][t] = nxt[outputs[j]];
    cur = nxt;
  }
  return outs;
}

const absSum = (seq) => seq.reduce((sum, x) => sum + Math.abs(x), 0);

export function behaviorSignature(outputs) {
  return outputs.map((seq) => seq.join(',')).join('|');
}

/** Port of v0.8 analyze(): one ordering of one family, 36 steps by default. */
export function analyzeOrderCase(familyKey, signs, orders, steps = ORDER_STEPS) {
  const k = signs.length;
  const { n, edges, inputs, outputs, intersections } = buildOrderGraph(signs, orders);
  const cycle = hasCycle(n, edges);
  const combined = simulateOrderGraph(n, edges, inputs, outputs, steps, Array.from({ length: k }, (_, i) => i));
  const basis = [];
  for (let src = 0; src < k; src++) {
    basis.push(simulateOrderGraph(n, edges, inputs, outputs, steps, [src]));
  }

  let residualMax = 0;
  for (let outIdx = 0; outIdx < k; outIdx++) {
    for (let t = 0; t < steps; t++) {
      let predicted = 0;
      for (let src = 0; src < k; src++) predicted += basis[src][outIdx][t];
      residualMax = Math.max(residualMax, Math.abs(combined[outIdx][t] - predicted));
    }
  }

  let crossChannels = 0;
  let echoes = 0;
  for (let src = 0; src < k; src++) {
    for (let outIdx = 0; outIdx < k; outIdx++) {
      const seq = basis[src][outIdx];
      if (src !== outIdx && absSum(seq) > 0) crossChannels += 1;
      if (seq.filter((x) => x !== 0).length > 1) echoes += 1;
    }
  }

  const longestDirect = Math.max(...signs.map((s) => s.length));
  let lateActivity = 0;
  for (const seq of combined) {
    for (let t = longestDirect; t < steps; t++) if (seq[t] !== 0) lateActivity += 1;
  }

  let maxAbs = 0;
  for (const seq of combined) for (const x of seq) maxAbs = Math.max(maxAbs, Math.abs(x));

  const half = Math.max(1, Math.floor(steps / 2));
  let firstPeak = 0;
  let secondPeak = 0;
  for (const seq of combined) {
    for (let t = 0; t < half; t++) firstPeak = Math.max(firstPeak, Math.abs(seq[t]));
    for (let t = half; t < steps; t++) secondPeak = Math.max(secondPeak, Math.abs(seq[t]));
  }
  const growthRatio = secondPeak / Math.max(1, firstPeak);

  let synchronizedPairs = 0;
  for (let a = 0; a < k; a++) {
    for (let b = a + 1; b < k; b++) {
      if (combined[a].join(',') === combined[b].join(',') && combined[a].some((x) => x !== 0)) {
        synchronizedPairs += 1;
      }
    }
  }

  const labels = [];
  if (cycle) labels.push('cycle');
  if (lateActivity) labels.push('late-activity');
  if (echoes) labels.push('echoes');
  if (crossChannels === k * (k - 1)) labels.push('full-cross-coupling');
  else if (crossChannels) labels.push('partial-cross-coupling');
  if (synchronizedPairs) labels.push('synchronization');
  if (growthRatio >= 2) labels.push('growing');
  if (maxAbs >= 16) labels.push('strong-amplification');

  let score = 0;
  if (cycle) score += 2;
  score += 0.35 * crossChannels;
  score += 0.45 * Math.min(echoes, 16);
  score += 0.12 * Math.min(lateActivity, 60);
  score += 0.8 * synchronizedPairs;
  score += 1.1 * Math.log2(Math.max(1, growthRatio));
  score += 0.65 * Math.log2(1 + maxAbs);

  const round6 = (value) => Math.round(value * 1e6) / 1e6;
  return {
    family: familyKey,
    signs,
    orders,
    intersections,
    nodeCount: n,
    edgeCount: edges.length,
    cycle,
    combined,
    basis,
    residualMax,
    crossChannels,
    echoes,
    lateActivity,
    maxAbs,
    growthRatio: round6(growthRatio),
    synchronizedPairs,
    behaviour: behaviorSignature(combined),
    labels,
    score: round6(score),
  };
}

export function outputDistance(a, b) {
  let distance = 0;
  for (let j = 0; j < a.combined.length; j++) {
    for (let t = 0; t < a.combined[j].length; t++) {
      distance += Math.abs(a.combined[j][t] - b.combined[j][t]);
    }
  }
  return distance;
}

function findBestSingleSwap(cases) {
  const lookup = new Map(cases.map((entry) => [orderKey(entry.orders), entry]));
  const seen = new Set();
  let best = null;
  for (const c of cases) {
    const keyA = orderKey(c.orders);
    for (const neighbour of adjacentSwapNeighbours(c.orders)) {
      const keyB = orderKey(neighbour);
      const other = lookup.get(keyB);
      if (!other) continue;
      const pairKey = keyA < keyB ? `${keyA}::${keyB}` : `${keyB}::${keyA}`;
      if (seen.has(pairKey)) continue;
      seen.add(pairKey);
      const distance = outputDistance(c, other);
      const amplitudeDelta = Math.abs(c.maxAbs - other.maxAbs);
      const growthDelta = Math.abs(c.growthRatio - other.growthRatio);
      const cycleFlip = Number(c.cycle !== other.cycle);
      const score =
        Math.log2(1 + distance) +
        1.5 * Math.log2(1 + amplitudeDelta) +
        1.2 * Math.log2(1 + growthDelta) +
        4 * cycleFlip;
      const row = [score, distance, amplitudeDelta, growthDelta, cycleFlip, c, other];
      if (!best || compareRows(row, best) > 0) best = row;
    }
  }
  if (!best) return null;
  const [score, distance, amplitudeDelta, growthDelta, cycleFlip, a, b] = best;
  return { score, distance, amplitudeDelta, growthDelta, cycleFlip, a, b };
}

function compareRows(a, b) {
  for (let i = 0; i < 5; i++) {
    if (a[i] !== b[i]) return a[i] > b[i] ? 1 : -1;
  }
  return 0;
}

const familyCache = new Map();

/**
 * Exhaustive pass over one family: all 1,296 orderings, their behaviour classes
 * and the pair differing by a single adjacent swap with the largest separation.
 * Results are cached per family.
 */
export function analyzeOrderFamily(familyKey, steps = ORDER_STEPS) {
  const cacheKey = `${familyKey}:${steps}`;
  if (familyCache.has(cacheKey)) return familyCache.get(cacheKey);
  const family = ORDER_FAMILIES.find((entry) => entry.key === familyKey) ?? ORDER_FAMILIES[0];
  const orderings = allOrderings();
  const cases = orderings.map((orders) => analyzeOrderCase(family.key, family.signs, orders, steps));
  const behaviour = new Set(cases.map((entry) => entry.behaviour));
  const stats = {
    cases: cases.length,
    behaviourClasses: behaviour.size,
    cyclic: cases.filter((entry) => entry.cycle).length,
    acyclic: cases.filter((entry) => !entry.cycle).length,
    recirculating: cases.filter((entry) => entry.cycle && entry.lateActivity > 0).length,
    fullCross: cases.filter((entry) => entry.crossChannels === 12).length,
    growing: cases.filter((entry) => entry.growthRatio >= 2).length,
    strong: cases.filter((entry) => entry.maxAbs >= 16).length,
    maxAbs: cases.reduce((max, entry) => Math.max(max, entry.maxAbs), 0),
    maxGrowth: cases.reduce((max, entry) => Math.max(max, entry.growthRatio), 0),
    maxResidual: cases.reduce((max, entry) => Math.max(max, entry.residualMax), 0),
  };
  const bestSwap = findBestSingleSwap(cases);
  const result = { family, orders: orderings, cases, stats, bestSwap };
  familyCache.set(cacheKey, result);
  return result;
}

export function findOrderingCase(familyResult, orders) {
  const key = orderKey(orders);
  return familyResult.cases.find((entry) => orderKey(entry.orders) === key) ?? null;
}

/* ------------------------------------------------------------------ */
/* v0.5 — two chains, one shared internal point X                     */
/* ------------------------------------------------------------------ */

export function isolatedChain(signs, steps = INTERSECTION_STEPS) {
  const n = signs.length + 1;
  let cur = new Array(n).fill(0);
  cur[0] = 1;
  const out = new Array(steps);
  for (let t = 0; t < steps; t++) {
    const nxt = new Array(n).fill(0);
    for (let i = 0; i < signs.length; i++) nxt[i + 1] += signs[i] * cur[i];
    out[t] = nxt[n - 1];
    cur = nxt;
  }
  return out;
}

/**
 * Merge A[posA] with B[posB] into X. Terminal names follow the reference script:
 * A0..A_lenA and B0..B_lenB, with the merged node called X.
 */
export function buildCoupled(lenA, lenB, signsA, signsB, posA, posB) {
  const names = [];
  const index = new Map();
  const add = (name) => {
    if (!index.has(name)) {
      index.set(name, names.length);
      names.push(name);
    }
    return index.get(name);
  };
  const aName = (i) => (i === posA ? 'X' : `A${i}`);
  const bName = (j) => (j === posB ? 'X' : `B${j}`);
  for (let i = 0; i <= lenA; i++) add(aName(i));
  for (let j = 0; j <= lenB; j++) add(bName(j));

  const edges = [];
  for (let i = 0; i < lenA; i++) edges.push([add(aName(i)), add(aName(i + 1)), signsA[i]]);
  for (let j = 0; j < lenB; j++) edges.push([add(bName(j)), add(bName(j + 1)), signsB[j]]);

  return {
    n: names.length,
    edges,
    terminals: {
      aIn: index.get('A0'),
      aOut: index.get(`A${lenA}`),
      bIn: index.get('B0'),
      bOut: index.get(`B${lenB}`),
      x: index.get('X'),
    },
    names,
  };
}

export function simulateCoupled(n, edges, terminals, steps, inputA = 0, inputB = 0) {
  let cur = new Array(n).fill(0);
  cur[terminals.aIn] = inputA;
  cur[terminals.bIn] = inputB;
  const outA = new Array(steps);
  const outB = new Array(steps);
  for (let t = 0; t < steps; t++) {
    const nxt = new Array(n).fill(0);
    for (const [u, v, s] of edges) nxt[v] += s * cur[u];
    outA[t] = nxt[terminals.aOut];
    outB[t] = nxt[terminals.bOut];
    cur = nxt;
  }
  return { outA, outB };
}

/** Port of v0.5 analyze_case(). */
export function analyzeIntersectionCase({
  lenA,
  lenB,
  signsA,
  signsB,
  posA,
  posB,
  steps = INTERSECTION_STEPS,
}) {
  const isolatedA = isolatedChain(signsA, steps);
  const isolatedB = isolatedChain(signsB, steps);
  const { n, edges, terminals } = buildCoupled(lenA, lenB, signsA, signsB, posA, posB);
  const both = simulateCoupled(n, edges, terminals, steps, 1, 1);
  const aOnly = simulateCoupled(n, edges, terminals, steps, 1, 0);
  const bOnly = simulateCoupled(n, edges, terminals, steps, 0, 1);

  const effectA = both.outA.map((x, i) => x - isolatedA[i]);
  const effectB = both.outB.map((x, i) => x - isolatedB[i]);
  const residualA = both.outA.map((x, i) => x - (aOnly.outA[i] + bOnly.outA[i]));
  const residualB = both.outB.map((x, i) => x - (aOnly.outB[i] + bOnly.outB[i]));

  const effectL1 = absSum(effectA) + absSum(effectB);
  const crossL1 = absSum(aOnly.outB) + absSum(bOnly.outA);
  const baselinePeak = Math.max(1, ...isolatedA.map(Math.abs), ...isolatedB.map(Math.abs));
  const coupledPeak = Math.max(0, ...both.outA.map(Math.abs), ...both.outB.map(Math.abs));
  const amplification = Math.max(0, coupledPeak - baselinePeak);

  let cancellation = 0;
  for (const [base, coupled] of [
    [isolatedA, both.outA],
    [isolatedB, both.outB],
  ]) {
    for (let t = 0; t < steps; t++) if (base[t] !== 0 && coupled[t] === 0) cancellation += 1;
  }

  const synchronization = both.outA.join(',') === both.outB.join(',') && both.outA.some((x) => x !== 0);
  const multiPulse =
    both.outA.filter((x) => x !== 0).length > 1 || both.outB.filter((x) => x !== 0).length > 1;

  const labels = [];
  if (effectL1) labels.push('changed-output');
  if (crossL1) labels.push('cross-transfer');
  if (amplification) labels.push('amplification');
  if (cancellation) labels.push('cancellation');
  if (synchronization) labels.push('synchronization');
  if (multiPulse) labels.push('multi-pulse');
  labels.push(posA === posB ? 'simultaneous-arrival' : 'time-shifted-arrival');

  const maxResidual = Math.max(0, ...residualA.map(Math.abs), ...residualB.map(Math.abs));
  return {
    lenA,
    lenB,
    signsA,
    signsB,
    posA,
    posB,
    isolatedA,
    isolatedB,
    bothA: both.outA,
    bothB: both.outB,
    aOnlyA: aOnly.outA,
    aOnlyB: aOnly.outB,
    bOnlyA: bOnly.outA,
    bOnlyB: bOnly.outB,
    effectA,
    effectB,
    residualA,
    residualB,
    maxResidual,
    effectL1,
    crossL1,
    amplification,
    cancellation,
    synchronization: Number(synchronization),
    multiPulse: Number(multiPulse),
    labels,
    graph: { n, edges, terminals, names: [] },
  };
}

/** Curated starting cases for the two-chain mode (from the v0.5 demo ranking). */
export const INTERSECTION_PRESETS = [
  {
    id: 'sync',
    lenA: 3,
    lenB: 3,
    signsA: [-1, -1, -1],
    signsB: [-1, -1, -1],
    posA: 1,
    posB: 1,
  },
  {
    id: 'cancel',
    lenA: 2,
    lenB: 2,
    signsA: [-1, -1],
    signsB: [1, -1],
    posA: 1,
    posB: 1,
  },
  {
    id: 'amplify',
    lenA: 2,
    lenB: 2,
    signsA: [-1, -1],
    signsB: [-1, 1],
    posA: 1,
    posB: 1,
  },
  {
    id: 'skew',
    lenA: 4,
    lenB: 3,
    signsA: [1, 1, -1, 1],
    signsB: [-1, 1, 1],
    posA: 1,
    posB: 2,
  },
  {
    id: 'multi',
    lenA: 4,
    lenB: 4,
    signsA: [1, 1, 1, -1],
    signsB: [1, -1, 1, 1],
    posA: 1,
    posB: 3,
  },
];
