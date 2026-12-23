/**
 * ΔL mathematical core — propagation network.
 *
 * This module is a faithful JavaScript port of the local rule used in
 * Reference/delta_l_emergence_lab.py (ΔL Emergence Lab v0.1):
 *
 *     d_(t+1)(v) = Σ  polarity(u,v) · d_t(u)
 *     L_(t+1)    = L_t + d_(t+1)
 *
 * An impulse is injected into node 0 at t = 0. Contributions that reach the
 * same node in the same step are summed. The engine is deterministic,
 * finite and contains no randomness during a run — randomness is used only
 * to generate the initial topology from a seed.
 *
 * The engine deliberately contains no visualisation code and no UI strings.
 * It can run inside a Web Worker.
 */

export const ENGINE_ID = 'delta-l.network.v0.1';
export const ALGORITHM_SOURCE = 'delta_l_emergence_lab.py (ΔL Emergence Lab v0.1)';

export const DEFAULT_ANALYSIS_STEPS = 24;

/* ------------------------------------------------------------------ */
/* Deterministic pseudo-random numbers                                 */
/* ------------------------------------------------------------------ */

export function normalizeSeed(value, fallback = 20260826) {
  const text = String(value ?? '').trim();
  if (text === '') return fallback;
  const parsed = Number(text);
  if (Number.isFinite(parsed)) return Math.trunc(parsed) >>> 0;
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0 || fallback;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* Graph basics                                                        */
/* ------------------------------------------------------------------ */

export function buildAdjacency(n, edges) {
  const out = Array.from({ length: n }, () => []);
  const incoming = Array.from({ length: n }, () => []);
  edges.forEach((edge, index) => {
    const [u, v, s] = edge;
    out[u].push({ v, s, index });
    incoming[v].push({ u, s, index });
  });
  return { out, incoming };
}

export function isReachable(n, edges) {
  const { out } = buildAdjacency(n, edges);
  const target = n - 1;
  const seen = new Set([0]);
  const stack = [0];
  while (stack.length) {
    const u = stack.pop();
    if (u === target) return true;
    for (const { v } of out[u]) {
      if (!seen.has(v)) {
        seen.add(v);
        stack.push(v);
      }
    }
  }
  return false;
}

export function hasCycle(n, edges) {
  const { out } = buildAdjacency(n, edges);
  const colour = new Uint8Array(n);
  const walk = (u) => {
    colour[u] = 1;
    for (const { v } of out[u]) {
      if (colour[v] === 1) return true;
      if (colour[v] === 0 && walk(v)) return true;
    }
    colour[u] = 2;
    return false;
  };
  for (let i = 0; i < n; i++) if (colour[i] === 0 && walk(i)) return true;
  return false;
}

/** Edges that belong to at least one directed cycle (Tarjan SCC). */
export function cycleEdgeSet(n, edges) {
  const { out, incoming } = buildAdjacency(n, edges);
  const index = new Int32Array(n).fill(-1);
  const low = new Int32Array(n);
  const onStack = new Uint8Array(n);
  const stack = [];
  let counter = 0;
  const component = new Int32Array(n).fill(-1);
  const sizes = [];

  const strongConnect = (v) => {
    index[v] = counter;
    low[v] = counter;
    counter++;
    stack.push(v);
    onStack[v] = 1;
    for (const { v: w } of out[v]) {
      if (index[w] === -1) {
        strongConnect(w);
        low[v] = Math.min(low[v], low[w]);
      } else if (onStack[w]) {
        low[v] = Math.min(low[v], index[w]);
      }
    }
    if (low[v] === index[v]) {
      const comp = sizes.length;
      let size = 0;
      let w;
      do {
        w = stack.pop();
        onStack[w] = 0;
        component[w] = comp;
        size++;
      } while (w !== v);
      sizes.push(size);
    }
  };

  for (let i = 0; i < n; i++) if (index[i] === -1) strongConnect(i);

  const cycleNodes = new Set();
  for (let i = 0; i < n; i++) if (sizes[component[i]] > 1) cycleNodes.add(i);
  const cycleEdges = new Set();
  edges.forEach(([u, v], i) => {
    if (sizes[component[u]] > 1 && component[u] === component[v]) cycleEdges.add(i);
    if (u === v) {
      cycleEdges.add(i);
      cycleNodes.add(u);
    }
  });
  return { cycleNodes, cycleEdges, sccCount: sizes.length, incoming };
}

export function countSimplePaths(n, edges, cap = 1000) {
  const { out } = buildAdjacency(n, edges);
  const target = n - 1;
  let count = 0;
  const walk = (u, seen) => {
    if (count >= cap) return;
    if (u === target) {
      count++;
      return;
    }
    for (const { v } of out[u]) {
      if (!seen.has(v)) {
        const nextSeen = new Set(seen);
        nextSeen.add(v);
        walk(v, nextSeen);
      }
    }
  };
  walk(0, new Set([0]));
  return count;
}

/* ------------------------------------------------------------------ */
/* Simulation                                                          */
/* ------------------------------------------------------------------ */

/**
 * Pure simulation used for analysis and in the worker.
 * Returns the ΔL output sequence, accumulated output sequence, and the
 * full trace of per-node deltas and states.
 */
export function simulateNetwork(n, edges, steps = DEFAULT_ANALYSIS_STEPS, impulse = 1) {
  const target = n - 1;
  let current = new Float64Array(n);
  current[0] = impulse;
  const state = new Float64Array(n);
  const deltaOut = [];
  const stateOut = [];
  const trace = [];

  for (let t = 0; t < steps; t++) {
    const next = new Float64Array(n);
    const activeEdges = [];
    edges.forEach(([u, v, s], edgeIndex) => {
      const contribution = s * current[u];
      if (contribution !== 0) {
        next[v] += contribution;
        activeEdges.push({ edgeIndex, value: contribution });
      }
    });
    for (let i = 0; i < n; i++) state[i] += next[i];
    deltaOut.push(next[target]);
    stateOut.push(state[target]);
    trace.push({
      step: t + 1,
      delta: Array.from(next),
      state: Array.from(state),
      activeEdges,
      currentBefore: Array.from(current),
    });
    current = next;
  }

  return {
    n,
    edges,
    impulse,
    steps,
    deltaOut,
    stateOut,
    trace,
  };
}

export function periodOf(sequence, maxPeriod = 12) {
  const len = sequence.length;
  for (let p = 1; p <= Math.min(maxPeriod, Math.floor(len / 2)); p++) {
    const tail = sequence.slice(-p);
    const previous = sequence.slice(-2 * p, -p);
    const equal = tail.every((value, i) => value === previous[i]);
    if (equal && tail.some((value) => value !== 0)) return p;
  }
  return 0;
}

export function round(value, places = 4) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

/* ------------------------------------------------------------------ */
/* Analysis                                                            */
/* ------------------------------------------------------------------ */

export function analyzeNetwork({ n, edges, steps = DEFAULT_ANALYSIS_STEPS, impulse = 1 }) {
  const simulation = simulateNetwork(n, edges, steps, impulse);
  const { out, incoming } = buildAdjacency(n, edges);
  const { cycleNodes, cycleEdges } = cycleEdgeSet(n, edges);
  const branches = out.filter((list) => list.length > 1).length;
  const merges = incoming.filter((list) => list.length > 1).length;
  const cycle = cycleEdges.size > 0;
  const paths = countSimplePaths(n, edges);
  const period = periodOf(simulation.deltaOut);
  const sensitivity = edgeSensitivity(n, edges, simulation.deltaOut, steps, impulse);

  const labels = [];
  if (cycle) labels.push('cycle');
  if (branches) labels.push('branch');
  if (merges) labels.push('merge');
  if (period) labels.push(`period-${period}`);
  if (simulation.deltaOut.some((x) => x > 0) && simulation.deltaOut.some((x) => x < 0)) {
    labels.push('polarity-change');
  }
  if (simulation.deltaOut.some((x) => Math.abs(x) > 1)) labels.push('amplification');
  if (
    simulation.stateOut.length &&
    simulation.stateOut[simulation.stateOut.length - 1] === 0 &&
    simulation.stateOut.some((x) => x !== 0)
  ) {
    labels.push('return-to-zero');
  }
  if (new Set(simulation.deltaOut).size >= 4) labels.push('rich-trace');

  let score = 0;
  score += cycle ? 1.5 : 0;
  score += 0.8 * Math.min(branches, 3) + 0.9 * Math.min(merges, 3);
  score += 0.7 * Math.log2(1 + paths);
  score += period ? 1.7 : 0;
  score += 0.8 * Math.min(sensitivity, 6);
  score += simulation.stateOut.at(-1) === 0 && simulation.stateOut.some((x) => x !== 0) ? 1.2 : 0;
  score += labels.includes('polarity-change') ? 0.8 : 0;
  score += 0.15 * Math.min(new Set(simulation.deltaOut).size, 8);
  score -= 0.08 * edges.length;
  if (Math.max(...simulation.deltaOut.map(Math.abs), 0) > 256) score -= 2;

  return {
    n,
    edges,
    steps,
    impulse,
    deltaOut: simulation.deltaOut,
    stateOut: simulation.stateOut,
    trace: simulation.trace,
    canonical: serializeEdges(edges),
    target: n - 1,
    cycle,
    cycleNodes,
    cycleEdges,
    branches,
    merges,
    paths,
    period,
    sensitivity: round(sensitivity, 6),
    labels,
    score: round(score, 4),
    reachable: isReachable(n, edges),
  };
}

function edgeSensitivity(n, edges, baseline, steps, impulse) {
  if (!edges.length) return 0;
  const scale = 1 + baseline.reduce((sum, x) => sum + Math.abs(x), 0);
  let total = 0;
  edges.forEach(([u, v, s], i) => {
    const altEdges = edges.map((edge) => edge.slice());
    altEdges[i] = [u, v, -s];
    const alt = simulateNetwork(n, altEdges, steps, impulse).deltaOut;
    let diff = 0;
    for (let k = 0; k < baseline.length; k++) diff += Math.abs(baseline[k] - (alt[k] ?? 0));
    total += diff / scale;
  });
  return total / edges.length;
}

export function serializeEdges(edges) {
  return edges
    .map(([u, v, s]) => [u, v, s])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])
    .map(([u, v, s]) => `${u}>${v}:${s > 0 ? '+' : '-'}`)
    .join(';');
}

export function parseEdgeDSL(text) {
  const cleaned = String(text ?? '').trim();
  if (!cleaned) throw new Error('EMPTY');
  const tokens = cleaned
    .replace(/\n/g, ';')
    .replace(/\s*(?:,|;)\s*/g, ';')
    .split(';')
    .map((token) => token.trim())
    .filter(Boolean);

  const edges = [];
  const nodes = new Set([0]);
  for (const token of tokens) {
    const match = token.match(/^(\d+)\s*(?:-{0,2}>|→|—>)\s*(\d+)\s*:?\s*([+-])(?:1)?$/);
    if (!match) throw new Error(`TOKEN:${token}`);
    const u = Number(match[1]);
    const v = Number(match[2]);
    if (!Number.isInteger(u) || !Number.isInteger(v) || u === v) throw new Error(`TOKEN:${token}`);
    if (u > 63 || v > 63) throw new Error('TOO_MANY_NODES');
    edges.push([u, v, match[3] === '+' ? 1 : -1]);
    nodes.add(u);
    nodes.add(v);
  }
  const n = Math.max(...nodes) + 1;
  if (n < 2 || n > 12) throw new Error('NODE_RANGE');
  if (!isReachable(n, edges)) throw new Error('UNREACHABLE');
  return { n, edges };
}

/* ------------------------------------------------------------------ */
/* Recognition — only motifs verified against the local rule           */
/* ------------------------------------------------------------------ */

const KNOWN_MOTIFS = [
  {
    id: 'direct-transmission',
    edges: [[0, 1, 1]],
    operationKey: 'identity',
    expect: (a) => a.deltaOut[0] === 1,
  },
  {
    id: 'sign-inversion',
    edges: [[0, 1, -1]],
    operationKey: 'negation',
    expect: (a) => a.deltaOut[0] === -1,
  },
  {
    id: 'fan-out',
    edges: [[0, 1, 1], [0, 2, 1]],
    operationKey: 'copy',
    expect: (a) => a.deltaOut[0] === 1,
  },
  {
    id: 'coincident-sum',
    edges: [[0, 1, 1], [0, 2, 1], [1, 3, 1], [2, 3, 1]],
    operationKey: 'addition',
    expect: (a) => a.deltaOut[1] === 2,
  },
  {
    id: 'destructive-merge',
    edges: [[0, 1, 1], [0, 2, -1], [1, 3, 1], [2, 3, 1]],
    operationKey: 'cancellation',
    expect: (a) => a.deltaOut.every((x) => x === 0),
  },
  {
    id: 'negative-feedback-oscillator',
    edges: [[0, 1, 1], [1, 2, 1], [2, 1, -1]],
    operationKey: 'oscillator',
    expect: (a) =>
      a.period === 4 &&
      a.deltaOut[1] === 1 &&
      a.deltaOut[2] === 0 &&
      a.deltaOut[3] === -1,
  },
  {
    id: 'positive-feedback-loop',
    edges: [[0, 1, 1], [1, 2, 1], [2, 1, 1]],
    operationKey: 'pulse-loop',
    expect: (a) => a.period === 2,
  },
  /* The following ten motifs are verified three-node realisations of recurrence
     families listed in Reference/…/RODINY_REKURENCI.json (family number in
     the comment). Their output was re-verified against the local rule. */
  {
    id: 'sign-alternator', // family 3: h[t] = −h[t−1]
    edges: [[0, 1, 1], [0, 2, 1], [1, 2, -1], [2, 1, -1]],
    operationKey: 'alternator',
    expect: (a) =>
      a.period === 2 && a.deltaOut[0] === 1 && a.deltaOut[1] === -1 && a.deltaOut[2] === 1 && a.deltaOut[3] === -1,
  },
  {
    id: 'constant-latch', // family 4: h[t] = h[t−1]
    edges: [[0, 1, 1], [0, 2, -1], [1, 2, -1], [2, 1, -1]],
    operationKey: 'latch',
    expect: (a) => a.period === 1 && a.deltaOut.every((x) => x === -1),
  },
  {
    id: 'fibonacci-accumulator', // family 11: h[t] = h[t−1] + h[t−2]
    edges: [[0, 1, 1], [0, 2, 1], [1, 0, 1], [1, 2, 1], [2, 0, 1]],
    operationKey: 'fibonacci',
    expect: (a) => {
      const expected = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55];
      return expected.every((value, index) => a.deltaOut[index] === value);
    },
  },
  {
    id: 'geometric-doubling', // family 7: h[t] = 2·h[t−2]
    edges: [[0, 1, 1], [0, 2, -1], [1, 0, 1], [2, 0, -1]],
    operationKey: 'doubling',
    expect: (a) => {
      for (let k = 0; k < 12; k++) {
        if (a.deltaOut[2 * k] !== -(2 ** k)) return false;
        if (a.deltaOut[2 * k + 1] !== 0) return false;
      }
      return true;
    },
  },
  {
    id: 'three-phase-oscillator', // family 10: h[t] = −h[t−1] − h[t−2]
    edges: [[0, 1, 1], [0, 2, 1], [1, 0, 1], [1, 2, -1], [2, 0, -1]],
    operationKey: 'period-3',
    expect: (a) => a.period === 3 && a.deltaOut[0] === 1 && a.deltaOut[1] === -1 && a.deltaOut[2] === 0 && a.deltaOut[3] === 1,
  },
  {
    id: 'six-phase-oscillator', // family 9: h[t] = h[t−1] − h[t−2]
    edges: [[0, 1, 1], [0, 2, 1], [1, 0, 1], [1, 2, 1], [2, 0, -1]],
    operationKey: 'period-6',
    expect: (a) => {
      const cycle = [1, 1, 0, -1, -1, 0];
      return a.period === 6 && cycle.every((value, index) => a.deltaOut[index] === value) && a.deltaOut[6] === 1;
    },
  },
  {
    id: 'preserving-two-step-echo', // family 6: h[t] = h[t−2]
    edges: [[0, 1, 1], [0, 2, -1], [1, 0, 1]],
    operationKey: 'echo-2',
    expect: (a) => a.period === 2 && a.deltaOut[0] === -1 && a.deltaOut[1] === 0 && a.deltaOut[2] === -1,
  },
  {
    id: 'inverting-two-step-echo', // family 5: h[t] = −h[t−2]
    edges: [[0, 1, -1], [0, 2, -1], [1, 0, 1]],
    operationKey: 'echo-invert-2',
    expect: (a) => a.period === 4 && a.deltaOut[0] === -1 && a.deltaOut[1] === 0 && a.deltaOut[2] === 1 && a.deltaOut[3] === 0,
  },
  {
    id: 'alternating-doubling', // family 8: h[t] = −2·h[t−2]
    edges: [[0, 1, 1], [1, 0, -1], [1, 2, 1], [2, 1, -1]],
    operationKey: 'doubling-alt',
    expect: (a) => {
      for (let k = 0; k < 12; k++) {
        const expected = k % 2 === 0 ? 0 : (-1) ** ((k - 1) / 2) * 2 ** ((k - 1) / 2);
        if (a.deltaOut[k] !== expected) return false;
      }
      return true;
    },
  },
  {
    id: 'alternating-fibonacci', // family 12: h[t] = −h[t−1] + h[t−2]
    edges: [[0, 1, 1], [0, 2, -1], [1, 0, 1], [1, 2, 1], [2, 0, -1]],
    operationKey: 'fibonacci-alt',
    expect: (a) => {
      const expected = [-1, 1, -2, 3, -5, 8, -13, 21, -34, 55];
      return expected.every((value, index) => a.deltaOut[index] === value);
    },
  },
];

/* ------------------------------------------------------------------ */
/* Systematic families generated from verified constructions           */
/* ------------------------------------------------------------------ */

/* Linear chains 0→1→…→k with arbitrary edge signs. There is a single path,
   so the output is a delayed copy for an even number of negative edges and a
   delayed inversion for an odd number. All sign patterns of the chain are
   indexed, so recognition depends only on the parity. */
for (let steps = 2; steps <= 11; steps++) {
  for (let mask = 0; mask < 2 ** steps; mask++) {
    const edges = [];
    let negative = 0;
    for (let i = 0; i < steps; i++) {
      const sign = (mask >> i) & 1 ? -1 : 1;
      if (sign < 0) negative++;
      edges.push([i, i + 1, sign]);
    }
    const inverted = negative % 2 === 1;
    const expectedAtStep = inverted ? -1 : 1;
    KNOWN_MOTIFS.push({
      id: `chain-${steps}-${inverted ? 'inverted' : 'direct'}-${mask}`,
      edges,
      operationKey: inverted
        ? steps === 2 ? 'inverted-delay' : 'inverted-delay-n'
        : steps === 2 ? 'delay' : 'delay-n',
      params: steps === 2 ? null : { steps },
      expect: (a) =>
        a.deltaOut.slice(0, steps - 1).every((x) => x === 0) &&
        a.deltaOut[steps - 1] === expectedAtStep &&
        a.deltaOut[steps] === 0,
    });
  }
}

/* Rings: a positive cycle 1→2→…→L→1 fed by 0→1, with the output L inside
   the cycle. A positive cycle circulates the pulse (period L); closing the
   cycle with a negative edge flips it on every round (period 2L). Negative
   rings are listed for L ≤ 6 only, because the 24-step analysis detects
   periods up to 12. */
for (let length = 3; length <= 11; length++) {
  const edges = [[0, 1, 1]];
  for (let i = 1; i < length; i++) edges.push([i, i + 1, 1]);
  edges.push([length, 1, 1]);
  KNOWN_MOTIFS.push({
    id: `pulse-ring-${length}`,
    edges,
    operationKey: 'pulse-loop-n',
    params: { steps: length, period: length },
    expect: (a) =>
      a.period === length &&
      a.deltaOut[0] === 0 &&
      a.deltaOut[length - 1] === 1 &&
      a.deltaOut[2 * length - 1] === 1,
  });
}
for (let length = 3; length <= 6; length++) {
  const edges = [[0, 1, 1]];
  for (let i = 1; i < length; i++) edges.push([i, i + 1, 1]);
  edges.push([length, 1, -1]);
  KNOWN_MOTIFS.push({
    id: `negative-ring-${length}`,
    edges,
    operationKey: 'oscillator-n',
    params: { steps: length, period: 2 * length },
    expect: (a) =>
      a.period === 2 * length &&
      a.deltaOut[length - 1] === 1 &&
      a.deltaOut[2 * length - 1] === -1 &&
      a.deltaOut[3 * length - 1] === 1,
  });
}

/* Edge-set index so that recognition stays O(1) with thousands of chains. */
const MOTIF_INDEX = new Map();
for (const motif of KNOWN_MOTIFS) {
  motif.n = Math.max(...motif.edges.flatMap(([u, v]) => [u, v])) + 1;
  const key = serializeEdges(motif.edges);
  const list = MOTIF_INDEX.get(key);
  if (list) list.push(motif);
  else MOTIF_INDEX.set(key, [motif]);
}

export function classifyNetwork(analysis) {
  const matches = MOTIF_INDEX.get(serializeEdges(analysis.edges));
  if (matches) {
    for (const motif of matches) {
      if (analysis.n === motif.n && (!motif.expect || motif.expect(analysis))) {
        return {
          status: 'KNOWN',
          id: motif.id,
          operationKey: motif.operationKey,
          params: motif.params ?? null,
          titleKey: `classification.known.${motif.operationKey}`,
          reasonKey: `classification.reason.known.${motif.operationKey}`,
          confidence: 'verified',
        };
      }
    }
  }

  const candidate =
    (analysis.cycle && (analysis.branches > 0 || analysis.merges > 0)) ||
    (analysis.period > 0 && analysis.score >= 4.2) ||
    (analysis.labels.includes('amplification') && analysis.cycle) ||
    analysis.score >= 5.2;

  if (candidate) {
    return {
      status: 'CANDIDATE',
      id: `candidate-${analysis.canonical}`,
      operationKey: null,
      titleKey: 'classification.candidate.title',
      reasonKey: 'classification.reason.candidate',
      confidence: 'heuristic',
    };
  }

  return {
    status: 'UNCLASSIFIED',
    id: `unclassified-${analysis.canonical}`,
    operationKey: null,
    titleKey: 'classification.unclassified.title',
    reasonKey: 'classification.reason.unclassified',
    confidence: 'none',
  };
}

export function labelKeysToText(keys) {
  return keys.map((key) => `metric.label.${key}`);
}

/* ------------------------------------------------------------------ */
/* Topology generation                                                 */
/* ------------------------------------------------------------------ */

export function generateGraph({
  seed = 20260826,
  n = 6,
  m = 8,
  impulse = 1,
  attempts = 48,
} = {}) {
  const safeN = Math.max(2, Math.min(9, Math.trunc(n)));
  const pairs = [];
  for (let u = 0; u < safeN; u++) {
    for (let v = 0; v < safeN; v++) if (u !== v) pairs.push([u, v]);
  }
  const safeM = Math.max(1, Math.min(Math.trunc(m), pairs.length));

  let best = null;
  for (let attempt = 0; attempt < attempts; attempt++) {
    const rng = mulberry32(normalizeSeed(seed) + attempt * 7919 + safeN * 104729 + safeM * 1543);
    const shuffled = pairs.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const edges = shuffled
      .slice(0, safeM)
      .map(([u, v]) => [u, v, rng() < 0.5 ? 1 : -1])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (!isReachable(safeN, edges)) continue;
    const analysis = analyzeNetwork({ n: safeN, edges, steps: 20, impulse });
    const preference =
      analysis.score +
      (analysis.cycle ? 0.8 : 0) +
      (analysis.period ? 0.5 : 0) +
      (analysis.branches ? 0.3 : 0);
    if (!best || preference > best.preference) {
      best = { n: safeN, edges, preference, analysis };
    }
  }

  if (!best) {
    // Guaranteed-reachable fallback: a directed chain plus a feedback pair.
    const fallback = [];
    for (let i = 0; i < safeN - 1; i++) fallback.push([i, i + 1, i % 3 === 1 ? -1 : 1]);
    if (safeN >= 3) fallback.push([safeN - 1, safeN - 2, -1]);
    return { n: safeN, edges: fallback, analysis: analyzeNetwork({ n: safeN, edges: fallback }) };
  }
  return { n: safeN, edges: best.edges, analysis: best.analysis };
}

/* ------------------------------------------------------------------ */
/* Deterministic layout                                                */
/* ------------------------------------------------------------------ */

/**
 * Layered layout used by the renderer and by atlas previews.
 * Positions are expressed in arbitrary world units; the camera fits them.
 */
export function computeLayout(n, edges, width = 960, height = 540) {
  const { out, incoming } = buildAdjacency(n, edges);
  const depth = new Array(n).fill(Infinity);
  depth[0] = 0;
  const queue = [0];
  while (queue.length) {
    const u = queue.shift();
    for (const { v } of out[u]) {
      if (depth[u] + 1 < depth[v]) {
        depth[v] = depth[u] + 1;
        queue.push(v);
      }
    }
  }
  let maxDepth = 0;
  for (let i = 0; i < n; i++) {
    if (!Number.isFinite(depth[i])) depth[i] = Math.max(1, ...depth.filter(Number.isFinite)) + 1;
    maxDepth = Math.max(maxDepth, depth[i]);
  }

  const layers = new Map();
  for (let i = 0; i < n; i++) {
    if (!layers.has(depth[i])) layers.set(depth[i], []);
    layers.get(depth[i]).push(i);
  }

  // Two barycentre ordering passes to reduce visual edge crossings.
  for (let pass = 0; pass < 2; pass++) {
    for (const [d, list] of [...layers.entries()].sort((a, b) => a[0] - b[0])) {
      if (d === 0) continue;
      const bary = new Map();
      for (const node of list) {
        const neighbours = incoming[node].map(({ u }) => u).filter((u) => (depth[u] ?? 99) < d);
        bary.set(
          node,
          neighbours.length
            ? neighbours.reduce((sum, u) => sum + layerOrder(u, layers), 0) / neighbours.length
            : layerOrder(node, layers),
        );
      }
      list.sort((a, b) => bary.get(a) - bary.get(b) || a - b);
    }
  }

  const padX = 90;
  const padY = 70;
  const usableW = width - padX * 2;
  const usableH = height - padY * 2;
  const positions = new Map();

  for (const [d, list] of layers.entries()) {
    const x = maxDepth === 0 ? width / 2 : padX + (d / maxDepth) * usableW;
    list.forEach((node, i) => {
      let y = padY + ((i + 1) / (list.length + 1)) * usableH;
      if (list.length === 1) y = height / 2;
      const jitter = list.length > 1 ? Math.sin((node + 1) * 2.399 + d) * 12 : 0;
      positions.set(node, { x, y: y + jitter });
    });
  }

  return {
    positions,
    depth,
    layers,
    width,
    height,
    bounds: { minX: padX - 40, minY: padY - 50, maxX: width - padX + 40, maxY: height - padY + 50 },
  };
}

function layerOrder(node, layers) {
  for (const list of layers.values()) {
    const idx = list.indexOf(node);
    if (idx >= 0) return idx;
  }
  return 0;
}

/** Shared curve geometry so hit-testing, crossings and drawing agree. */
export function edgeCurve(a, b, index, edges) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const reverseExists = edges.some(
    ([u2, v2]) => u2 === b.node && v2 === a.node,
  );
  const bend = reverseExists ? 34 : 12 + (index % 3) * 5;
  const sign = index % 2 === 0 ? 1 : -1;
  return {
    a,
    b,
    c: {
      x: (a.x + b.x) / 2 + nx * bend * sign,
      y: (a.y + b.y) / 2 + ny * bend * sign,
    },
  };
}

export function quadraticPoint(a, c, b, t) {
  const mt = 1 - t;
  return {
    x: mt * mt * a.x + 2 * mt * t * c.x + t * t * b.x,
    y: mt * mt * a.y + 2 * mt * t * c.y + t * t * b.y,
  };
}

export function buildEdgeGeometry(layout, edges) {
  return edges.map(([u, v], index) => {
    const a = { ...layout.positions.get(u), node: u };
    const b = { ...layout.positions.get(v), node: v };
    return { ...edgeCurve(a, b, index, edges), index, u, v };
  });
}

/** Intersections between the quadratic curve approximations of drawn edges. */
export function findEdgeCrossings(n, edges, layout) {
  const geometry = buildEdgeGeometry(layout, edges);
  const sampled = geometry.map((curve) => {
    const points = [];
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      points.push(quadraticPoint(curve.a, curve.c, curve.b, i / steps));
    }
    return { ...curve, points };
  });
  const crossings = [];
  for (let i = 0; i < sampled.length; i++) {
    for (let j = i + 1; j < sampled.length; j++) {
      const s1 = sampled[i];
      const s2 = sampled[j];
      if (
        s1.a.node === s2.a.node ||
        s1.a.node === s2.b.node ||
        s1.b.node === s2.a.node ||
        s1.b.node === s2.b.node
      ) continue;
      let hit = null;
      for (let a = 0; a < s1.points.length - 1 && !hit; a++) {
        for (let b = 0; b < s2.points.length - 1 && !hit; b++) {
          const point = segmentIntersection(
            s1.points[a],
            s1.points[a + 1],
            s2.points[b],
            s2.points[b + 1],
          );
          if (point) hit = point;
        }
      }
      if (hit) crossings.push({ point: hit, edges: [s1.index, s2.index] });
    }
  }
  return crossings;
}

function segmentIntersection(a, b, c, d) {
  const r = { x: b.x - a.x, y: b.y - a.y };
  const s = { x: d.x - c.x, y: d.y - c.y };
  const denom = r.x * s.y - r.y * s.x;
  if (Math.abs(denom) < 1e-9) return null;
  const t = ((c.x - a.x) * s.y - (c.y - a.y) * s.x) / denom;
  const u = ((c.x - a.x) * r.y - (c.y - a.y) * r.x) / denom;
  if (t <= 0.08 || t >= 0.92 || u <= 0.08 || u >= 0.92) return null;
  return { x: a.x + t * r.x, y: a.y + t * r.y };
}

/* ------------------------------------------------------------------ */
/* Live engine                                                         */
/* ------------------------------------------------------------------ */

export class NetworkEngine {
  constructor({ n, edges, impulse = 1, seed = null, source = 'generated' }) {
    this.n = n;
    this.edges = edges.map((edge) => edge.slice());
    this.impulse = impulse;
    this.seed = seed;
    this.source = source;
    this.layout = computeLayout(n, this.edges);
    this.crossings = findEdgeCrossings(n, this.edges, this.layout);
    const cycleInfo = cycleEdgeSet(n, this.edges);
    this.cycleNodes = cycleInfo.cycleNodes;
    this.cycleEdges = cycleInfo.cycleEdges;
    this.reset();
  }

  reset() {
    this.t = 0;
    this.current = new Float64Array(this.n);
    this.current[0] = this.impulse;
    this.state = new Float64Array(this.n);
    this.history = [
      {
        step: 0,
        delta: Array.from(this.current),
        state: Array.from(this.state),
        activeEdges: [],
      },
    ];
    this.lastStep = {
      step: 0,
      delta: Array.from(this.current),
      state: Array.from(this.state),
      activeEdges: [],
    };
    this.seen = new Map();
    this.seen.set(this.currentKey(), 0);
    this.cycleStart = null;
    this.cyclePeriod = 0;
    this.totalDelta = 0;
  }

  currentKey() {
    return Array.from(this.current, (x) => x).join(',');
  }

  step() {
    const next = new Float64Array(this.n);
    const activeEdges = [];
    this.edges.forEach(([u, v, s], edgeIndex) => {
      const contribution = s * this.current[u];
      if (contribution !== 0) {
        next[v] += contribution;
        activeEdges.push({ edgeIndex, value: contribution });
      }
    });
    for (let i = 0; i < this.n; i++) this.state[i] += next[i];
    this.current = next;
    this.t += 1;
    this.totalDelta += next.reduce((sum, x) => sum + Math.abs(x), 0);

    const key = this.currentKey();
    if (this.seen.has(key) && this.cycleStart === null && this.seen.get(key) < this.t) {
      this.cycleStart = this.seen.get(key);
      this.cyclePeriod = this.t - this.cycleStart;
    } else if (!this.seen.has(key)) {
      this.seen.set(key, this.t);
    }

    const snapshot = {
      step: this.t,
      delta: Array.from(next),
      state: Array.from(this.state),
      activeEdges,
    };
    this.history.push(snapshot);
    this.lastStep = snapshot;
    return snapshot;
  }

  getSnapshot(step) {
    return this.history[Math.max(0, Math.min(this.history.length - 1, step))];
  }

  /** Analyze the current topology over a fixed horizon (does not mutate). */
  analyze(steps = DEFAULT_ANALYSIS_STEPS) {
    return analyzeNetwork({ n: this.n, edges: this.edges, steps, impulse: this.impulse });
  }

  toJSON() {
    return {
      engine: ENGINE_ID,
      source: this.source,
      seed: this.seed,
      n: this.n,
      edges: this.edges.map((edge) => edge.slice()),
      impulse: this.impulse,
      step: this.t,
      cycleStart: this.cycleStart,
      cyclePeriod: this.cyclePeriod,
      current: Array.from(this.current),
      state: Array.from(this.state),
      history: this.history.map((entry) => ({
        step: entry.step,
        delta: entry.delta,
        state: entry.state,
        activeEdges: entry.activeEdges,
      })),
    };
  }
}

export function createNetworkEngine({ n, edges, impulse = 1, seed = null, source = 'generated' }) {
  return new NetworkEngine({ n, edges, impulse, seed, source });
}
