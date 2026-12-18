/**
 * ΔL + local V8D frames — relational dynamics v0.10.
 *
 * Faithful JavaScript port of the deterministic model in
 * Reference/delta_l_v8d_relational_lab_v10.py.
 *
 * Every segment carries a sign σ ∈ {−1,+1} and one of 24 discrete spatial
 * orientations of a local V8D frame (six spatial polarities, T± are temporal).
 * The global step of a segment is σ × local X axis. Each segment chooses one
 * of 14 local actions (7 frame transforms × keep/flip sign) by maximising
 * agreement with the local field:
 *
 *     H = d_prev + d_next + wI · Σ d_foreign + χ · (d_prev × d_next)
 *
 * Ties are resolved deterministically (keep state, then lower action index).
 * This is a computational experiment, not a physical claim.
 */

export const V8D_ENGINE_ID = 'delta-l.v8d.relational.v0.10';
export const V8D_SOURCE = 'delta_l_v8d_relational_lab_v10.py';

const IDENTITY = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const GENERATORS = [
  IDENTITY,
  [1, 0, 0, 0, 0, -1, 0, 1, 0], // X+90
  [1, 0, 0, 0, 0, 1, 0, -1, 0], // X-90
  [0, 0, 1, 0, 1, 0, -1, 0, 0], // Y+90
  [0, 0, -1, 0, 1, 0, 1, 0, 0], // Y-90
  [0, -1, 0, 1, 0, 0, 0, 0, 1], // Z+90
  [0, 1, 0, -1, 0, 0, 0, 0, 1], // Z-90
];

const ROOTS = [
  [-2, 0, 0],
  [2, 0, 0],
  [0, -2, 0],
  [0, 2, 0],
  [0, 0, -2],
  [0, 0, 2],
];

function matMul(a, b) {
  const out = new Array(9);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      out[r * 3 + c] =
        a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
    }
  }
  return out;
}

function buildOrientations() {
  const seen = new Map();
  const queue = [IDENTITY];
  while (queue.length) {
    const matrix = queue.pop();
    const key = matrix.join(',');
    if (seen.has(key)) continue;
    seen.set(key, seen.size);
    for (let i = 1; i < GENERATORS.length; i++) {
      queue.push(matMul(matrix, GENERATORS[i]));
    }
  }
  const orientations = new Array(24);
  for (const [key, index] of seen.entries()) {
    orientations[index] = key.split(',').map(Number);
  }
  const transitions = Array.from({ length: 24 }, () => new Int8Array(7));
  for (let oi = 0; oi < 24; oi++) {
    for (let ai = 0; ai < 7; ai++) {
      const key = matMul(orientations[oi], GENERATORS[ai]).join(',');
      transitions[oi][ai] = seen.get(key);
    }
  }
  const xAxes = orientations.map((m) => [m[0], m[3], m[6]]);
  return { orientations, transitions, xAxes };
}

export const V8D_FRAMES = buildOrientations();

function xorshift32(value) {
  let x = value >>> 0;
  x = (x ^ (x << 13)) >>> 0;
  x = (x ^ (x >>> 17)) >>> 0;
  x = (x ^ (x << 5)) >>> 0;
  return x >>> 0;
}

function normalizeSeed(seed) {
  const parsed = Number(seed);
  return Number.isFinite(parsed) ? Math.trunc(parsed) >>> 0 : 20260826;
}

function initialState(seed, chains, length) {
  const signs = Array.from({ length: chains }, () => new Int8Array(length));
  const orientations = Array.from({ length: chains }, () => new Uint8Array(length));
  let x = ((normalizeSeed(seed) + 1) * 0x9e3779b9) >>> 0;
  for (let c = 0; c < chains; c++) {
    for (let i = 0; i < length; i++) {
      x = xorshift32(x);
      signs[c][i] = x & 1 ? 1 : -1;
      x = xorshift32(x);
      orientations[c][i] = x % 24;
    }
  }
  return { signs, orientations };
}

function buildGeometry(signs, orientations, chains, length) {
  const positions = Array.from({ length: chains }, () =>
    Array.from({ length: length + 1 }, () => [0, 0, 0]),
  );
  const directions = Array.from({ length: chains }, () => new Array(length));
  for (let c = 0; c < chains; c++) {
    positions[c][0] = ROOTS[c].slice();
    for (let i = 0; i < length; i++) {
      const axis = V8D_FRAMES.xAxes[orientations[c][i]];
      const sign = signs[c][i];
      directions[c][i] = [axis[0] * sign, axis[1] * sign, axis[2] * sign];
      const prev = positions[c][i];
      positions[c][i + 1] = [
        prev[0] + directions[c][i][0],
        prev[1] + directions[c][i][1],
        prev[2] + directions[c][i][2],
      ];
    }
  }
  return { positions, directions };
}

function findIntersections(positions, directions, chains, length) {
  const foreign = Array.from({ length: chains }, () =>
    Array.from({ length }, () => [0, 0, 0]),
  );
  const occupancy = new Map();
  for (let c = 0; c < chains; c++) {
    for (let i = 0; i < length; i++) {
      const key = positions[c][i].join(',');
      if (!occupancy.has(key)) occupancy.set(key, []);
      occupancy.get(key).push([c, i]);
    }
  }
  const points = [];
  const pairSet = new Set();
  const pairs = [];
  for (const [key, records] of occupancy.entries()) {
    const chainsHere = [...new Set(records.map(([c]) => c))];
    if (chainsHere.length < 2) continue;
    const [x, y, z] = key.split(',').map(Number);
    points.push({ position: [x, y, z], chains: chainsHere, records });
    for (let a = 0; a < chainsHere.length; a++) {
      for (let b = a + 1; b < chainsHere.length; b++) {
        const pairKey = `${chainsHere[a]}-${chainsHere[b]}`;
        if (!pairSet.has(pairKey)) {
          pairSet.add(pairKey);
          pairs.push([chainsHere[a], chainsHere[b]]);
        }
      }
    }
    for (const [c, i] of records) {
      const sum = [0, 0, 0];
      for (const [c2, j] of records) {
        if (c2 === c) continue;
        sum[0] += directions[c2][j][0];
        sum[1] += directions[c2][j][1];
        sum[2] += directions[c2][j][2];
      }
      foreign[c][i] = sum;
    }
  }
  return { foreign, points, pairs };
}

function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function stepState(signs, orientations, params) {
  const { chains, length, wI, chi, eta } = params;
  const { positions, directions } = buildGeometry(signs, orientations, chains, length);
  const { foreign, points, pairs } = findIntersections(
    positions,
    directions,
    chains,
    length,
  );

  const nextSigns = Array.from({ length: chains }, () => new Int8Array(length));
  const nextOrientations = Array.from({ length: chains }, () => new Uint8Array(length));
  const fields = Array.from({ length: chains }, () => new Array(length));
  const chosenActions = Array.from({ length: chains }, () => new Uint8Array(length));

  for (let c = 0; c < chains; c++) {
    for (let i = 0; i < length; i++) {
      const prev = directions[c][Math.max(0, i - 1)];
      const next = directions[c][Math.min(length - 1, i + 1)];
      const chiral = cross(prev, next);
      const local = [
        prev[0] + next[0] + wI * foreign[c][i][0] + chi * chiral[0],
        prev[1] + next[1] + wI * foreign[c][i][1] + chi * chiral[1],
        prev[2] + next[2] + wI * foreign[c][i][2] + chi * chiral[2],
      ];
      fields[c][i] = local;

      let bestKey = null;
      let bestAction = 0;
      for (let action = 0; action < 14; action++) {
        const rotation = action % 7;
        const flip = action >= 7;
        const nextOrientation = V8D_FRAMES.transitions[orientations[c][i]][rotation];
        const nextSign = signs[c][i] * (flip ? -1 : 1);
        const axis = V8D_FRAMES.xAxes[nextOrientation];
        const direction = [axis[0] * nextSign, axis[1] * nextSign, axis[2] * nextSign];
        let score =
          direction[0] * local[0] + direction[1] * local[1] + direction[2] * local[2];
        if (action === 0) score += eta;
        const key = [score, action === 0 ? 1 : 0, -action];
        if (
          !bestKey ||
          key[0] > bestKey[0] ||
          (key[0] === bestKey[0] && key[1] > bestKey[1]) ||
          (key[0] === bestKey[0] && key[1] === bestKey[1] && key[2] > bestKey[2])
        ) {
          bestKey = key;
          bestAction = action;
        }
      }

      chosenActions[c][i] = bestAction;
      nextOrientations[c][i] = V8D_FRAMES.transitions[orientations[c][i]][bestAction % 7];
      nextSigns[c][i] = signs[c][i] * (bestAction >= 7 ? -1 : 1);
    }
  }

  return {
    signs: nextSigns,
    orientations: nextOrientations,
    positions,
    directions,
    foreign,
    intersectionPoints: points,
    pairs,
    fields,
    chosenActions,
  };
}

function stateKey(signs, orientations, chains, length) {
  let key = '';
  for (let c = 0; c < chains; c++) {
    for (let i = 0; i < length; i++) {
      key += String.fromCharCode(signs[c][i] > 0 ? 49 : 48);
    }
    key += '|';
    for (let i = 0; i < length; i++) key += String.fromCharCode(65 + orientations[c][i]);
    key += '/';
  }
  return key;
}

function cloneState(signs, orientations, chains, length) {
  return {
    signs: Array.from({ length: chains }, (_, c) => Int8Array.from(signs[c])),
    orientations: Array.from({ length: chains }, (_, c) => Uint8Array.from(orientations[c])),
  };
}

export class V8DEngine {
  constructor({ seed = 20260826, chains = 6, length = 10, wI = 1, chi = 0, eta = 1 }) {
    this.params = {
      seed: normalizeSeed(seed),
      chains: Math.max(2, Math.min(6, Math.trunc(chains))),
      length: Math.max(3, Math.min(16, Math.trunc(length))),
      wI,
      chi,
      eta,
    };
    this.reset();
  }

  reset() {
    const { seed, chains, length } = this.params;
    const { signs, orientations } = initialState(seed, chains, length);
    this.signs = signs;
    this.orientations = orientations;
    this.t = 0;
    const geometry = buildGeometry(signs, orientations, chains, length);
    const intersection = findIntersections(
      geometry.positions,
      geometry.directions,
      chains,
      length,
    );
    this.last = {
      step: 0,
      signs,
      orientations,
      positions: geometry.positions,
      directions: geometry.directions,
      intersectionPoints: intersection.points,
      pairs: intersection.pairs,
      activeSegments: [],
    };
    this.history = [
      {
        step: 0,
        signs: signs.map((row) => Int8Array.from(row)),
        orientations: orientations.map((row) => Uint8Array.from(row)),
        positions: geometry.positions,
        directions: geometry.directions,
        intersectionPoints: intersection.points,
        pairs: intersection.pairs,
        activeSegments: [],
      },
    ];
    this.seen = new Map([[stateKey(signs, orientations, chains, length), 0]]);
    this.cycleStart = null;
    this.cyclePeriod = 0;
  }

  step() {
    const { chains, length, wI, chi, eta } = this.params;
    const result = stepState(this.signs, this.orientations, {
      chains,
      length,
      wI,
      chi,
      eta,
    });
    this.signs = result.signs;
    this.orientations = result.orientations;
    this.t += 1;
    const key = stateKey(this.signs, this.orientations, chains, length);
    if (!this.seen.has(key)) {
      this.seen.set(key, this.t);
    } else if (this.cycleStart === null) {
      this.cycleStart = this.seen.get(key);
      this.cyclePeriod = this.t - this.cycleStart;
    }

    const changed = [];
    for (let c = 0; c < chains; c++) {
      for (let i = 0; i < length; i++) {
        if (result.chosenActions[c][i] !== 0) changed.push({ chain: c, segment: i });
      }
    }

    const snapshot = {
      step: this.t,
      signs: result.signs,
      orientations: result.orientations,
      positions: result.positions,
      directions: result.directions,
      fields: result.fields,
      actions: result.chosenActions,
      intersectionPoints: result.intersectionPoints,
      pairs: result.pairs,
      activeSegments: changed,
    };
    this.history.push(snapshot);
    this.last = snapshot;
    return snapshot;
  }

  analyze() {
    const { chains, length } = this.params;
    const geometry = buildGeometry(this.signs, this.orientations, chains, length);
    const intersection = findIntersections(
      geometry.positions,
      geometry.directions,
      chains,
      length,
    );
    const components = componentsFromPairs(this.last.pairs ?? intersection.pairs, chains);
    return {
      period: this.cyclePeriod,
      cycleStart: this.cycleStart,
      intersections: this.last.intersectionPoints?.length ?? intersection.points.length,
      pairs: this.last.pairs?.length ?? intersection.pairs.length,
      clusters: components,
      largestCluster: Math.max(0, ...components.map((comp) => comp.length)),
      frames: chains * length,
      changed: this.last.activeSegments?.length ?? 0,
    };
  }

  getSnapshot(step) {
    return this.history[Math.max(0, Math.min(this.history.length - 1, step))];
  }

  toJSON() {
    const { seed, chains, length, wI, chi, eta } = this.params;
    return {
      engine: V8D_ENGINE_ID,
      source: V8D_SOURCE,
      seed,
      chains,
      length,
      wI,
      chi,
      eta,
      step: this.t,
      cycleStart: this.cycleStart,
      cyclePeriod: this.cyclePeriod,
      signs: this.signs.map((row) => Array.from(row)),
      orientations: this.orientations.map((row) => Array.from(row)),
      intersections: this.last.intersectionPoints ?? [],
      pairs: this.last.pairs ?? [],
    };
  }
}

function componentsFromPairs(pairs, chains) {
  const neighbours = new Map();
  for (let i = 0; i < chains; i++) neighbours.set(i, new Set());
  for (const [a, b] of pairs) {
    neighbours.get(a)?.add(b);
    neighbours.get(b)?.add(a);
  }
  const seen = new Set();
  const components = [];
  for (let i = 0; i < chains; i++) {
    if (seen.has(i) || neighbours.get(i).size === 0) continue;
    const comp = new Set();
    const stack = [i];
    while (stack.length) {
      const u = stack.pop();
      if (comp.has(u)) continue;
      comp.add(u);
      seen.add(u);
      stack.push(...neighbours.get(u));
    }
    if (comp.size >= 2) components.push([...comp].sort((a, b) => a - b));
  }
  return components;
}

export function createV8DEngine(params) {
  return new V8DEngine(params);
}

/** Choose a deterministic seed whose first 14 steps contain intersections. */
export function findRichV8DSeed({ baseSeed = 1, tries = 80, chains = 6, length = 10, wI = 1, chi = 0, eta = 1 } = {}) {
  let best = null;
  for (let i = 0; i < tries; i++) {
    const seed = (baseSeed + i * 7919) >>> 0;
    const engine = new V8DEngine({ seed, chains, length, wI, chi, eta });
    let total = 0;
    let period = 0;
    for (let step = 0; step < 14; step++) {
      const snapshot = engine.step();
      total += snapshot.intersectionPoints.length;
      if (engine.cyclePeriod) {
        period = engine.cyclePeriod;
        break;
      }
    }
    const score = total * 3 + (period ? 2 : 0) + (engine.analyze().largestCluster >= 3 ? 2 : 0);
    if (!best || score > best.score) best = { seed, score, total, period };
    if (score >= 14) break;
  }
  return best;
}
