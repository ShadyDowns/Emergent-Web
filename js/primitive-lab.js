/**
 * One law, many roles — interactive playground for ΔL Universal Primitive Lab v0.1.
 *
 * Seven roles use the very same state transition O_next = O_current + ΔL with
 * the same small set of operations (composition, inversion, application,
 * comparison, preserved order of a chain). What each role adds is only an
 * interpretation: an origin, a truth encoding, a valid region, a zero test...
 * The mathematics lives in js/math/primitive-engine.js; this module renders
 * controls, the role-specific visualisation and the audit panel.
 */

import { i18n } from './i18n.js';
import {
  BYTE_NET_CLASSES,
  PRIMITIVE_COORDINATE_DEFAULTS,
  PRIMITIVE_MEMORY_PRESETS,
  PRIMITIVE_REGISTER_DEFAULTS,
  PRIMITIVE_RUNTIME_DEFAULTS,
  PRIMITIVE_VECTOR_DEFAULTS,
  PRIMITIVE_LAW,
  bytePath,
  byteCensus,
  cycleResidue,
  evaluateLogic,
  evaluateNot,
  isZeroVector,
  logicTruthTable,
  memoryStats,
  runCoordinate,
  runPrimitiveSelfCheck,
  runTransaction,
  runTransfer,
  runVector,
  addVectors,
} from './math/primitive-engine.js';

const ROLES = ['coordinate', 'vector', 'logic', 'memory', 'runtime', 'registers', 'byte'];
const ROLE_CHECK = {
  coordinate: 'coordinate',
  vector: 'vector',
  logic: 'logic',
  memory: 'memory',
  runtime: 'runtime',
  registers: 'transfer',
  byte: 'byte',
};
const BYTE_EXAMPLES = ['00001111', '00011111', '00000111', '11111111', '00000000', '01010101'];

const t = (key, vars) => i18n.t(key, vars);

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function intOr(value, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.trunc(number);
}

function clampInt(value, min, max) {
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

function fmtSigned(value) {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  const abs = Math.abs(value);
  return value > 0 ? `+${abs}` : `−${abs}`;
}

function fmtNumber(value, digits = 6) {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  const text = value.toFixed(digits).replace(/\.?0+$/, '');
  return text.replace('-', '−');
}

function pairText(vector) {
  return `(${fmtSigned(vector[0])}, ${fmtSigned(vector[1])})`;
}

function statCard(label, value, { tone = '', sub = '' } = {}) {
  return `<div class="native-stat order-stat ${tone}">
    <span class="native-stat-label mono">${esc(label)}</span>
    <strong class="order-stat-value mono">${esc(value)}</strong>
    ${sub ? `<span class="order-stat-sub mono">${esc(sub)}</span>` : ''}
  </div>`;
}

function staticText(key, vars) {
  return esc(t(key, vars));
}

/* ------------------------------------------------------------------ */
/* Shared snippets                                                     */
/* ------------------------------------------------------------------ */

function pairInputs(kind, values, { index = null } = {}) {
  const indexAttr = index === null ? '' : ` data-index="${index}"`;
  return `<span class="pair-inputs">
    <input type="number" step="1" value="${esc(values[0])}" data-pinput="${kind}"${indexAttr} data-axis="x" aria-label="x" />
    <span class="pair-sep mono">,</span>
    <input type="number" step="1" value="${esc(values[1])}" data-pinput="${kind}"${indexAttr} data-axis="y" aria-label="y" />
  </span>`;
}

function auditHTML() {
  const rows = ROLES.map((role) => {
    const extraKey = role === 'registers' ? 'registers' : role;
    return `<tr>
      <td><span class="mono role-dot" style="--role:${roleColour(role)}"></span>${staticText(`primitive.role.${role}`)}</td>
      <td>${staticText(`primitive.roleTitle.${role}`)}</td>
      <td>${staticText(`primitive.audit.interpretation.${extraKey}`)}</td>
    </tr>`;
  }).join('');
  return `<div class="panel primitive-audit">
    <div class="panel-head">
      <span class="panel-title">${staticText('primitive.audit.title')}</span>
      <span class="status-pill known">${staticText('primitive.audit.badge')}</span>
    </div>
    <div class="audit-grid">
      <div class="audit-card">
        <span class="mono tiny">${staticText('primitive.audit.lawLabel')}</span>
        <code class="audit-law">${esc(PRIMITIVE_LAW)}</code>
      </div>
      <div class="audit-card">
        <span class="mono tiny">${staticText('primitive.audit.opsLabel')}</span>
        <p>${staticText('primitive.audit.ops')}</p>
      </div>
    </div>
    <div class="audit-table-wrap">
      <table class="trace-table audit-table">
        <thead><tr>
          <th>${staticText('primitive.audit.tableRole')}</th>
          <th>${staticText('primitive.audit.tableTitle')}</th>
          <th>${staticText('primitive.audit.tableInterpretation')}</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <p class="tiny-note"><strong>${staticText('primitive.audit.noteTitle')}</strong> ${staticText('primitive.audit.note')}</p>
  </div>`;
}

function roleColour(role) {
  return (
    {
      coordinate: '#5fe1ff',
      vector: '#37f2c9',
      logic: '#c46bff',
      memory: '#ffd166',
      runtime: '#ff9b45',
      registers: '#7aa2ff',
      byte: '#ff6b9d',
    }[role] ?? '#5fe1ff'
  );
}

/* ------------------------------------------------------------------ */
/* Role 1 — coordinate                                                 */
/* ------------------------------------------------------------------ */

function coordinateChartSVG(states) {
  const width = 470;
  const height = 300;
  const margin = 40;
  const xs = states.map((state) => state[0]);
  const ys = states.map((state) => state[1]);
  const xmin = Math.min(...xs) - 0.9;
  const xmax = Math.max(...xs) + 0.9;
  const ymin = Math.min(...ys) - 0.9;
  const ymax = Math.max(...ys) + 0.9;
  const px = (value) => margin + ((value - xmin) / (xmax - xmin)) * (width - 2 * margin);
  const py = (value) => height - margin - ((value - ymin) / (ymax - ymin)) * (height - 2 * margin);
  const parts = [];

  for (let tick = Math.ceil(xmin); tick <= Math.floor(xmax); tick++) {
    parts.push(
      `<line x1="${px(tick)}" y1="${margin}" x2="${px(tick)}" y2="${height - margin}" stroke="rgba(120,190,255,.08)" stroke-width="1" />`,
      `<text x="${px(tick)}" y="${height - margin + 16}" text-anchor="middle" class="graph-svg-node">${tick}</text>`,
    );
  }
  for (let tick = Math.ceil(ymin); tick <= Math.floor(ymax); tick++) {
    parts.push(
      `<line x1="${margin}" y1="${py(tick)}" x2="${width - margin}" y2="${py(tick)}" stroke="rgba(120,190,255,.08)" stroke-width="1" />`,
      `<text x="${margin - 8}" y="${py(tick) + 3}" text-anchor="end" class="graph-svg-node">${tick}</text>`,
    );
  }
  if (xmin <= 0 && xmax >= 0) {
    parts.push(`<line x1="${px(0)}" y1="${margin}" x2="${px(0)}" y2="${height - margin}" stroke="rgba(120,190,255,.28)" stroke-width="1" />`);
  }
  if (ymin <= 0 && ymax >= 0) {
    parts.push(`<line x1="${margin}" y1="${py(0)}" x2="${width - margin}" y2="${py(0)}" stroke="rgba(120,190,255,.28)" stroke-width="1" />`);
  }
  parts.push(
    `<polyline points="${states.map((state) => `${px(state[0]).toFixed(1)},${py(state[1]).toFixed(1)}`).join(' ')}" fill="none" stroke="#5fe1ff" stroke-width="2" stroke-opacity=".7" />`,
  );
  states.forEach((state, index) => {
    const x = px(state[0]);
    const y = py(state[1]);
    const colour = index === 0 ? '#3f8cff' : index === states.length - 1 ? '#37f2c9' : '#5fe1ff';
    parts.push(
      `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="#071523" stroke="${colour}" stroke-width="1.8" />`,
      `<text x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}" text-anchor="middle" class="graph-svg-index">${index}</text>`,
      `<text x="${x.toFixed(1)}" y="${(y + 24).toFixed(1)}" text-anchor="middle" class="graph-svg-coord">${esc(pairText(state))}</text>`,
    );
  });
  return `<svg viewBox="0 0 ${width} ${height}" class="primitive-svg" role="img" aria-label="${esc(t('primitive.coord.chartAria'))}">${parts.join('')}</svg>`;
}

function renderCoordinate() {
  const c = lab.coordinate;
  const result = runCoordinate({ origin: c.origin, deltas: c.deltas, rebasedOrigin: c.rebased });
  const cycle = c.corrupted ? PRIMITIVE_COORDINATE_DEFAULTS.corruptedCycle : PRIMITIVE_COORDINATE_DEFAULTS.cycle;
  const residue = cycleResidue(cycle);
  const closed = isZeroVector(residue);

  const controls = `
    <div class="field">
      <span class="field-label">${staticText('primitive.coord.origin')}</span>
      ${pairInputs('coord-origin', c.origin)}
    </div>
    <div class="field">
      <span class="field-label">${staticText('primitive.coord.deltas')}</span>
      <div class="pair-list">
        ${c.deltas
          .map(
            (delta, index) => `<div class="pair-row">
              <span class="mono pair-label">Δ${index + 1}</span>
              ${pairInputs('coord-delta', delta, { index })}
            </div>`,
          )
          .join('')}
      </div>
    </div>
    <div class="field">
      <span class="field-label">${staticText('primitive.coord.rebased')}</span>
      ${pairInputs('coord-rebased', c.rebased)}
    </div>
    <div class="panel-divider"></div>
    <div class="field">
      <span class="field-label">${staticText('primitive.coord.cycleTitle')}</span>
      <p class="field-hint">${staticText('primitive.coord.cycleHint')}</p>
      <label class="check-field" for="coord-corrupt">
        <input type="checkbox" id="coord-corrupt" data-pcheck="coord-corrupt" ${c.corrupted ? 'checked' : ''} />
        <span>${staticText('primitive.coord.breakCycle')}</span>
      </label>
      <div class="coordinate-cycle ${closed ? 'is-ok' : 'is-bad'}">
        <span class="mono">${closed ? staticText('primitive.coord.cycleOk') : staticText('primitive.coord.cycleBroken', { residue: pairText(residue) })}</span>
      </div>
    </div>
    <button type="button" class="btn btn-small btn-ghost btn-full" data-primitive-reset>${staticText('primitive.reset')}</button>`;

  const stats = [
    statCard(t('primitive.coord.stat.net'), pairText(result.net)),
    statCard(t('primitive.coord.stat.final'), pairText(result.final), { tone: 'is-accent' }),
    statCard(t('primitive.coord.stat.reconstructed'), pairText(result.reconstructed), {
      tone: result.reconstructedMatches ? 'is-good' : 'is-bad',
      sub: result.reconstructedMatches ? t('primitive.coord.matches') : t('primitive.coord.differs'),
    }),
    statCard(t('primitive.coord.stat.rebasedFinal'), pairText(result.rebasedFinal), {
      sub: t('primitive.coord.rebasedSub', { origin: pairText(c.rebased) }),
    }),
    statCard(t('primitive.coord.stat.recovered'), pairText(result.recoveredNet), {
      tone: result.recoveredMatches ? 'is-good' : 'is-bad',
      sub: result.recoveredMatches ? t('primitive.coord.matches') : t('primitive.coord.differs'),
    }),
  ].join('');

  const chainRows = result.states
    .map(
      (state, index) => `<tr>
        <td class="mono">${index}</td>
        <td class="mono">${index === 0 ? '—' : pairText(c.deltas[index - 1])}</td>
        <td class="mono">${pairText(state)}</td>
        <td class="mono muted">${pairText(result.rebasedStates[index])}</td>
      </tr>`,
    )
    .join('');

  const stage = `
    <div class="panel-head">
      <span class="panel-title">${staticText('primitive.coord.chainTitle')}</span>
      <span class="mono small">${staticText('primitive.coord.applyLabel')}</span>
    </div>
    ${coordinateChartSVG(result.states)}
    <p class="tiny-note">${staticText('primitive.coord.substrate')}</p>`;

  const side = `
    <div class="panel-head"><span class="panel-title">${staticText('primitive.detailTitle')}</span></div>
    <div class="table-wrap">
      <table class="trace-table coord-table">
        <thead><tr>
          <th>${staticText('primitive.coord.col.step')}</th>
          <th>${staticText('primitive.coord.col.delta')}</th>
          <th>${staticText('primitive.coord.col.state')}</th>
          <th>${staticText('primitive.coord.col.rebased')}</th>
        </tr></thead>
        <tbody>${chainRows}</tbody>
      </table>
    </div>
    <p class="field-hint">${staticText('primitive.coord.rebasedNote', { origin: pairText(c.rebased), final: pairText(result.rebasedFinal) })}</p>
    <div class="callout">
      <span class="mono tiny">${staticText('primitive.coord.invariantLabel')}</span>
      <code>O₀ ${esc(pairText(result.origin))} + ΣΔL ${esc(pairText(result.net))} = ${esc(pairText(result.final))}</code>
    </div>`;

  return { controls, stats, stage, side, pass: selfCheck.checks.coordinate };
}

/* ------------------------------------------------------------------ */
/* Role 2 — vector                                                     */
/* ------------------------------------------------------------------ */

function vectorChartSVG(vec) {
  const width = 470;
  const height = 300;
  const margin = 34;
  const biggest = Math.max(Math.abs(vec.resultant[0]), Math.abs(vec.resultant[1]));
  const span = Math.max(3.5, biggest + 0.8);
  const xmin = -span;
  const xmax = span;
  const ymin = -span;
  const ymax = span;
  const size = Math.min(width - 2 * margin, height - 2 * margin);
  const originX = margin + ((0 - xmin) / (xmax - xmin)) * (width - 2 * margin);
  const originY = height - margin - ((0 - ymin) / (ymax - ymin)) * (height - 2 * margin);
  const px = (value) => margin + ((value - xmin) / (xmax - xmin)) * (width - 2 * margin);
  const py = (value) => height - margin - ((value - ymin) / (ymax - ymin)) * (height - 2 * margin);
  const parts = [
    `<line x1="${margin}" y1="${originY}" x2="${width - margin}" y2="${originY}" stroke="rgba(120,190,255,.22)" stroke-width="1" />`,
    `<line x1="${originX}" y1="${margin}" x2="${originX}" y2="${height - margin}" stroke="rgba(120,190,255,.22)" stroke-width="1" />`,
  ];

  if (span <= 24) {
    for (const point of vec.noiseSamples) {
      parts.push(
        `<line x1="${originX}" y1="${originY}" x2="${px(point[0]).toFixed(1)}" y2="${py(point[1]).toFixed(1)}" stroke="#ff9b45" stroke-width="1" stroke-opacity=".32" />`,
      );
    }
  }

  if (vec.resultant[0] !== 0 || vec.resultant[1] !== 0) {
    const x2 = px(vec.resultant[0]);
    const y2 = py(vec.resultant[1]);
    const dx = x2 - originX;
    const dy = y2 - originY;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const head = 11;
    const wing = 5.5;
    const baseX = x2 - ux * head;
    const baseY = y2 - uy * head;
    parts.push(
      `<line x1="${originX}" y1="${originY}" x2="${baseX.toFixed(1)}" y2="${baseY.toFixed(1)}" stroke="#37f2c9" stroke-width="2.8" />`,
      `<polygon points="${x2.toFixed(1)},${y2.toFixed(1)} ${(baseX - uy * wing).toFixed(1)},${(baseY + ux * wing).toFixed(1)} ${(baseX + uy * wing).toFixed(1)},${(baseY - ux * wing).toFixed(1)}" fill="#37f2c9" />`,
      `<text x="${(x2 + (dx >= 0 ? 8 : -8)).toFixed(1)}" y="${(y2 + (dy >= 0 ? -8 : 16)).toFixed(1)}" text-anchor="${dx >= 0 ? 'start' : 'end'}" class="graph-svg-crossing" fill="#37f2c9">${esc(pairText(vec.resultant))}</text>`,
    );
  } else {
    parts.push(
      `<circle cx="${originX}" cy="${originY}" r="7" fill="#071523" stroke="#37f2c9" stroke-width="2" />`,
      `<text x="${originX + 12}" y="${originY - 10}" class="graph-svg-crossing" fill="#37f2c9">(0, 0)</text>`,
    );
  }
  parts.push(`<circle cx="${originX}" cy="${originY}" r="3" fill="#e7f3ff" />`);

  return `<svg viewBox="0 0 ${width} ${height}" class="primitive-svg" role="img" aria-label="${esc(t('primitive.vec.chartAria'))}" style="--unused:${size}px">${parts.join('')}</svg>`;
}

function renderVector() {
  const v = lab.vector;
  const result = runVector({ noisePairs: v.noisePairs, biasCount: v.biasCount, bias: v.bias });
  const controls = `
    <div class="field">
      <span class="field-label">${staticText('primitive.vec.bias')}</span>
      ${pairInputs('vec-bias', v.bias)}
    </div>
    <div class="field-row">
      <label class="field" for="vec-bias-count">
        <span class="field-label">${staticText('primitive.vec.biasCount')}</span>
        <input id="vec-bias-count" type="number" step="1" min="0" max="2000" value="${esc(v.biasCount)}" data-pinput="vec-bias-count" />
      </label>
      <label class="field" for="vec-noise-pairs">
        <span class="field-label">${staticText('primitive.vec.noise')}</span>
        <input id="vec-noise-pairs" type="number" step="1" min="0" max="2000" value="${esc(v.noisePairs)}" data-pinput="vec-noise-pairs" />
      </label>
    </div>
    <p class="field-hint">${staticText('primitive.vec.noiseHint')}</p>
    <div class="inline-actions">
      <button type="button" class="btn btn-small btn-ghost" data-vector-preset="reference">${staticText('primitive.vec.presetReference')}</button>
      <button type="button" class="btn btn-small btn-ghost" data-vector-preset="zero">${staticText('primitive.vec.presetZero')}</button>
    </div>
    <button type="button" class="btn btn-small btn-ghost btn-full" data-primitive-reset>${staticText('primitive.reset')}</button>`;

  const stats = [
    statCard(t('primitive.vec.stat.resultant'), pairText(result.resultant), { tone: 'is-accent' }),
    statCard(t('primitive.vec.stat.magnitude'), fmtNumber(result.magnitude)),
    statCard(t('primitive.vec.stat.angle'), `${fmtNumber(result.angleDeg, 3)}°`),
    statCard(t('primitive.vec.stat.noiseNet'), pairText(result.noiseNet), { tone: 'is-good' }),
    statCard(t('primitive.vec.stat.biasNet'), pairText(result.biasNet)),
    statCard(t('primitive.vec.stat.micro'), String(result.microDeltaCount), {
      sub: t('primitive.vec.stat.microSub', { pairs: result.noisePairs, bias: result.biasCount }),
    }),
  ].join('');

  const stage = `
    <div class="panel-head">
      <span class="panel-title">${staticText('primitive.vec.stageTitle')}</span>
      <span class="mono small">${staticText('primitive.vec.stageMeta', { count: result.microDeltaCount })}</span>
    </div>
    ${vectorChartSVG(result)}
    <div class="callout">
      <span class="mono tiny">${staticText('primitive.vec.equationLabel')}</span>
      <code>${staticText('primitive.vec.equation', { noise: pairText(result.noiseNet), bias: pairText(result.biasNet), resultant: pairText(result.resultant) })}</code>
    </div>`;

  const samplePairs = result.noiseSamples
    .slice(0, 6)
    .map((point) => `<span class="tag mono">${esc(pairText(point))}</span>`)
    .join('');
  const side = `
    <div class="panel-head"><span class="panel-title">${staticText('primitive.vec.readingTitle')}</span></div>
    <p class="field-hint">${staticText('primitive.vec.reading')}</p>
    <div class="callout">
      <span class="mono tiny">${staticText('primitive.vec.sampleLabel')}</span>
      <div class="tags">${samplePairs}</div>
    </div>
    <p class="field-hint">${staticText('primitive.vec.cancelNote')}</p>
    <p class="tiny-note">${staticText('primitive.vec.note')}</p>
    <div class="vector-meta mono">
      <span>${staticText('primitive.vec.stat.micro')}: ${result.microDeltaCount}</span>
      <span>${staticText('primitive.vec.stat.noiseNet')}: ${esc(pairText(result.noiseNet))}</span>
    </div>`;

  return { controls, stats, stage, side, pass: selfCheck.checks.vector };
}

/* ------------------------------------------------------------------ */
/* Role 3 — Boolean gates                                              */
/* ------------------------------------------------------------------ */

function logicBool(value) {
  return value ? staticText('primitive.logic.true') : staticText('primitive.logic.false');
}

function renderLogic() {
  const l = lab.logic;
  const current = evaluateLogic(l.a, l.b);
  const table = logicTruthTable();
  const notA = evaluateNot(l.a);
  const controls = `
    <div class="logic-inputs">
      <div class="field">
        <span class="field-label">${staticText('primitive.logic.a')}</span>
        <div class="segmented logic-toggle" role="group" aria-label="${esc(t('primitive.logic.a'))}">
          <button type="button" data-logic-toggle="a" data-logic-value="0" class="${!l.a ? 'is-active' : ''}" aria-pressed="${!l.a}">${staticText('primitive.logic.false')}</button>
          <button type="button" data-logic-toggle="a" data-logic-value="1" class="${l.a ? 'is-active' : ''}" aria-pressed="${l.a}">${staticText('primitive.logic.true')}</button>
        </div>
      </div>
      <div class="field">
        <span class="field-label">${staticText('primitive.logic.b')}</span>
        <div class="segmented logic-toggle" role="group" aria-label="${esc(t('primitive.logic.b'))}">
          <button type="button" data-logic-toggle="b" data-logic-value="0" class="${!l.b ? 'is-active' : ''}" aria-pressed="${!l.b}">${staticText('primitive.logic.false')}</button>
          <button type="button" data-logic-toggle="b" data-logic-value="1" class="${l.b ? 'is-active' : ''}" aria-pressed="${l.b}">${staticText('primitive.logic.true')}</button>
        </div>
      </div>
    </div>
    <p class="field-hint">${staticText('primitive.logic.encodingNote')}</p>
    <div class="callout">
      <span class="mono tiny">${staticText('primitive.logic.thresholdLabel')}</span>
      <code>${staticText('primitive.logic.thresholds')}</code>
    </div>
    <button type="button" class="btn btn-small btn-ghost btn-full" data-primitive-reset>${staticText('primitive.reset')}</button>`;

  const outBool = (value) => `<span class="status-pill ${value ? 'known' : ''}">${esc(value ? '1 / True' : '0 / False')}</span>`;
  const stats = [
    statCard(t('primitive.logic.stat.deltaA'), fmtSigned(current.deltaA), { sub: t('primitive.logic.stat.deltaSub') }),
    statCard(t('primitive.logic.stat.deltaB'), fmtSigned(current.deltaB)),
    statCard(t('primitive.logic.stat.sum'), fmtSigned(current.sum), { tone: 'is-accent' }),
    statCard(t('primitive.logic.stat.and'), current.AND ? 'True' : 'False', { tone: current.AND ? 'is-good' : '' }),
    statCard(t('primitive.logic.stat.or'), current.OR ? 'True' : 'False', { tone: current.OR ? 'is-good' : '' }),
    statCard(t('primitive.logic.stat.xor'), current.XOR ? 'True' : 'False', { tone: current.XOR ? 'is-good' : '' }),
    statCard(t('primitive.logic.stat.not'), notA.NOT ? 'True' : 'False', { sub: `${fmtSigned(notA.delta)} → ${fmtSigned(notA.inverse)}` }),
  ].join('');

  const tableRows = table
    .map((row) => {
      const active = row.A === l.a && row.B === l.b;
      return `<tr class="${active ? 'is-current' : ''}">
        <td class="mono">${row.A ? '1' : '0'}</td>
        <td class="mono">${row.B ? '1' : '0'}</td>
        <td class="mono">${fmtSigned(row.deltaA)}</td>
        <td class="mono">${fmtSigned(row.deltaB)}</td>
        <td class="mono">${fmtSigned(row.sum)}</td>
        <td class="mono">${row.AND ? '1' : '0'}</td>
        <td class="mono">${row.OR ? '1' : '0'}</td>
        <td class="mono">${row.XOR ? '1' : '0'}</td>
      </tr>`;
    })
    .join('');

  const stage = `
    <div class="panel-head">
      <span class="panel-title">${staticText('primitive.logic.tableTitle')}</span>
      <span class="mono small">A=${esc(logicBool(l.a))} · B=${esc(logicBool(l.b))}</span>
    </div>
    <div class="table-wrap">
      <table class="trace-table logic-table">
        <thead><tr>
          <th>A</th><th>B</th><th>ΔA</th><th>ΔB</th><th>ΣΔL</th><th>AND</th><th>OR</th><th>XOR</th>
        </tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>
    <div class="callout">
      <span class="mono tiny">${staticText('primitive.logic.currentLabel')}</span>
      <code>ΔA ${esc(fmtSigned(current.deltaA))} + ΔB ${esc(fmtSigned(current.deltaB))} = ${esc(fmtSigned(current.sum))} → AND ${current.AND ? 1 : 0} · OR ${current.OR ? 1 : 0} · XOR ${current.XOR ? 1 : 0}</code>
    </div>`;

  const side = `
    <div class="panel-head"><span class="panel-title">${staticText('primitive.logic.notTitle')}</span></div>
    <div class="table-wrap">
      <table class="trace-table logic-table">
        <thead><tr><th>A</th><th>ΔA</th><th>${staticText('primitive.logic.inverse')}</th><th>NOT</th></tr></thead>
        <tbody>
          <tr class="${!l.a ? 'is-current' : ''}"><td class="mono">0</td><td class="mono">−1</td><td class="mono">+1</td><td class="mono">1</td></tr>
          <tr class="${l.a ? 'is-current' : ''}"><td class="mono">1</td><td class="mono">+1</td><td class="mono">−1</td><td class="mono">0</td></tr>
        </tbody>
      </table>
    </div>
    <div class="callout">
      <span class="mono tiny">${staticText('primitive.logic.currentLabel')}</span>
      <code>${staticText('primitive.logic.inverseNote', { delta: fmtSigned(notA.delta), inverse: fmtSigned(notA.inverse), not: notA.NOT ? 1 : 0 })}</code>
    </div>
    <p class="field-hint">${staticText('primitive.logic.meaningNote')}</p>
    <p class="tiny-note">${staticText('primitive.logic.note')}</p>`;

  return { controls, stats, stage, side, pass: selfCheck.checks.logic };
}

/* ------------------------------------------------------------------ */
/* Role 4 — memory                                                     */
/* ------------------------------------------------------------------ */

function renderMemory() {
  const m = lab.memory;
  const stats = memoryStats(m.sequence);
  const activePreset = PRIMITIVE_MEMORY_PRESETS.find(
    (preset) => preset.sequence.join(',') === m.sequence.join(','),
  );

  const presetChips = PRIMITIVE_MEMORY_PRESETS.map(
    (preset) =>
      `<button type="button" data-memory-preset="${preset.id}" class="${activePreset?.id === preset.id ? 'is-active' : ''}" aria-pressed="${activePreset?.id === preset.id}">${esc(t(`primitive.mem.preset.${preset.id}`))}</button>`,
  ).join('');

  const controls = `
    <div class="field">
      <span class="field-label">${staticText('primitive.mem.presets')}</span>
      <div class="filter-chips v05-chip-row" role="group" aria-label="${esc(t('primitive.mem.presets'))}">${presetChips}</div>
    </div>
    <div class="panel-divider"></div>
    <div class="field">
      <span class="field-label">${staticText('primitive.mem.sequence')}</span>
      <div class="memory-track-wrap">
        ${
          m.sequence.length
            ? `<div class="memory-track">${m.sequence
                .map((delta) => `<span class="mem-cell ${delta > 0 ? 'pos' : 'neg'}"><i>${delta > 0 ? '+' : '−'}</i></span>`)
                .join('')}</div>`
            : `<p class="field-hint memory-empty">${staticText('primitive.mem.empty')}</p>`
        }
      </div>
    </div>
    <div class="inline-actions">
      <button type="button" class="btn btn-small btn-primary" data-memory-append="1">${staticText('primitive.mem.appendPlus')}</button>
      <button type="button" class="btn btn-small btn-ghost" data-memory-append="-1">${staticText('primitive.mem.appendMinus')}</button>
    </div>
    <div class="inline-actions">
      <button type="button" class="btn btn-small btn-ghost" data-memory-undo ${m.sequence.length ? '' : 'disabled'}>${staticText('primitive.mem.undo')}</button>
      <button type="button" class="btn btn-small btn-ghost" data-memory-clear ${m.sequence.length ? '' : 'disabled'}>${staticText('primitive.mem.clear')}</button>
    </div>
    <button type="button" class="btn btn-small btn-ghost btn-full" data-primitive-reset>${staticText('primitive.reset')}</button>`;

  const statCards = [
    statCard(t('primitive.mem.stat.residue'), fmtSigned(stats.residue), { tone: 'is-accent' }),
    statCard(t('primitive.mem.stat.volume'), String(stats.experienceVolume)),
    statCard(t('primitive.mem.stat.p'), String(stats.positiveCount)),
    statCard(t('primitive.mem.stat.n'), String(stats.negativeCount)),
    statCard(t('primitive.mem.stat.paired'), String(stats.pairedActivity)),
    statCard(t('primitive.mem.stat.excess'), String(stats.unpairedExcess)),
  ].join('');

  const tableRows = PRIMITIVE_MEMORY_PRESETS.map((preset) => {
    const row = memoryStats(preset.sequence);
    const active = activePreset?.id === preset.id;
    return `<tr class="${active ? 'is-current' : ''}">
      <td>${esc(t(`primitive.mem.preset.${preset.id}`))}${active ? ` <span class="tag">${staticText('primitive.mem.current')}</span>` : ''}</td>
      <td class="mono">${row.sequence.map((value) => (value > 0 ? '+' : '−')).join('') || '—'}</td>
      <td class="mono">${row.positiveCount}</td>
      <td class="mono">${row.negativeCount}</td>
      <td class="mono">${fmtSigned(row.residue)}</td>
      <td class="mono">${row.experienceVolume}</td>
      <td class="mono">${row.pairedActivity}</td>
      <td class="mono">${row.unpairedExcess}</td>
    </tr>`;
  }).join('');

  const stage = `
    <div class="panel-head">
      <span class="panel-title">${staticText('primitive.mem.observationTitle')}</span>
    </div>
    <div class="memory-compare">
      <div class="memory-meter">
        <div class="memory-meter-head"><span class="mono">${staticText('primitive.mem.stat.residue')}</span><strong class="mono">${esc(fmtSigned(stats.residue))}</strong></div>
        <div class="meter"><i style="width:${Math.min(100, (Math.abs(stats.residue) / 8) * 100)}%"></i></div>
        <span class="field-hint">${staticText('primitive.mem.residueHint')}</span>
      </div>
      <div class="memory-meter">
        <div class="memory-meter-head"><span class="mono">${staticText('primitive.mem.stat.volume')}</span><strong class="mono">${stats.experienceVolume}</strong></div>
        <div class="meter meter-volume"><i style="width:${Math.min(100, (stats.experienceVolume / 8) * 100)}%"></i></div>
        <span class="field-hint">${staticText('primitive.mem.volumeHint')}</span>
      </div>
    </div>
    <p class="order-showcase-text">${staticText('primitive.mem.keyObservation')}</p>
    <div class="callout">
      <span class="mono tiny">${staticText('primitive.mem.formulaLabel')}</span>
      <code>residue = P − N = ${stats.positiveCount} − ${stats.negativeCount} = ${esc(fmtSigned(stats.residue))} · volume = P + N = ${stats.experienceVolume}</code>
    </div>`;

  const side = `
    <div class="panel-head">
      <span class="panel-title">${staticText('primitive.mem.tableTitle')}</span>
      <span class="mono small">v0.1</span>
    </div>
    <div class="table-wrap">
      <table class="trace-table memory-table">
        <thead><tr>
          <th>${staticText('primitive.mem.col.trace')}</th>
          <th>${staticText('primitive.mem.col.sequence')}</th>
          <th>P</th><th>N</th>
          <th>P − N</th>
          <th>P + N</th>
          <th>${staticText('primitive.mem.col.paired')}</th>
          <th>${staticText('primitive.mem.col.excess')}</th>
        </tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>
    <p class="field-hint">${staticText('primitive.mem.tableNote')}</p>
    <p class="tiny-note">${staticText('primitive.mem.note')}</p>`;

  return { controls, stats: statCards, stage, side, pass: selfCheck.checks.memory };
}

/* ------------------------------------------------------------------ */
/* Role 5 — runtime / rollback                                         */
/* ------------------------------------------------------------------ */

function parseProgram(text) {
  const tokens = String(text ?? '')
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (!tokens.length) return { ok: false };
  const values = [];
  for (const token of tokens) {
    const value = Number(token);
    if (!Number.isFinite(value)) return { ok: false };
    values.push(Math.trunc(value));
  }
  return { ok: true, values };
}

function renderRuntime() {
  const r = lab.runtime;
  const result = runTransaction(r);
  const commits = result.trace.filter((row) => row.action === 'commit').length;

  const controls = `
    <div class="field-row">
      <label class="field" for="runtime-min">
        <span class="field-label">${staticText('primitive.runtime.min')}</span>
        <input id="runtime-min" type="number" step="1" value="${esc(r.min)}" data-pinput="runtime-min" />
      </label>
      <label class="field" for="runtime-max">
        <span class="field-label">${staticText('primitive.runtime.max')}</span>
        <input id="runtime-max" type="number" step="1" value="${esc(r.max)}" data-pinput="runtime-max" />
      </label>
    </div>
    <label class="field" for="runtime-start">
      <span class="field-label">${staticText('primitive.runtime.initial')}</span>
      <input id="runtime-start" type="number" step="1" value="${esc(r.start)}" data-pinput="runtime-start" />
    </label>
    <label class="field" for="runtime-program">
      <span class="field-label">${staticText('primitive.runtime.program')}</span>
      <input id="runtime-program" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" value="${esc(r.program.join(', '))}" data-pinput="runtime-program" />
      <span class="field-hint">${staticText('primitive.runtime.programHint')}</span>
    </label>
    <div class="inline-actions">
      <button type="button" class="btn btn-small btn-primary" data-runtime-apply>${staticText('primitive.runtime.apply')}</button>
      <button type="button" class="btn btn-small btn-ghost" data-runtime-preset>${staticText('primitive.runtime.preset')}</button>
    </div>
    <button type="button" class="btn btn-small btn-ghost btn-full" data-primitive-reset>${staticText('primitive.reset')}</button>`;

  const stats = [
    statCard(t('primitive.runtime.stat.final'), fmtSigned(result.final), { tone: 'is-accent' }),
    statCard(t('primitive.runtime.stat.rollbacks'), String(result.rollbacks), { tone: result.rollbacks ? 'is-warn' : '' }),
    statCard(t('primitive.runtime.stat.commits'), String(commits)),
    statCard(t('primitive.runtime.stat.region'), `[${result.min}, ${result.max}]`),
    statCard(t('primitive.runtime.stat.steps'), String(result.trace.length)),
    statCard(t('primitive.runtime.stat.status'), result.pass ? t('primitive.runtime.stat.pass') : t('primitive.runtime.stat.fail'), {
      tone: result.pass ? 'is-good' : 'is-bad',
      sub: result.pass ? t('primitive.runtime.stat.passSub') : t('primitive.runtime.stat.failSub'),
    }),
  ].join('');

  const rows = result.trace
    .map(
      (row, index) => `<tr class="${row.action === 'rollback' ? 'is-rollback' : ''}">
        <td class="mono">${index + 1}</td>
        <td class="mono">${fmtSigned(row.before)}</td>
        <td class="mono">${fmtSigned(row.delta)}</td>
        <td class="mono">${fmtSigned(row.candidate)}</td>
        <td>${row.valid ? `<span class="status-pill known">${staticText('primitive.yes')}</span>` : `<span class="status-pill unclassified">${staticText('primitive.no')}</span>`}</td>
        <td><span class="mono action-word ${row.action}">${esc(t(`primitive.runtime.action.${row.action}`))}</span></td>
        <td class="mono">${fmtSigned(row.after)}</td>
      </tr>`,
    )
    .join('');

  const stage = `
    <div class="panel-head">
      <span class="panel-title">${staticText('primitive.runtime.traceTitle')}</span>
      <span class="mono small">${staticText('primitive.runtime.regionLabel')}: [${result.min}, ${result.max}]</span>
    </div>
    <div class="table-wrap">
      <table class="trace-table runtime-table">
        <thead><tr>
          <th>${staticText('primitive.runtime.col.step')}</th>
          <th>${staticText('primitive.runtime.col.before')}</th>
          <th>${staticText('primitive.runtime.col.delta')}</th>
          <th>${staticText('primitive.runtime.col.candidate')}</th>
          <th>${staticText('primitive.runtime.col.valid')}</th>
          <th>${staticText('primitive.runtime.col.action')}</th>
          <th>${staticText('primitive.runtime.col.after')}</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div class="callout ${result.pass ? '' : 'is-bad'}">
      <span class="mono tiny">${staticText('primitive.runtime.invariantLabel')}</span>
      <code>${result.pass ? staticText('primitive.runtime.invariantOk', { min: result.min, max: result.max }) : staticText('primitive.runtime.invariantBad')}</code>
    </div>`;

  const side = `
    <div class="panel-head"><span class="panel-title">${staticText('primitive.runtime.ruleTitle')}</span></div>
    <p class="field-hint">${staticText('primitive.runtime.ruleText')}</p>
    <div class="callout">
      <span class="mono tiny">${staticText('primitive.runtime.rollbackLabel')}</span>
      <code>${staticText('primitive.runtime.rollbackFormula')}</code>
    </div>
    <div class="order-fact-grid order-fact-grid-2">
      <div class="order-fact"><span class="mono">${staticText('primitive.runtime.stat.final')}</span><strong class="mono">${fmtSigned(result.final)}</strong></div>
      <div class="order-fact"><span class="mono">${staticText('primitive.runtime.stat.rollbacks')}</span><strong class="mono">${result.rollbacks}</strong></div>
    </div>
    <p class="tiny-note">${staticText('primitive.runtime.note')}</p>`;

  return { controls, stats, stage, side, pass: selfCheck.checks.runtime };
}

/* ------------------------------------------------------------------ */
/* Role 6 — two registers                                              */
/* ------------------------------------------------------------------ */

function renderRegisters() {
  const r = lab.registers;
  let result;
  try {
    result = runTransfer({ a: r.a, b: r.b });
  } catch {
    lab.registers.a = clampInt(r.a, 0, 200);
    result = runTransfer({ a: lab.registers.a, b: r.b });
  }

  const controls = `
    <div class="field-row">
      <label class="field" for="reg-a">
        <span class="field-label">${staticText('primitive.reg.a')}</span>
        <input id="reg-a" type="number" step="1" min="0" max="200" value="${esc(r.a)}" data-pinput="reg-a" />
      </label>
      <label class="field" for="reg-b">
        <span class="field-label">${staticText('primitive.reg.b')}</span>
        <input id="reg-b" type="number" step="1" value="${esc(r.b)}" data-pinput="reg-b" />
      </label>
    </div>
    <p class="field-hint">${staticText('primitive.reg.controlHint')}</p>
    <div class="callout">
      <span class="mono tiny">${staticText('primitive.reg.repeatedLabel')}</span>
      <code>ΔL = (−1, +1) · ${staticText('primitive.reg.control')}: A = 0</code>
    </div>
    <button type="button" class="btn btn-small btn-ghost btn-full" data-primitive-reset>${staticText('primitive.reset')}</button>`;

  const stats = [
    statCard(t('primitive.reg.stat.initial'), `(${result.initial[0]}, ${fmtSigned(result.initial[1])})`),
    statCard(t('primitive.reg.stat.steps'), String(result.steps), { tone: 'is-accent', sub: t('primitive.reg.stat.stepsSub') }),
    statCard(t('primitive.reg.stat.final'), `(${result.final[0]}, ${fmtSigned(result.final[1])})`, {
      tone: result.final[0] === 0 ? 'is-good' : 'is-bad',
    }),
    statCard(t('primitive.reg.stat.conserved'), `(${result.initial[0]} + ${fmtSigned(result.initial[1])}) = ${fmtSigned(result.initial[0] + result.initial[1])}`, {
      tone: result.conservedSum ? 'is-good' : 'is-bad',
      sub: result.conservedSum ? t('primitive.reg.stat.conservedSub') : t('primitive.reg.stat.conservedBad'),
    }),
  ].join('');

  const traceChips = result.trace
    .map(
      ([a, b], index) => `<span class="register-chip mono ${index === 0 ? 'is-initial' : ''} ${index === result.trace.length - 1 ? 'is-final' : ''}"><em>${index}</em>(${a}, ${fmtSigned(b)})</span>`,
    )
    .join('');

  const stage = `
    <div class="panel-head">
      <span class="panel-title">${staticText('primitive.reg.traceTitle')}</span>
      <span class="mono small">${staticText('primitive.reg.traceMeta', { steps: result.steps })}</span>
    </div>
    <div class="register-trace" role="list">${traceChips}</div>
    <div class="callout">
      <span class="mono tiny">${staticText('primitive.reg.equationLabel')}</span>
      <code>${staticText('primitive.reg.equation', { a: result.initial[0], b: result.initial[1], steps: result.steps, finalA: result.final[0], finalB: result.final[1] })}</code>
    </div>`;

  const side = `
    <div class="panel-head"><span class="panel-title">${staticText('primitive.reg.ruleTitle')}</span></div>
    <p class="field-hint">${staticText('primitive.reg.ruleText')}</p>
    <div class="order-fact-grid order-fact-grid-2">
      <div class="order-fact"><span class="mono">${staticText('primitive.reg.stat.steps')}</span><strong class="mono">${result.steps}</strong></div>
      <div class="order-fact"><span class="mono">${staticText('primitive.reg.stat.conserved')}</span><strong class="mono">${fmtSigned(result.initial[0] + result.initial[1])}</strong></div>
    </div>
    <p class="tiny-note">${staticText('primitive.reg.note')}</p>`;

  return { controls, stats, stage, side, pass: selfCheck.checks.transfer };
}

/* ------------------------------------------------------------------ */
/* Role 7 — byte as eight ΔL steps                                     */
/* ------------------------------------------------------------------ */

function bytePathSVG(net) {
  const width = 500;
  const height = 248;
  const left = 34;
  const right = 18;
  const top = 22;
  const bottom = 30;
  const x = (index) => left + (index * (width - left - right)) / 8;
  const y = (value) => top + ((8 - value) / 16) * (height - top - bottom);
  const parts = [];

  for (let value = -8; value <= 8; value += 2) {
    parts.push(
      `<line x1="${left}" y1="${y(value)}" x2="${width - right}" y2="${y(value)}" stroke="rgba(120,190,255,${value === 0 ? '.26' : '.09'})" stroke-width="1" />`,
      `<text x="${left - 8}" y="${y(value) + 3}" text-anchor="end" class="graph-svg-node">${fmtSigned(value)}</text>`,
    );
  }
  for (let index = 0; index <= 8; index++) {
    parts.push(`<text x="${x(index)}" y="${height - 8}" text-anchor="middle" class="graph-svg-node">${index}</text>`);
  }
  for (let index = 0; index < 8; index++) {
    const from = net.path[index];
    const to = net.path[index + 1];
    const colour = net.deltas[index] > 0 ? '#5fe1ff' : '#ff9b45';
    parts.push(
      `<line x1="${x(index)}" y1="${y(from)}" x2="${x(index + 1)}" y2="${y(to)}" stroke="${colour}" stroke-width="2.8" stroke-linecap="round" />`,
    );
  }
  net.path.forEach((value, index) => {
    const delta = index === 0 ? null : net.deltas[index - 1];
    const colour = delta === null ? '#3f8cff' : delta > 0 ? '#5fe1ff' : '#ff9b45';
    parts.push(
      `<circle cx="${x(index)}" cy="${y(value)}" r="4.4" fill="#071523" stroke="${colour}" stroke-width="1.8" />`,
      `<text x="${x(index)}" y="${y(value) + (index === 0 ? 18 : -10)}" text-anchor="middle" class="graph-svg-coord">${fmtSigned(value)}</text>`,
    );
  });
  for (let bit = 0; bit < 8; bit++) {
    parts.push(
      `<text x="${x(bit) + (width - left - right) / 16}" y="${top - 8}" text-anchor="middle" class="graph-svg-sign" fill="${net.deltas[bit] > 0 ? '#5fe1ff' : '#ff9b45'}">${net.bits[bit]}</text>`,
    );
  }
  return `<svg viewBox="0 0 ${width} ${height}" class="primitive-svg" role="img" aria-label="${esc(t('primitive.byte.chartAria', { bits: net.bits }))}">${parts.join('')}</svg>`;
}

function renderByte() {
  const b = lab.byte;
  const net = bytePath(b.value);
  const census = byteCensus();
  const bitButtons = Array.from(net.bits)
    .map(
      (bit, index) => `<button type="button" class="byte-bit ${bit === '1' ? 'is-one' : ''}" data-byte-bit="${index}" aria-pressed="${bit === '1'}" aria-label="${esc(t('primitive.byte.bitAria', { bit: 8 - index, value: bit }))}">
        <strong>${bit}</strong>
        <span class="mono">${bit === '1' ? '+1' : '−1'}</span>
      </button>`,
    )
    .join('');

  const controls = `
    <div class="field">
      <span class="field-label">${staticText('primitive.byte.bits')}</span>
      <div class="byte-bits" role="group" aria-label="${esc(t('primitive.byte.bits'))}">${bitButtons}</div>
    </div>
    <label class="field" for="byte-value">
      <span class="field-label">${staticText('primitive.byte.value')}</span>
      <input id="byte-value" type="number" step="1" min="0" max="255" value="${esc(b.value)}" data-pinput="byte-value" />
      <span class="field-hint">${staticText('primitive.byte.valueHint')}</span>
    </label>
    <div class="inline-actions">
      <button type="button" class="btn btn-small btn-ghost" data-byte-random>${staticText('primitive.byte.random')}</button>
      <button type="button" class="btn btn-small btn-ghost" data-primitive-reset>${staticText('primitive.reset')}</button>
    </div>`;

  const stats = [
    statCard(t('primitive.byte.stat.value'), String(net.value)),
    statCard(t('primitive.byte.stat.bits'), net.bits),
    statCard(t('primitive.byte.stat.net'), fmtSigned(net.net), { tone: 'is-accent' }),
    statCard(t('primitive.byte.stat.distinct'), String(census.trajectories), { tone: 'is-good' }),
    statCard(t('primitive.byte.stat.classes'), String(census.classCount), { tone: 'is-good' }),
    statCard(t('primitive.byte.stat.historyLen'), '8', { sub: t('primitive.byte.stat.historySub') }),
  ].join('');

  const distribution = BYTE_NET_CLASSES.map((entry) => {
    const active = entry.net === net.net;
    const height = Math.round((entry.count / 70) * 100);
    return `<div class="byte-dist-col ${active ? 'is-active' : ''}" title="${esc(`${fmtSigned(entry.net)}: ${entry.count}`)}">
      <span class="byte-dist-count mono">${entry.count}</span>
      <div class="byte-dist-track"><i style="height:${height}%"></i></div>
      <span class="byte-dist-net mono">${fmtSigned(entry.net)}</span>
    </div>`;
  }).join('');

  const exampleRows = BYTE_EXAMPLES.map((bits) => {
    const value = parseInt(bits, 2);
    const example = bytePath(value);
    const active = value === net.value;
    return `<tr class="${active ? 'is-current' : ''}">
      <td class="mono">${bits}</td>
      <td class="mono">${fmtSigned(example.net)}</td>
      <td class="mono">[${example.path.map((entry) => fmtSigned(entry)).join(', ')}]</td>
    </tr>`;
  }).join('');

  const stage = `
    <div class="panel-head">
      <span class="panel-title">${staticText('primitive.byte.traceTitle')}</span>
      <span class="mono small">0 → ${fmtSigned(net.net)}</span>
    </div>
    ${bytePathSVG(net)}
    <div class="panel-head byte-dist-head">
      <span class="panel-title">${staticText('primitive.byte.distTitle')}</span>
      <span class="mono small">256 → ${census.classCount}</span>
    </div>
    <div class="byte-dist" role="img" aria-label="${esc(t('primitive.byte.distAria'))}">${distribution}</div>
    <p class="tiny-note">${staticText('primitive.byte.note')}</p>`;

  const side = `
    <div class="panel-head">
      <span class="panel-title">${staticText('primitive.byte.examplesTitle')}</span>
      <span class="mono small">${esc(`${net.bits} → ${fmtSigned(net.net)}`)}</span>
    </div>
    <div class="table-wrap">
      <table class="trace-table byte-table">
        <thead><tr>
          <th>${staticText('primitive.byte.col.bits')}</th>
          <th>${staticText('primitive.byte.col.net')}</th>
          <th>${staticText('primitive.byte.col.path')}</th>
        </tr></thead>
        <tbody>${exampleRows}</tbody>
      </table>
    </div>
    <p class="field-hint">${staticText('primitive.byte.examplesNote')}</p>
    <div class="callout">
      <span class="mono tiny">${staticText('primitive.byte.currentLabel')}</span>
      <code>${esc(net.bits)} → [${net.deltas.map((entry) => fmtSigned(entry)).join(', ')}] → ${fmtSigned(net.net)}</code>
    </div>
    <p class="tiny-note">${staticText('primitive.byte.sideNote')}</p>`;

  return { controls, stats, stage, side, pass: selfCheck.checks.byte };
}

/* ------------------------------------------------------------------ */
/* Factory                                                             */
/* ------------------------------------------------------------------ */

let selfCheck = { checks: {}, allPass: false };
let lab = createDefaultState();
let onToastRef = null;

function createDefaultState() {
  const c = PRIMITIVE_COORDINATE_DEFAULTS;
  const v = PRIMITIVE_VECTOR_DEFAULTS;
  const rt = PRIMITIVE_RUNTIME_DEFAULTS;
  const reg = PRIMITIVE_REGISTER_DEFAULTS;
  return {
    role: 'coordinate',
    coordinate: {
      origin: c.origin.slice(),
      deltas: c.deltas.map((pair) => pair.slice()),
      rebased: c.rebasedOrigin.slice(),
      corrupted: false,
    },
    vector: { bias: v.bias.slice(), biasCount: v.biasCount, noisePairs: v.noisePairs },
    logic: { a: false, b: false },
    memory: { sequence: PRIMITIVE_MEMORY_PRESETS.find((preset) => preset.id === 'balanced_long')?.sequence.slice() ?? [] },
    runtime: { start: rt.start, min: rt.min, max: rt.max, program: rt.program.slice() },
    registers: { a: reg.a, b: reg.b },
    byte: { value: 21 },
  };
}

function resetRole(role) {
  const fresh = createDefaultState();
  if (role === 'coordinate' || role === 'vector' || role === 'logic' || role === 'memory') {
    lab[role] = fresh[role];
  } else if (role === 'runtime') {
    lab.runtime = { ...fresh.runtime, program: fresh.runtime.program.slice() };
  } else if (role === 'registers') {
    lab.registers = fresh.registers;
  } else if (role === 'byte') {
    lab.byte = fresh.byte;
  }
}

export function createPrimitiveLab({ root, onToast }) {
  if (!root) return { refresh() {} };
  selfCheck = runPrimitiveSelfCheck();
  onToastRef = onToast;
  lab = createDefaultState();

  const RENDERERS = {
    coordinate: renderCoordinate,
    vector: renderVector,
    logic: renderLogic,
    memory: renderMemory,
    runtime: renderRuntime,
    registers: renderRegisters,
    byte: renderByte,
  };

  function render() {
    const role = ROLES.includes(lab.role) ? lab.role : 'coordinate';
    const block = RENDERERS[role]();
    const tabs = ROLES.map(
      (entry, index) => `<button type="button" role="tab" data-primitive-role="${entry}" class="${entry === role ? 'is-active' : ''}" aria-selected="${entry === role}">
        <span class="mono role-tab-index">${String(index + 1).padStart(2, '0')}</span>${esc(t(`primitive.role.${entry}`))}
      </button>`,
    ).join('');

    root.innerHTML = `<div class="primitive-top panel">
        <div class="panel-head">
          <span class="panel-title">${staticText('primitive.rolesTitle')}</span>
          <span class="status-pill known">${staticText('primitive.rolesBadge')}</span>
        </div>
        <div class="filter-chips role-tabs" role="tablist" aria-label="${esc(t('primitive.roleAria'))}">${tabs}</div>
        <p class="order-mode-note">${staticText(`primitive.roleHint.${role}`)}</p>
      </div>
      <div class="primitive-layout">
        <aside class="panel primitive-controls" aria-label="${esc(t('primitive.controlsAria'))}">
          <div class="panel-head">
            <span class="panel-title">${staticText(`primitive.controls.${role}`)}</span>
            <span class="status-pill ${block.pass ? 'known' : 'unclassified'}">${block.pass ? staticText('primitive.passBadge') : staticText('primitive.failBadge')}</span>
          </div>
          ${block.controls}
        </aside>
        <div class="primitive-main">
          <div class="native-stats primitive-stats" aria-label="${esc(t('primitive.statsAria'))}">${block.stats}</div>
          <div class="primitive-visual-grid">
            <div class="panel primitive-stage">${block.stage}</div>
            <div class="panel primitive-detail">${block.side}</div>
          </div>
        </div>
      </div>
      ${auditHTML()}`;
  }

  /* --------------------------- events --------------------------- */

  function applyRuntimeInputs() {
    const startEl = root.querySelector('[data-pinput="runtime-start"]');
    const minEl = root.querySelector('[data-pinput="runtime-min"]');
    const maxEl = root.querySelector('[data-pinput="runtime-max"]');
    const programEl = root.querySelector('[data-pinput="runtime-program"]');
    if (!startEl || !minEl || !maxEl || !programEl) return false;
    const parsed = parseProgram(programEl.value);
    if (!parsed.ok) {
      if (onToastRef) onToastRef(t('primitive.runtime.parseError'));
      return false;
    }
    const start = clampInt(intOr(startEl.value, lab.runtime.start), -1000, 1000);
    const a = clampInt(intOr(minEl.value, lab.runtime.min), -1000, 1000);
    const b = clampInt(intOr(maxEl.value, lab.runtime.max), -1000, 1000);
    lab.runtime = {
      start,
      min: Math.min(a, b),
      max: Math.max(a, b),
      program: parsed.values.map((value) => clampInt(value, -1000, 1000)),
    };
    return true;
  }

  root.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;

    const roleButton = button.closest('[data-primitive-role]');
    if (roleButton) {
      const role = roleButton.dataset.primitiveRole;
      if (ROLES.includes(role) && role !== lab.role) {
        lab.role = role;
        render();
      }
      return;
    }

    if (button.matches('[data-primitive-reset]')) {
      resetRole(lab.role);
      render();
      return;
    }

    const vectorPreset = button.closest('[data-vector-preset]');
    if (vectorPreset) {
      if (vectorPreset.dataset.vectorPreset === 'reference') {
        lab.vector = { bias: PRIMITIVE_VECTOR_DEFAULTS.bias.slice(), biasCount: PRIMITIVE_VECTOR_DEFAULTS.biasCount, noisePairs: PRIMITIVE_VECTOR_DEFAULTS.noisePairs };
      } else {
        lab.vector = { ...lab.vector, biasCount: 0 };
      }
      render();
      return;
    }

    const logicButton = button.closest('[data-logic-toggle]');
    if (logicButton) {
      const key = logicButton.dataset.logicToggle === 'b' ? 'b' : 'a';
      lab.logic[key] = logicButton.dataset.logicValue === '1';
      render();
      return;
    }

    const memoryPreset = button.closest('[data-memory-preset]');
    if (memoryPreset) {
      const preset = PRIMITIVE_MEMORY_PRESETS.find((entry) => entry.id === memoryPreset.dataset.memoryPreset);
      if (preset) {
        lab.memory.sequence = preset.sequence.slice();
        render();
      }
      return;
    }
    const memoryAppend = button.closest('[data-memory-append]');
    if (memoryAppend) {
      const value = memoryAppend.dataset.memoryAppend === '1' ? 1 : -1;
      if (lab.memory.sequence.length < 64) lab.memory.sequence = [...lab.memory.sequence, value];
      render();
      return;
    }
    if (button.matches('[data-memory-undo]')) {
      lab.memory.sequence = lab.memory.sequence.slice(0, -1);
      render();
      return;
    }
    if (button.matches('[data-memory-clear]')) {
      lab.memory.sequence = [];
      render();
      return;
    }

    if (button.matches('[data-runtime-apply]')) {
      if (applyRuntimeInputs()) render();
      return;
    }
    if (button.matches('[data-runtime-preset]')) {
      lab.runtime = {
        start: PRIMITIVE_RUNTIME_DEFAULTS.start,
        min: PRIMITIVE_RUNTIME_DEFAULTS.min,
        max: PRIMITIVE_RUNTIME_DEFAULTS.max,
        program: PRIMITIVE_RUNTIME_DEFAULTS.program.slice(),
      };
      render();
      return;
    }

    const bitButton = button.closest('[data-byte-bit]');
    if (bitButton) {
      const index = clampInt(intOr(bitButton.dataset.byteBit, 0), 0, 7);
      lab.byte.value = clampInt(lab.byte.value ^ (1 << (7 - index)), 0, 255);
      render();
      return;
    }
    if (button.matches('[data-byte-random]')) {
      lab.byte.value = Math.floor(Math.random() * 256);
      render();
    }
  });

  root.addEventListener('change', (event) => {
    const element = event.target;
    if (element.matches('[data-pcheck="coord-corrupt"]')) {
      lab.coordinate.corrupted = Boolean(element.checked);
      render();
      return;
    }
    const kind = element.dataset?.pinput;
    if (!kind) return;
    const axis = element.dataset.axis === 'y' ? 1 : 0;

    if (kind === 'coord-origin' || kind === 'coord-rebased') {
      const key = kind === 'coord-origin' ? 'origin' : 'rebased';
      lab.coordinate[key][axis] = clampInt(intOr(element.value, lab.coordinate[key][axis]), -1000, 1000);
      render();
    } else if (kind === 'coord-delta') {
      const index = clampInt(intOr(element.dataset.index, 0), 0, lab.coordinate.deltas.length - 1);
      lab.coordinate.deltas[index][axis] = clampInt(intOr(element.value, lab.coordinate.deltas[index][axis]), -1000, 1000);
      render();
    } else if (kind === 'vec-bias') {
      lab.vector.bias[axis] = clampInt(intOr(element.value, lab.vector.bias[axis]), -1000, 1000);
      render();
    } else if (kind === 'vec-bias-count') {
      lab.vector.biasCount = clampInt(intOr(element.value, lab.vector.biasCount), 0, 2000);
      render();
    } else if (kind === 'vec-noise-pairs') {
      lab.vector.noisePairs = clampInt(intOr(element.value, lab.vector.noisePairs), 0, 2000);
      render();
    } else if (kind === 'runtime-start' || kind === 'runtime-min' || kind === 'runtime-max' || kind === 'runtime-program') {
      if (applyRuntimeInputs()) render();
      else render();
    } else if (kind === 'reg-a') {
      lab.registers.a = clampInt(intOr(element.value, lab.registers.a), 0, 200);
      render();
    } else if (kind === 'reg-b') {
      lab.registers.b = clampInt(intOr(element.value, lab.registers.b), -10000, 10000);
      render();
    } else if (kind === 'byte-value') {
      lab.byte.value = clampInt(intOr(element.value, lab.byte.value), 0, 255);
      render();
    }
  });

  render();
  return {
    refresh() {
      render();
    },
  };
}

export { ROLES };
