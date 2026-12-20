/**
 * Native emergence run — deterministic derivation of behaviour classes.
 *
 * Every topology uses the same local rule as Reference/delta_l_emergence_lab.py
 * (ΔL Emergence Lab v0.1) through NetworkEngine's pure simulation:
 *
 *     d_(t+1)(v) = Σ  polarity(u,v) · d_t(u)
 *     L_(t+1)    = L_t + d_(t+1)
 *
 * One impulse enters node 0 at t = 0; the trace is read at the output node n−1
 * for 20 steps. Two topologies belong to the same behaviour class when their
 * 20-step ΔL traces are identical. This is the grouping shown in the v0.3
 * output (EKVIVALENCNI_TRIDY_v03.md) and in the attached v0.2 text.
 *
 * The run itself is an app-level generative search: each tested topology is
 * derived by a signed mutation of an earlier class founder (an "ancestor"). It
 * is deterministic for a given seed, uses no network and no external data, and
 * makes no claim of mathematical discovery. "Familiar / composite / frontier"
 * are properties of a trace relative to the small built-in catalogue below.
 */

import { isReachable, mulberry32, normalizeSeed, simulateNetwork } from './delta-engine.js';

export const NATIVE_RUN_ID = 'delta-l.native-emergence.v1';
export const NATIVE_DEFAULT_SEED = 20260826;
export const NATIVE_STEPS = 20;
export const NATIVE_MIN_NODES = 3;
export const NATIVE_MAX_NODES = 6;
export const NATIVE_MAX_EDGES = 10;
export const NATIVE_EXAMPLE_LIMIT = 8;
export const NATIVE_REFERENCE_COUNT = 30;
/** Local classes a seed may discover before the sweep moves to the next seed. */
export const NATIVE_SWEEP_SEED_QUOTA = 12;

/**
 * The 30 behaviour classes from the attached file
 * "Behaviorální ekvivalence.txt" (ΔL Emergence Lab v0.2 — behaviorální
 * ekvivalence), sorted there by class size. Only the signatures are embedded;
 * a run uses them to recognise when it has reproduced a reference trace.
 */
export const REFERENCE_CLASSES = [
  { id: 1, delta: [-1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 2, delta: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 3, delta: [-1, 0, 1, 0, -1, 0, 1, 0, -1, 0, 1, 0, -1, 0, 1, 0, -1, 0, 1, 0] },
  { id: 4, delta: [1, 0, -1, 0, 1, 0, -1, 0, 1, 0, -1, 0, 1, 0, -1, 0, 1, 0, -1, 0] },
  { id: 5, delta: [-1, 0, -1, 0, -1, 0, -1, 0, -1, 0, -1, 0, -1, 0, -1, 0, -1, 0, -1, 0] },
  { id: 6, delta: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0] },
  { id: 7, delta: [0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 8, delta: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 9, delta: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1] },
  { id: 10, delta: [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0] },
  { id: 11, delta: [-1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0] },
  { id: 12, delta: [0, -1, 0, -1, 0, -1, 0, -1, 0, -1, 0, -1, 0, -1, 0, -1, 0, -1, 0, -1] },
  { id: 13, delta: [0, -1, 0, 0, 1, 0, 0, -1, 0, 0, 1, 0, 0, -1, 0, 0, 1, 0, 0, -1] },
  { id: 14, delta: [1, 0, 0, -1, 0, 0, 1, 0, 0, -1, 0, 0, 1, 0, 0, -1, 0, 0, 1, 0] },
  { id: 15, delta: [0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1] },
  { id: 16, delta: [-1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1] },
  { id: 17, delta: [0, -1, 0, 1, 0, -1, 0, 1, 0, -1, 0, 1, 0, -1, 0, 1, 0, -1, 0, 1] },
  { id: 18, delta: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 19, delta: [0, 1, 0, 0, -1, 0, 0, 1, 0, 0, -1, 0, 0, 1, 0, 0, -1, 0, 0, 1] },
  { id: 20, delta: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1] },
  { id: 21, delta: [1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1] },
  { id: 22, delta: [-1, 0, 0, 1, 0, 0, -1, 0, 0, 1, 0, 0, -1, 0, 0, 1, 0, 0, -1, 0] },
  { id: 23, delta: [-1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 24, delta: [-1, 0, 1, 1, -1, -2, 0, 3, 2, -3, -5, 1, 8, 4, -9, -12, 5, 21, 7, -26] },
  { id: 25, delta: [0, 1, 0, -1, 0, 1, 0, -1, 0, 1, 0, -1, 0, 1, 0, -1, 0, 1, 0, -1] },
  { id: 26, delta: [1, 0, 1, 1, 1, 2, 2, 3, 4, 5, 7, 9, 12, 16, 21, 28, 37, 49, 65, 86] },
  { id: 27, delta: [0, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 28, delta: [1, 0, -1, 1, 1, -2, 0, 3, -2, -3, 5, 1, -8, 4, 9, -12, -5, 21, -7, -26] },
  { id: 29, delta: [-1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1] },
  { id: 30, delta: [-1, 0, -1, -1, -1, -2, -2, -3, -4, -5, -7, -9, -12, -16, -21, -28, -37, -49, -65, -86] },
];

const REFERENCE_BY_SIGNATURE = new Map(REFERENCE_CLASSES.map((entry) => [entry.delta.join(','), entry.id]));

/**
 * Ancestors of the run. They are exactly the five curated laboratory presets,
 * so the first classes are behaviours a visitor can already recognise in the
 * lab: delay, copy, sum, cancellation, oscillator.
 */
export const NATIVE_ROOTS = [
  { rootId: 'delay', n: 3, edges: [[0, 1, 1], [1, 2, 1]] },
  { rootId: 'fanout', n: 3, edges: [[0, 1, 1], [0, 2, 1]] },
  { rootId: 'sum', n: 4, edges: [[0, 1, 1], [0, 2, 1], [1, 3, 1], [2, 3, 1]] },
  { rootId: 'cancellation', n: 4, edges: [[0, 1, 1], [0, 2, -1], [1, 3, 1], [2, 3, 1]] },
  { rootId: 'oscillator', n: 3, edges: [[0, 1, 1], [1, 2, 1], [2, 1, -1]] },
];

/* ------------------------------------------------------------------ */
/* Formatting helpers                                                  */
/* ------------------------------------------------------------------ */

/** ASCII list, identical in shape to the reference output: [1, 0, -1, …]. */
export function formatSequence(values) {
  return `[${Array.from(values, (value) => String(value)).join(', ')}]`;
}

/** Shortest block that tiles the whole trace, or the full trace otherwise. */
export function motifOf(values) {
  const seq = Array.from(values);
  const len = seq.length;
  for (let p = 1; p <= len / 2; p++) {
    if (len % p !== 0) continue;
    let fits = true;
    for (let i = p; i < len; i++) {
      if (seq[i] !== seq[i % p]) {
        fits = false;
        break;
      }
    }
    if (fits) return { unit: seq.slice(0, p), repeats: len / p, periodic: true, period: p };
  }
  return { unit: seq, repeats: 1, periodic: false, period: len };
}

/** Text used by the Markdown export and tooltips. */
export function formatMotif(motif) {
  if (!motif) return '[]';
  if (motif.periodic) return `${formatSequence(motif.unit)} × ${motif.repeats}`;
  return formatSequence(motif.unit);
}

/** `0 -+→ 1 | 2 --→ 3` — the topology notation used in the reference output. */
export function topologyText(edges) {
  return edges.map(([u, v, s]) => `${u} ${s > 0 ? '-+→' : '--→'} ${v}`).join(' | ');
}

export function prefixSums(values) {
  const out = [];
  let sum = 0;
  for (const value of values) {
    sum += value;
    out.push(sum);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Behaviour classification relative to the built-in catalogue        */
/* ------------------------------------------------------------------ */

function allEqual(values, from = 0) {
  for (let i = from + 1; i < values.length; i++) if (values[i] !== values[from]) return false;
  return true;
}

function constantDifference(values, order) {
  let diff = values.slice();
  for (let k = 0; k < order; k++) {
    diff = diff.slice(1).map((value, i) => value - diff[i]);
    if (allEqual(diff)) return diff[0];
  }
  return null;
}

/** Exact linear recurrence h[t] = Σ c[k]·h[t−1−k] with small integer coefficients. */
function smallRecurrence(values, order, bound) {
  const coeffs = new Array(order).fill(-bound);
  const search = (index) => {
    if (index === order) {
      if (coeffs.every((c) => c === 0)) return null;
      for (let i = order; i < values.length; i++) {
        let predicted = 0;
        for (let k = 0; k < order; k++) predicted += coeffs[k] * values[i - 1 - k];
        if (predicted !== values[i]) return null;
      }
      return coeffs.slice();
    }
    for (let c = -bound; c <= bound; c++) {
      coeffs[index] = c;
      const found = search(index + 1);
      if (found) return found;
    }
    return null;
  };
  return search(0);
}

/**
 * Describes a 20-step ΔL trace by a compact, checkable pattern.
 *
 * tier:
 *   'familiar'  — a form with a short, standard description (impulse, delay,
 *                 short cycle, finite/step response, small recurrence, …)
 *   'composite' — a longer or compound form (longer cycles, 2/3-term
 *                 recurrences, long transients, sparse traces)
 *   'frontier'  — no compact description in the built-in catalogue
 *
 * The catalogue is deliberately small and local. "Frontier" means "not yet
 * described here", never "unknown to mathematics".
 */
export function classifyTrace(values) {
  const seq = Array.from(values, (value) => Math.round(value));
  const nonzero = [];
  seq.forEach((value, index) => {
    if (value !== 0) nonzero.push(index);
  });

  if (nonzero.length === 0) return { tier: 'familiar', family: 'zero' };

  if (nonzero.length === 1) {
    return { tier: 'familiar', family: 'impulse', index: nonzero[0], value: seq[nonzero[0]] };
  }

  if (allEqual(seq)) return { tier: 'familiar', family: 'constant', value: seq[0] };

  for (const p of [2, 3, 4, 5, 10]) {
    if (seq.every((value, i) => value === seq[i % p])) {
      return {
        tier: p <= 4 ? 'familiar' : 'composite',
        family: p <= 4 ? 'periodic' : 'long-period',
        period: p,
        unit: seq.slice(0, p),
      };
    }
  }

  if (seq[0] !== 0) {
    const ratio = seq[1] / seq[0];
    if (
      Number.isInteger(ratio) &&
      Math.abs(ratio) >= 2 &&
      seq.every((value, i) => i === 0 || value === seq[i - 1] * ratio)
    ) {
      return { tier: 'familiar', family: 'geometric', ratio };
    }
  }

  const firstDiff = constantDifference(seq, 1);
  if (firstDiff !== null && firstDiff !== 0) {
    return { tier: 'familiar', family: 'linear', slope: firstDiff, start: seq[0] };
  }
  const secondDiff = constantDifference(seq, 2);
  if (secondDiff !== null && secondDiff !== 0) {
    return { tier: 'familiar', family: 'quadratic', secondDiff };
  }

  // Transient followed by a short cycle (this also covers finite responses,
  // whose steady tail is zero). Checked before generic recurrences.
  for (let start = 1; start <= 8; start++) {
    for (const p of [1, 2, 3, 4]) {
      if (start + p > seq.length) continue;
      let ok = true;
      for (let i = start + p; i < seq.length; i++) {
        if (seq[i] !== seq[i - p]) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      const steadyZero = seq.slice(start, start + p).every((value) => value === 0);
      if (start <= 3) {
        return {
          tier: 'familiar',
          family: steadyZero ? 'finite' : 'step',
          transient: start,
          period: p,
        };
      }
      if (p <= 2) {
        return {
          tier: 'composite',
          family: steadyZero ? 'finite-long' : 'transient',
          transient: start,
          period: p,
        };
      }
    }
  }

  const order2 = smallRecurrence(seq, 2, 2);
  if (order2) {
    const fibonacci = order2[0] === 1 && order2[1] === 1;
    return {
      tier: fibonacci ? 'familiar' : 'composite',
      family: fibonacci ? 'fibonacci' : 'recurrence',
      order: 2,
      coeffs: order2,
    };
  }

  const order3 = smallRecurrence(seq, 3, 1);
  if (order3) {
    const padovan = order3[0] === 0 && order3[1] === 1 && order3[2] === 1;
    return {
      tier: 'composite',
      family: padovan ? 'padovan' : 'recurrence',
      order: 3,
      coeffs: order3,
    };
  }

  if (nonzero.length <= 3) return { tier: 'composite', family: 'sparse', count: nonzero.length };

  return { tier: 'frontier', family: 'unclassified' };
}

/* ------------------------------------------------------------------ */
/* Canonical topology helpers (same convention as v0.1 / v0.3)        */
/* ------------------------------------------------------------------ */

const PERMUTATION_CACHE = new Map();

function permutations(items) {
  if (items.length <= 1) return [items.slice()];
  const out = [];
  for (let i = 0; i < items.length; i++) {
    const rest = [...items.slice(0, i), ...items.slice(i + 1)];
    for (const tail of permutations(rest)) out.push([items[i], ...tail]);
  }
  return out;
}

function internalPermutations(n) {
  if (!PERMUTATION_CACHE.has(n)) {
    const internal = [];
    for (let i = 1; i <= Math.max(0, n - 2); i++) internal.push(i);
    PERMUTATION_CACHE.set(n, permutations(internal));
  }
  return PERMUTATION_CACHE.get(n);
}

function sortEdges(edges) {
  return edges
    .map(([u, v, s]) => [u, v, s])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
}

/**
 * Relabels internal nodes (source 0 and output n−1 stay fixed) so that
 * topologies differing only by internal relabelling share one representative.
 */
export function canonicalEdges(n, edges) {
  if (n <= 3) return sortEdges(edges);
  const internal = [];
  for (let i = 1; i <= n - 2; i++) internal.push(i);
  let bestEdges = null;
  let bestCode = null;
  for (const perm of internalPermutations(n)) {
    const map = new Map([
      [0, 0],
      [n - 1, n - 1],
    ]);
    internal.forEach((oldLabel, i) => map.set(oldLabel, perm[i]));
    const mapped = sortEdges(edges.map(([u, v, s]) => [map.get(u), map.get(v), s]));
    const code = mapped.map((edge) => edge.join(',')).join(';');
    if (bestCode === null || code < bestCode) {
      bestCode = code;
      bestEdges = mapped;
    }
  }
  return bestEdges;
}

export function topologyKey(n, edges) {
  return `${n}|${canonicalEdges(n, edges).map((edge) => edge.join(',')).join(';')}`;
}

function isValidTopology(n, edges) {
  if (n < NATIVE_MIN_NODES || n > NATIVE_MAX_NODES) return false;
  if (edges.length < 1 || edges.length > NATIVE_MAX_EDGES) return false;
  const seen = new Set();
  for (const [u, v, s] of edges) {
    if (!Number.isInteger(u) || !Number.isInteger(v)) return false;
    if (u < 0 || u >= n || v < 0 || v >= n || u === v) return false;
    if (s !== 1 && s !== -1) return false;
    const key = `${u}>${v}`;
    if (seen.has(key)) return false;
    seen.add(key);
  }
  return isReachable(n, edges);
}

/* ------------------------------------------------------------------ */
/* Signed mutation of one topology                                     */
/* ------------------------------------------------------------------ */

function mutateTopology(rng, n, edges) {
  const work = edges.map((edge) => edge.slice());
  let nodes = n;
  const pickIndex = () => Math.floor(rng() * work.length);
  const hasEdge = (u, v) => work.some(([a, b]) => a === u && b === v);
  const roll = rng();

  if (work.length <= 2 || roll < 0.22) {
    // Flip the polarity of one edge.
    const i = pickIndex();
    const [u, v, s] = work[i];
    work[i] = [u, v, -s];
    return { n: nodes, edges: work, operation: { type: 'flip', u, v, sign: -s } };
  }

  if (roll < 0.4) {
    // Move the destination of one edge (same source and sign).
    const i = pickIndex();
    const [u, v, s] = work[i];
    let w = v;
    for (let guard = 0; guard < 40; guard++) {
      const candidate = Math.floor(rng() * nodes);
      if (candidate !== v && candidate !== u && !hasEdge(u, candidate)) {
        w = candidate;
        break;
      }
    }
    if (w === v) return null;
    work[i] = [u, w, s];
    return { n: nodes, edges: work, operation: { type: 'retarget', u, from: v, to: w, sign: s } };
  }

  if (roll < 0.58) {
    // Add one signed edge.
    if (work.length >= NATIVE_MAX_EDGES) return null;
    let u = -1;
    let v = -1;
    for (let guard = 0; guard < 80; guard++) {
      const a = Math.floor(rng() * nodes);
      const b = Math.floor(rng() * nodes);
      if (a !== b && !hasEdge(a, b)) {
        u = a;
        v = b;
        break;
      }
    }
    if (u < 0) return null;
    const sign = rng() < 0.5 ? 1 : -1;
    work.push([u, v, sign]);
    return { n: nodes, edges: work, operation: { type: 'add', u, v, sign } };
  }

  if (roll < 0.72) {
    // Remove one edge, keeping the minimal branching structure possible.
    if (work.length <= 2) return null;
    const i = pickIndex();
    const [u, v, s] = work[i];
    work.splice(i, 1);
    return { n: nodes, edges: work, operation: { type: 'remove', u, v, sign: s } };
  }

  if (roll < 0.84) {
    // Reverse one edge.
    const i = pickIndex();
    const [u, v, s] = work[i];
    if (u === v || hasEdge(v, u)) return null;
    work[i] = [v, u, s];
    return { n: nodes, edges: work, operation: { type: 'reverse', from: u, to: v, sign: s } };
  }

  if (roll < 0.95) {
    // Grow the chain: append a new output node fed by the old output.
    if (nodes >= NATIVE_MAX_NODES) return null;
    const oldOutput = nodes - 1;
    nodes += 1;
    const newOutput = nodes - 1;
    const sign = rng() < 0.5 ? 1 : -1;
    work.push([oldOutput, newOutput, sign]);
    let extra = null;
    if (work.length < NATIVE_MAX_EDGES && rng() < 0.35) {
      const candidate = Math.floor(rng() * nodes);
      if (candidate !== newOutput && !hasEdge(candidate, newOutput)) {
        const extraSign = rng() < 0.5 ? 1 : -1;
        work.push([candidate, newOutput, extraSign]);
        extra = { u: candidate, v: newOutput, sign: extraSign };
      }
    }
    return {
      n: nodes,
      edges: work,
      operation: { type: 'grow', u: oldOutput, v: newOutput, sign, extra },
    };
  }

  // Flip two edges.
  const i = pickIndex();
  let j = pickIndex();
  for (let guard = 0; guard < 20 && j === i && work.length > 1; guard++) j = pickIndex();
  const flipped = [];
  work[i][2] *= -1;
  flipped.push({ u: work[i][0], v: work[i][1], sign: work[i][2] });
  if (j !== i) {
    work[j][2] *= -1;
    flipped.push({ u: work[j][0], v: work[j][1], sign: work[j][2] });
  }
  return { n: nodes, edges: work, operation: { type: 'flip-pair', edges: flipped } };
}

/* ------------------------------------------------------------------ */
/* Native run (single seed)                                            */
/* ------------------------------------------------------------------ */

export class NativeEmergenceRun {
  constructor({ seed = NATIVE_DEFAULT_SEED } = {}) {
    this.mode = 'single';
    this.seed = normalizeSeed(seed, NATIVE_DEFAULT_SEED);
    this.rng = mulberry32(this.seed);
    this.classes = [];
    this.bySignature = new Map();
    this.founders = [];
    this.testedKeys = new Set();
    this.attempts = 0;
    this.tests = 0;
    this.rejected = 0;
    this.duplicates = 0;
    this.maxGeneration = 0;
    this.changedIds = new Set();
    this._seedRoots();
  }

  _seedRoots() {
    NATIVE_ROOTS.forEach((root) => {
      this._register(root.n, root.edges, {
        parent: null,
        generation: 0,
        operation: { type: 'root', rootId: root.rootId },
      });
    });
  }

  _register(n, edges, { parent, generation, operation }) {
    const canonical = canonicalEdges(n, edges);
    const key = `${n}|${canonical.map((edge) => edge.join(',')).join(';')}`;
    if (this.testedKeys.has(key)) {
      this.duplicates += 1;
      return null;
    }
    this.testedKeys.add(key);

    const simulation = simulateNetwork(n, canonical, NATIVE_STEPS, 1);
    const delta = simulation.deltaOut.map((value) => Math.round(value));
    const signature = delta.join(',');
    this.tests += 1;

    let entry = this.bySignature.get(signature);
    if (!entry) {
      const behavior = classifyTrace(delta);
      entry = {
        id: this.classes.length + 1,
        signature,
        referenceId: REFERENCE_BY_SIGNATURE.get(signature) ?? null,
        delta,
        accumulated: prefixSums(delta),
        motif: motifOf(delta),
        behavior,
        generation,
        parentClassId: parent ? parent.classId : null,
        operation,
        firstSeed: this.seed,
        seedCount: 1,
        seedSet: new Set([this.seed]),
        testCount: 1,
        firstTest: this.tests,
        examples: [{ n, edges: canonical }],
      };
      this.classes.push(entry);
      this.bySignature.set(signature, entry);
      this.maxGeneration = Math.max(this.maxGeneration, generation);
      this.founders.push({ n, edges: canonical, classId: entry.id, generation });
      return { isNew: true, entry };
    }

    entry.testCount += 1;
    if (entry.examples.length < NATIVE_EXAMPLE_LIMIT) {
      entry.examples.push({ n, edges: canonical });
    }
    this.changedIds.add(entry.id);
    return { isNew: false, entry };
  }

  _mutate(n, edges) {
    return mutateTopology(this.rng, n, edges);
  }

  /**
   * Advances the run until one new behaviour class is born (or maxAttempts is
   * reached). Every tested topology is derived from an earlier founder, so the
   * ancestry of each class is explicit in its parentClassId and generation.
   */
  nextClass({ maxAttempts = 400 } = {}) {
    this.changedIds.clear();
    for (let step = 0; step < maxAttempts; step++) {
      this.attempts += 1;
      const parent = this.founders[Math.floor(this.rng() * this.founders.length)];
      const child = this._mutate(parent.n, parent.edges);
      if (!child) {
        this.rejected += 1;
        continue;
      }
      const sorted = sortEdges(child.edges);
      if (!isValidTopology(child.n, sorted)) {
        this.rejected += 1;
        continue;
      }
      const result = this._register(child.n, sorted, {
        parent,
        generation: parent.generation + 1,
        operation: child.operation,
      });
      if (result?.isNew) return result.entry;
    }
    return null;
  }

  stats() {
    const tiers = { familiar: 0, composite: 0, frontier: 0 };
    let referenceHits = 0;
    for (const entry of this.classes) {
      tiers[entry.behavior.tier] += 1;
      if (entry.referenceId !== null) referenceHits += 1;
    }
    return {
      classes: this.classes.length,
      tests: this.tests,
      attempts: this.attempts,
      rejected: this.rejected,
      duplicates: this.duplicates,
      uniqueTopologies: this.testedKeys.size,
      referenceHits,
      referenceTotal: NATIVE_REFERENCE_COUNT,
      familiar: tiers.familiar,
      composite: tiers.composite,
      frontier: tiers.frontier,
      maxGeneration: this.maxGeneration,
      mode: this.mode,
      seedsUsed: 1,
      currentSeed: this.seed,
    };
  }

  toJSON({ generatedAt = null, pace = null } = {}) {
    return {
      run: NATIVE_RUN_ID,
      mode: this.mode,
      sourceRule: 'delta_l_emergence_lab.py (ΔL Emergence Lab v0.1)',
      grouping: 'identical 20-step ΔL output trace at node n−1 after a unit impulse at node 0',
      seed: this.seed,
      pace,
      generatedAt,
      note:
        'Generative app-level search. Familiar/composite/frontier are relative to the built-in trace catalogue; this is not a proof of a new mathematical operation.',
      stats: this.stats(),
      classes: this.classes.map((entry) => ({
        id: entry.id,
        referenceId: entry.referenceId,
        signature: entry.signature,
        delta: entry.delta,
        L: entry.accumulated,
        motif: formatMotif(entry.motif),
        motifPeriod: entry.motif.period,
        motifRepeats: entry.motif.repeats,
        behavior: entry.behavior,
        generation: entry.generation,
        parentClassId: entry.parentClassId,
        operation: entry.operation,
        firstSeed: entry.firstSeed,
        seedCount: entry.seedCount,
        testCount: entry.testCount,
        firstTest: entry.firstTest,
        examples: entry.examples.map((example) => ({
          n: example.n,
          edges: example.edges,
          canonical: topologyText(example.edges),
        })),
      })),
    };
  }
}

/* ------------------------------------------------------------------ */
/* Native sweep across consecutive seeds                               */
/* ------------------------------------------------------------------ */

/**
 * The same generative search, merged across consecutive seeds
 * (startSeed, startSeed + 1, startSeed + 2, …).
 *
 * Every seed grows its own chain from the same five root topologies. Each seed
 * is allowed up to `quota` globally new behaviour classes before the sweep
 * moves on to the next seed. Classes are global: when a signature has already
 * been found by an earlier seed, the class is kept and simply gains this seed
 * in its seed count (such repeats do not use up the seed's quota). A topology
 * is tested at most once across the whole sweep, so `testCount` counts distinct
 * topologies and `tests` counts distinct tests.
 */
export class NativeEmergenceSweep {
  constructor({ seed = NATIVE_DEFAULT_SEED, quota = NATIVE_SWEEP_SEED_QUOTA } = {}) {
    this.mode = 'sweep';
    this.seed = normalizeSeed(seed, NATIVE_DEFAULT_SEED);
    this.baseSeed = this.seed;
    this.quota = Math.max(1, Math.trunc(Number(quota)) || NATIVE_SWEEP_SEED_QUOTA);
    this.classes = [];
    this.bySignature = new Map();
    this.testedKeys = new Set();
    this.seedStates = [];
    this.seedIndex = 0;
    this.tests = 0;
    this.attempts = 0;
    this.rejected = 0;
    this.duplicates = 0;
    this.maxGeneration = 0;
    this.changedIds = new Set();
    this._activateNextSeed();
    this.changedIds.clear();
  }

  get currentSeed() {
    return this.seedStates[this.seedIndex]?.seed ?? this.seed;
  }

  get seedsUsed() {
    return this.seedStates.length;
  }

  _nextSeedValue() {
    let candidate =
      this.seedStates.length === 0
        ? this.seed
        : (this.seedStates[this.seedStates.length - 1].seed + 1) >>> 0;
    while (this.seedStates.some((state) => state.seed === candidate)) {
      candidate = (candidate + 1) >>> 0;
    }
    return candidate;
  }

  _activateNextSeed() {
    const seed = this._nextSeedValue();
    const state = {
      seed,
      rng: mulberry32(seed),
      founders: [],
      seen: new Set(),
      localCount: 0,
    };
    this.seedStates.push(state);
    this.seedIndex = this.seedStates.length - 1;
    NATIVE_ROOTS.forEach((root) => {
      const edges = canonicalEdges(root.n, root.edges);
      this._observe(
        state,
        root.n,
        edges,
        {
          parent: null,
          generation: 0,
          operation: { type: 'root', rootId: root.rootId },
        },
        { root: true, countLocal: false },
      );
    });
    return state;
  }

  _observe(state, n, edges, { parent, generation, operation }, { root = false, countLocal = true } = {}) {
    const key = `${n}|${edges.map((edge) => edge.join(',')).join(';')}`;
    const firstGlobalTest = !this.testedKeys.has(key);
    if (firstGlobalTest) {
      this.testedKeys.add(key);
      this.tests += 1;
    } else if (!root) {
      this.duplicates += 1;
    }

    const simulation = simulateNetwork(n, edges, NATIVE_STEPS, 1);
    const delta = simulation.deltaOut.map((value) => Math.round(value));
    const signature = delta.join(',');
    const localNew = !state.seen.has(signature);
    let entry = this.bySignature.get(signature);
    const created = localNew && !entry;

    if (localNew) {
      state.seen.add(signature);
      if (!entry) {
        const behavior = classifyTrace(delta);
        entry = {
          id: this.classes.length + 1,
          signature,
          referenceId: REFERENCE_BY_SIGNATURE.get(signature) ?? null,
          delta,
          accumulated: prefixSums(delta),
          motif: motifOf(delta),
          behavior,
          generation,
          parentClassId: parent ? parent.classId : null,
          operation,
          firstSeed: state.seed,
          seedCount: 0,
          seedSet: new Set(),
          testCount: 0,
          firstTest: this.tests,
          examples: [],
        };
        this.classes.push(entry);
        this.bySignature.set(signature, entry);
        this.maxGeneration = Math.max(this.maxGeneration, generation);
      }
      entry.seedSet.add(state.seed);
      entry.seedCount = entry.seedSet.size;
      state.founders.push({ n, edges, classId: entry.id, generation });
      if (countLocal && created) state.localCount += 1;
      if (!created) this.changedIds.add(entry.id);
    }

    if (firstGlobalTest) {
      entry.testCount += 1;
      if (entry.examples.length < NATIVE_EXAMPLE_LIMIT) entry.examples.push({ n, edges });
      if (!created) this.changedIds.add(entry.id);
    }

    return { entry, created, localNew, firstGlobalTest };
  }

  /**
   * Advances the sweep until one globally new behaviour class is born (or
   * maxAttempts is reached). Seeds rotate after `quota` globally new classes;
   * activating a new seed re-observes the five roots and adds that seed to
   * their seed counts.
   */
  nextClass({ maxAttempts = 400 } = {}) {
    this.changedIds.clear();
    for (let step = 0; step < maxAttempts; step++) {
      let state = this.seedStates[this.seedIndex];
      if (state.localCount >= this.quota) state = this._activateNextSeed();

      this.attempts += 1;
      const parent = state.founders[Math.floor(state.rng() * state.founders.length)];
      const child = mutateTopology(state.rng, parent.n, parent.edges);
      if (!child) {
        this.rejected += 1;
        continue;
      }
      const sorted = sortEdges(child.edges);
      if (!isValidTopology(child.n, sorted)) {
        this.rejected += 1;
        continue;
      }
      const canonical = canonicalEdges(child.n, sorted);
      const result = this._observe(state, child.n, canonical, {
        parent,
        generation: parent.generation + 1,
        operation: child.operation,
      });
      if (result.created) return result.entry;
    }
    return null;
  }

  stats() {
    const tiers = { familiar: 0, composite: 0, frontier: 0 };
    let referenceHits = 0;
    for (const entry of this.classes) {
      tiers[entry.behavior.tier] += 1;
      if (entry.referenceId !== null) referenceHits += 1;
    }
    return {
      classes: this.classes.length,
      tests: this.tests,
      attempts: this.attempts,
      rejected: this.rejected,
      duplicates: this.duplicates,
      uniqueTopologies: this.testedKeys.size,
      referenceHits,
      referenceTotal: NATIVE_REFERENCE_COUNT,
      familiar: tiers.familiar,
      composite: tiers.composite,
      frontier: tiers.frontier,
      maxGeneration: this.maxGeneration,
      mode: this.mode,
      seedsUsed: this.seedsUsed,
      currentSeed: this.currentSeed,
      startSeed: this.seed,
      quota: this.quota,
    };
  }

  toJSON({ generatedAt = null, pace = null } = {}) {
    return {
      run: NATIVE_RUN_ID,
      mode: this.mode,
      sourceRule: 'delta_l_emergence_lab.py (ΔL Emergence Lab v0.1)',
      grouping: 'identical 20-step ΔL output trace at node n−1 after a unit impulse at node 0',
      seed: this.seed,
      startSeed: this.seed,
      sweep: {
        seedSequence: 'consecutive, +1 per rotation, unsigned 32-bit',
        quotaPerSeed: this.quota,
        seedsUsed: this.seedsUsed,
        currentSeed: this.currentSeed,
      },
      pace,
      generatedAt,
      note:
        'Generative app-level search merged across consecutive seeds. A seed only changes which candidate topologies are drawn and mutated; the local rule and the 20-step trace grouping are the same. Familiar/composite/frontier are relative to the built-in trace catalogue; this is not a proof of a new mathematical operation.',
      stats: this.stats(),
      classes: this.classes.map((entry) => ({
        id: entry.id,
        referenceId: entry.referenceId,
        signature: entry.signature,
        delta: entry.delta,
        L: entry.accumulated,
        motif: formatMotif(entry.motif),
        motifPeriod: entry.motif.period,
        motifRepeats: entry.motif.repeats,
        behavior: entry.behavior,
        generation: entry.generation,
        parentClassId: entry.parentClassId,
        operation: entry.operation,
        firstSeed: entry.firstSeed,
        seedCount: entry.seedCount,
        testCount: entry.testCount,
        firstTest: entry.firstTest,
        examples: entry.examples.map((example) => ({
          n: example.n,
          edges: example.edges,
          canonical: topologyText(example.edges),
        })),
      })),
    };
  }
}
