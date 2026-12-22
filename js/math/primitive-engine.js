/**
 * One law, many roles — deterministic JavaScript port of
 * delta_l_univerzalni_primitiv_lab_v01.py (ΔL Universal Primitive Lab v0.1).
 *
 * Every role keeps the same state-transition law:
 *
 *     O_next = O_current + ΔL
 *
 * and the same small set of operations (composition, inversion, application,
 * comparison, preserved order of a chain). Each role adds only an
 * interpretation: a reference origin, an encoding of truth values, a valid
 * region for commit/rollback, a zero test that drives repetition, and so on.
 * No role introduces a new state-mutation law. Cartesian integer tuples are
 * used only as the measuring substrate of the laboratory, not as a claim that
 * a ΔL coordinate system must be Cartesian.
 *
 * This engine computes the seven laboratory roles for arbitrary inputs. The
 * reference values (origin (5,-3), bias 100 × (1,-1), valid region [0,5],
 * registers (7,3), 256 bytes) are the defaults used by the interactive lab.
 */

import { mulberry32 } from './delta-engine.js';

export const PRIMITIVE_ENGINE_ID = 'delta-l.universal-primitive.v0.1';
export const PRIMITIVE_SOURCE = 'delta_l_univerzalni_primitiv_lab_v01.py';

export const PRIMITIVE_LAW = 'O_next = O_current + ΔL';

export const PRIMITIVE_COORDINATE_DEFAULTS = {
  origin: [5, -3],
  deltas: [
    [2, 1],
    [-1, 4],
    [0, -2],
    [3, -1],
  ],
  rebasedOrigin: [100, 50],
  cycle: [
    [2, 0],
    [0, 3],
    [-2, 0],
    [0, -3],
  ],
  corruptedCycle: [
    [2, 0],
    [0, 3],
    [-2, 0],
    [0, -2],
  ],
};

export const PRIMITIVE_VECTOR_DEFAULTS = {
  noisePairs: 450,
  biasCount: 100,
  bias: [1, -1],
};

export const PRIMITIVE_RUNTIME_DEFAULTS = {
  start: 0,
  min: 0,
  max: 5,
  program: [2, 2, 3, -1, -6, 1],
};

export const PRIMITIVE_REGISTER_DEFAULTS = {
  a: 7,
  b: 3,
  delta: [-1, 1],
};

/** Reference memory traces of the v0.1 lab (sequence of ±1 scalar deltas). */
export const PRIMITIVE_MEMORY_PRESETS = [
  { id: 'empty', sequence: [] },
  { id: 'balanced_short', sequence: [1, -1] },
  { id: 'balanced_long', sequence: [1, -1, 1, -1, 1, -1, 1, -1] },
  { id: 'positive_residue', sequence: [1, 1, -1, 1] },
  { id: 'negative_residue', sequence: [-1, -1, 1, -1] },
];

/** Reference 256-byte census: net residue → number of 8-bit bytes. */
export const BYTE_NET_CLASSES = [
  { net: -8, count: 1 },
  { net: -6, count: 8 },
  { net: -4, count: 28 },
  { net: -2, count: 56 },
  { net: 0, count: 70 },
  { net: 2, count: 56 },
  { net: 4, count: 28 },
  { net: 6, count: 8 },
  { net: 8, count: 1 },
];

/* ------------------------------------------------------------------ */
/* Vector helpers                                                      */
/* ------------------------------------------------------------------ */

export function addVectors(a, b) {
  if (a.length !== b.length) throw new Error('Vector lengths must match.');
  return a.map((value, index) => value + b[index]);
}

export function negateVector(a) {
  return a.map((value) => -value);
}

export function sumVectors(items, length) {
  let sum = new Array(length).fill(0);
  for (const item of items) sum = addVectors(sum, item);
  return sum;
}

export function sumScalars(values) {
  return values.reduce((total, value) => total + value, 0);
}

/* ------------------------------------------------------------------ */
/* 1. Relational coordinate                                            */
/* ------------------------------------------------------------------ */

export function chainStates(origin, deltas) {
  const states = [origin.slice()];
  for (const delta of deltas) states.push(addVectors(states[states.length - 1], delta));
  return states;
}

/**
 * Origin + signed chain: final state from the chain, from the net ΔL and the
 * same chain shifted to a different origin. The chain itself is unchanged by
 * rebasing; only the endpoint moves.
 */
export function runCoordinate({ origin, deltas, rebasedOrigin = [100, 50] }) {
  const states = chainStates(origin, deltas);
  const net = sumVectors(deltas, origin.length);
  const reconstructed = addVectors(origin, net);
  const rebasedStates = chainStates(rebasedOrigin, deltas);
  const recovered = rebasedStates
    .slice(1)
    .map((state, index) => addVectors(state, negateVector(rebasedStates[index])));
  return {
    origin,
    deltas,
    states,
    net,
    final: states[states.length - 1],
    reconstructed,
    reconstructedMatches: reconstructed.every((value, index) => value === states[states.length - 1][index]),
    rebasedOrigin,
    rebasedStates,
    rebasedFinal: rebasedStates[rebasedStates.length - 1],
    recoveredNet: sumVectors(recovered, origin.length),
    recoveredMatches: sumVectors(recovered, origin.length).every((value, index) => value === net[index]),
  };
}

/** Closed loop of ΔL steps: residue (0, 0) is the consistency check. */
export function cycleResidue(cycle) {
  return sumVectors(cycle, cycle[0]?.length ?? 0);
}

export function isZeroVector(vector) {
  return vector.every((value) => value === 0);
}

/* ------------------------------------------------------------------ */
/* 2. Resultant vector                                                 */
/* ------------------------------------------------------------------ */

/**
 * Paired counter-noise plus a small systematic bias. Counter-noise always
 * cancels exactly (net (0, 0)); the resultant is biasCount × bias, whatever
 * the order in which the micro-changes occur.
 */
export function runVector({ noisePairs = 450, biasCount = 100, bias = [1, -1], seed = 131071 } = {}) {
  const pairs = Math.max(0, Math.trunc(noisePairs));
  const count = Math.max(0, Math.trunc(biasCount));
  const rng = mulberry32(seed);
  const noise = [];
  for (let i = 0; i < pairs; i++) {
    let v;
    do {
      v = [Math.floor(rng() * 7) - 3, Math.floor(rng() * 7) - 3];
    } while (v[0] === 0 && v[1] === 0);
    noise.push(v, negateVector(v));
  }
  const biasDeltas = Array.from({ length: count }, () => bias.slice());
  const resultant = addVectors(sumVectors(noise, 2), sumVectors(biasDeltas, 2));
  const magnitude = Math.hypot(resultant[0], resultant[1]);
  const angleDeg = (Math.atan2(resultant[1], resultant[0]) * 180) / Math.PI;
  return {
    noisePairs: pairs,
    noiseCount: noise.length,
    biasCount: count,
    bias,
    microDeltaCount: noise.length + biasDeltas.length,
    noiseNet: sumVectors(noise, 2),
    biasNet: sumVectors(biasDeltas, 2),
    resultant,
    magnitude,
    angleDeg,
    noiseSamples: noise.slice(0, 40),
  };
}

/* ------------------------------------------------------------------ */
/* 3. Boolean gates from ±ΔL, sum and comparison                       */
/* ------------------------------------------------------------------ */

export const boolToDelta = (value) => (value ? 1 : -1);
export const deltaToBool = (value) => value > 0;

export function evaluateLogic(a, b) {
  const deltaA = boolToDelta(a);
  const deltaB = boolToDelta(b);
  const sum = deltaA + deltaB;
  return {
    A: Boolean(a),
    B: Boolean(b),
    deltaA,
    deltaB,
    sum,
    AND: sum === 2,
    OR: sum >= 0,
    XOR: sum === 0,
    NOT_A: deltaToBool(-deltaA),
  };
}

export function logicTruthTable() {
  const rows = [];
  for (const a of [false, true]) {
    for (const b of [false, true]) rows.push(evaluateLogic(a, b));
  }
  return rows;
}

export function evaluateNot(a) {
  const delta = boolToDelta(Boolean(a));
  return { A: Boolean(a), delta, inverse: -delta, NOT: deltaToBool(-delta) };
}

/* ------------------------------------------------------------------ */
/* 4. Memory: residue is not the whole trace                           */
/* ------------------------------------------------------------------ */

/** Statistics for a scalar ±1 trace (the v0.1 laboratory memory trace). */
export function memoryStats(sequence) {
  const seq = sequence.slice();
  let positive = 0;
  let negative = 0;
  let volume = 0;
  for (const value of seq) {
    if (value > 0) positive += 1;
    else if (value < 0) negative += 1;
    volume += Math.abs(value);
  }
  return {
    sequence: seq,
    positiveCount: positive,
    negativeCount: negative,
    residue: sumScalars(seq),
    experienceVolume: volume,
    pairedActivity: 2 * Math.min(positive, negative),
    unpairedExcess: Math.abs(positive - negative),
  };
}

/* ------------------------------------------------------------------ */
/* 5. Transactional runtime: commit / rollback                        */
/* ------------------------------------------------------------------ */

/**
 * A candidate transition outside the valid region is rejected and undone by
 * applying the inverse of the very same ΔL; the state therefore returns
 * exactly to the value it had before the candidate transition.
 */
export function runTransaction({ start = 0, min = 0, max = 5, program = [] }) {
  let state = Math.trunc(start);
  let rollbacks = 0;
  let valid = true;
  const trace = [];
  for (const raw of program) {
    const delta = Math.trunc(raw);
    const before = state;
    const candidate = before + delta;
    const inRegion = candidate >= min && candidate <= max;
    let action;
    if (inRegion) {
      state = candidate;
      action = 'commit';
    } else {
      const rolledBack = candidate + -delta;
      if (rolledBack !== before) valid = false;
      state = rolledBack;
      rollbacks += 1;
      action = 'rollback';
    }
    if (state < min || state > max) valid = false;
    trace.push({ before, delta, candidate, valid: inRegion, action, after: state });
  }
  return { start: Math.trunc(start), min, max, program: program.map(Math.trunc), trace, final: state, rollbacks, pass: valid };
}

/* ------------------------------------------------------------------ */
/* 6. Two registers: move A into B with one repeated ΔL                */
/* ------------------------------------------------------------------ */

/**
 * Starting from (A, B), repeatedly apply (-1, +1) while A ≠ 0. The only
 * control is a zero test on A; the step itself is always the same ΔL.
 * A must be a non-negative integer (the reference lab moves A into B).
 */
export function runTransfer({ a = 7, b = 3, delta = [-1, 1] } = {}) {
  const startA = Math.trunc(a);
  const startB = Math.trunc(b);
  if (startA < 0 || startA > 200) throw new Error('A must be an integer between 0 and 200.');
  let registers = [startA, startB];
  const trace = [registers.slice()];
  let steps = 0;
  while (registers[0] !== 0) {
    registers = addVectors(registers, delta);
    trace.push(registers.slice());
    steps += 1;
    if (steps > 1000) throw new Error('Unexpected non-termination.');
  }
  return {
    initial: [startA, startB],
    delta: delta.slice(),
    steps,
    final: registers.slice(),
    trace,
    // A decreases and B increases by the same amount at every step.
    conservedSum: startA + startB === registers[0] + registers[1],
  };
}

/* ------------------------------------------------------------------ */
/* 7. Byte as eight ΔL steps                                           */
/* ------------------------------------------------------------------ */

/** Bit 0 = −1, bit 1 = +1; bits are read most-significant first. */
export function scalarBit(bit) {
  return Number(bit) === 0 ? -1 : 1;
}

export function byteBits(value) {
  const v = Math.max(0, Math.min(255, Math.trunc(value)));
  return v.toString(2).padStart(8, '0');
}

export function bytePath(value) {
  const bits = byteBits(value);
  const deltas = Array.from(bits, (character) => scalarBit(Number(character)));
  const path = [0];
  for (const delta of deltas) path.push(path[path.length - 1] + delta);
  return { value: Math.max(0, Math.min(255, Math.trunc(value))), bits, deltas, net: sumScalars(deltas), path };
}

/** Enumerates all 256 bytes: 256 trajectories, 9 net residue classes. */
export function byteCensus() {
  const trajectories = new Set();
  const classes = new Map();
  for (let value = 0; value < 256; value++) {
    const bits = byteBits(value);
    trajectories.add(bits);
    const net = sumScalars(Array.from(bits, (character) => scalarBit(Number(character))));
    classes.set(net, (classes.get(net) ?? 0) + 1);
  }
  const distribution = Array.from(classes.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([net, count]) => ({ net, count }));
  return { trajectories: trajectories.size, classCount: distribution.length, distribution };
}

/* ------------------------------------------------------------------ */
/* Reference self-check (all lab assertions of the Python script)      */
/* ------------------------------------------------------------------ */

export function runPrimitiveSelfCheck() {
  const checks = {};

  const coord = runCoordinate(PRIMITIVE_COORDINATE_DEFAULTS);
  checks.coordinate =
    coord.reconstructedMatches &&
    coord.recoveredMatches &&
    isZeroVector(cycleResidue(PRIMITIVE_COORDINATE_DEFAULTS.cycle)) &&
    !isZeroVector(cycleResidue(PRIMITIVE_COORDINATE_DEFAULTS.corruptedCycle));

  const vector = runVector(PRIMITIVE_VECTOR_DEFAULTS);
  checks.vector =
    vector.noiseNet[0] === 0 &&
    vector.noiseNet[1] === 0 &&
    vector.resultant[0] === 100 &&
    vector.resultant[1] === -100;

  const table = logicTruthTable();
  checks.logic =
    table.every((row) => row.AND === (row.A && row.B) && row.OR === (row.A || row.B) && row.XOR === (row.A !== row.B)) &&
    [false, true].every((a) => evaluateNot(a).NOT === !a);

  const memory = PRIMITIVE_MEMORY_PRESETS.map((preset) => ({ id: preset.id, ...memoryStats(preset.sequence) }));
  const empty = memory.find((row) => row.id === 'empty');
  const balancedLong = memory.find((row) => row.id === 'balanced_long');
  checks.memory = empty.residue === 0 && balancedLong.residue === 0 && empty.experienceVolume === 0 && balancedLong.experienceVolume === 8;

  const runtime = runTransaction(PRIMITIVE_RUNTIME_DEFAULTS);
  checks.runtime = runtime.final === 4 && runtime.rollbacks === 2 && runtime.pass;

  const transfer = runTransfer(PRIMITIVE_REGISTER_DEFAULTS);
  checks.transfer = transfer.steps === 7 && transfer.final[0] === 0 && transfer.final[1] === 10;

  const census = byteCensus();
  checks.byte = census.trajectories === 256 && census.classCount === 9;

  return { checks, allPass: Object.values(checks).every(Boolean) };
}
