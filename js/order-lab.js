/**
 * Crossings & Order — interactive UI for two reference experiments:
 *
 *   v0.8  four chains, six fixed crossings, only the order of crossings along
 *         each chain changes (6^4 = 1,296 orderings per polarity family);
 *   v0.5  two chains sharing one internal point X (19,306 reference cases).
 *
 * The mathematics and all reference numbers live in js/math/order-engine.js.
 * This module only renders controls, the merged-graph schematic, output traces
 * and the superposition check. Every label is produced through i18n so the
 * whole laboratory switches between English and Czech.
 */

import { i18n } from './i18n.js';
import {
  INTERSECTION_CENSUS,
  INTERSECTION_PRESETS,
  INTERSECTION_STEPS,
  ORDER_FAMILIES,
  ORDER_STEPS,
  analyzeIntersectionCase,
  analyzeOrderCase,
  analyzeOrderFamily,
  allOrderings,
  orderKey,
  outputDistance,
} from './math/order-engine.js';

const CHAIN_COLOURS = ['#5fe1ff', '#37f2c9', '#c46bff', '#ff9b45'];
const CROSS_COLOURS = {
  '01': '#5fe1ff',
  '02': '#37f2c9',
  '03': '#ffd166',
  '12': '#c46bff',
  '13': '#ff9b45',
  '23': '#7aa2ff',
};

const t = (key, vars) => i18n.t(key, vars);

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function fmtInt(value) {
  const number = Number(value) || 0;
  return Math.round(number).toLocaleString(i18n.lang === 'cs' ? 'cs-CZ' : 'en-US');
}

function fmtSigned(value) {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  const abs = Math.abs(value);
  const body = Number.isInteger(abs) ? fmtInt(abs) : String(Number(abs.toFixed(4)));
  return value > 0 ? `+${body}` : `−${body}`;
}

function fmtGrowth(value) {
  if (!Number.isFinite(value)) return '—';
  const rounded = Number.isInteger(value) ? String(value) : value.toFixed(2);
  return `${rounded.replace('.', i18n.lang === 'cs' ? ',' : '.')}×`;
}

function signText(sign) {
  return sign > 0 ? '+1' : '−1';
}

function cloneOrders(orders) {
  return orders.map((order) => order.slice());
}

function defaultOrders() {
  return cloneOrders(allOrderings()[0]);
}

function familyByKey(key) {
  return ORDER_FAMILIES.find((entry) => entry.key === key) ?? ORDER_FAMILIES[0];
}

function crossingLabel(chain, peer) {
  return `X${Math.min(chain, peer)}${Math.max(chain, peer)}`;
}

function crossingColour(chain, peer) {
  return CROSS_COLOURS[`${Math.min(chain, peer)}${Math.max(chain, peer)}`] ?? '#8aa3bc';
}

function ordersEqual(a, b) {
  return orderKey(a) === orderKey(b);
}

/** Which chain/positions differ between two orderings that are one swap apart. */
function swapDifference(a, b) {
  for (let chain = 0; chain < a.length; chain++) {
    const positions = [];
    for (let i = 0; i < a[chain].length; i++) if (a[chain][i] !== b[chain][i]) positions.push(i + 1);
    if (positions.length) return { chain, p1: positions[0], p2: positions[positions.length - 1] };
  }
  return null;
}

function chipRow(values, limit = 12) {
  return values
    .slice(0, limit)
    .map((value) => {
      const tone = value > 0 ? 'tone-pos' : value < 0 ? 'tone-neg' : 'tone-zero';
      return `<span class="seq-chip ${tone}" title="${esc(fmtSigned(value))}">${esc(fmtSigned(value))}</span>`;
    })
    .join('');
}

/* ------------------------------------------------------------------ */
/* Shared SVG helpers                                                  */
/* ------------------------------------------------------------------ */

/** Rows of signed bars sharing one scale, so relative amplitude stays honest. */
function traceBarsSVG(rows, steps, { labelWidth = 66, chartWidth = 436, barHalf = 15, rowHeight = 48 } = {}) {
  const maxAbs = Math.max(1, ...rows.flatMap((row) => row.values.map((value) => Math.abs(value))));
  const width = labelWidth + chartWidth + 10;
  const height = rows.length * rowHeight + 8;
  const stepWidth = chartWidth / steps;
  const barWidth = Math.max(1.8, Math.min(8, stepWidth - 2.2));
  const parts = [];
  rows.forEach((row, index) => {
    const cy = 6 + index * rowHeight + rowHeight / 2 - 4;
    parts.push(
      `<line x1="${labelWidth}" y1="${cy}" x2="${labelWidth + chartWidth}" y2="${cy}" stroke="rgba(120,190,255,.16)" stroke-width="1" />`,
    );
    for (let step = 0; step < steps; step++) {
      const value = row.values[step] ?? 0;
      if (value === 0) continue;
      const h = Math.max(1, (Math.abs(value) / maxAbs) * barHalf);
      const x = labelWidth + step * stepWidth + (stepWidth - barWidth) / 2;
      const y = value > 0 ? cy - h : cy;
      const fill = value > 0 ? '#5fe1ff' : '#ff9b45';
      parts.push(
        `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barWidth.toFixed(1)}" height="${h.toFixed(1)}" rx="1.4" fill="${fill}" fill-opacity=".88"><title>t=${step + 1}: ${esc(fmtSigned(value))}</title></rect>`,
      );
    }
    const peak = row.values.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
    parts.push(
      `<text x="0" y="${cy - 1}" class="trace-svg-label">${esc(row.label)}</text>`,
      `<text x="0" y="${cy + 11}" class="trace-svg-sub">max ${esc(fmtInt(peak))}</text>`,
    );
    if (row.sub) {
      parts.push(`<text x="${width - 2}" y="${cy - barHalf - 3}" text-anchor="end" class="trace-svg-sub">${esc(row.sub)}</text>`);
    }
  });
  return `<svg viewBox="0 0 ${width} ${height}" class="trace-svg" role="img" aria-label="${esc(t('order.traceAria', { steps }))}">${parts.join('')}</svg>`;
}

function statCard(label, value, { tone = '', sub = '' } = {}) {
  return `<div class="native-stat order-stat ${tone}">
    <span class="native-stat-label mono">${esc(label)}</span>
    <strong class="order-stat-value mono">${esc(value)}</strong>
    ${sub ? `<span class="order-stat-sub mono">${esc(sub)}</span>` : ''}
  </div>`;
}

/* ------------------------------------------------------------------ */
/* v0.8 — four chains, six crossings                                   */
/* ------------------------------------------------------------------ */

function orderGraphSVG(caseData) {
  const width = 720;
  const height = 282;
  const x0 = 94;
  const x4 = 652;
  const ys = [46, 110, 174, 238];
  const x = (pos) => x0 + (pos * (x4 - x0)) / 4;
  const parts = [];

  // Chain edges and their polarities.
  caseData.signs.forEach((signs, chain) => {
    const y = ys[chain];
    signs.forEach((sign, index) => {
      const xa = x(index);
      const xb = x(index + 1);
      const colour = sign > 0 ? '#5fe1ff' : '#ff9b45';
      parts.push(
        `<line x1="${xa}" y1="${y}" x2="${xb}" y2="${y}" stroke="${colour}" stroke-width="2.2" stroke-opacity=".82" />`,
      );
      parts.push(
        `<text x="${(xa + xb) / 2}" y="${y - 8}" text-anchor="middle" class="graph-svg-sign" fill="${colour}">${sign > 0 ? '+' : '−'}</text>`,
      );
    });
  });

  // Six fixed crossings: each merges one position of chain a with one of chain b.
  caseData.intersections.forEach(([a, pa, b, pb]) => {
    const xa = x(pa);
    const xb = x(pb);
    const ya = ys[a];
    const yb = ys[b];
    const mx = (xa + xb) / 2;
    const my = (ya + yb) / 2;
    const colour = CROSS_COLOURS[`${a}${b}`] ?? '#8aa3bc';
    const label = `X${a}${b}`;
    parts.push(
      `<line x1="${xa}" y1="${ya}" x2="${mx}" y2="${my}" stroke="${colour}" stroke-width="1.5" stroke-opacity=".85" />`,
      `<line x1="${xb}" y1="${yb}" x2="${mx}" y2="${my}" stroke="${colour}" stroke-width="1.5" stroke-opacity=".85" />`,
      `<circle cx="${xa}" cy="${ya}" r="4.2" fill="#071523" stroke="${colour}" stroke-width="1.6" />`,
      `<circle cx="${xb}" cy="${yb}" r="4.2" fill="#071523" stroke="${colour}" stroke-width="1.6" />`,
      `<polygon points="${mx},${my - 7.5} ${mx + 7.5},${my} ${mx},${my + 7.5} ${mx - 7.5},${my}" fill="#071523" stroke="${colour}" stroke-width="1.8" />`,
      `<text x="${mx + 11}" y="${my - 6}" class="graph-svg-crossing" fill="${colour}">${label}</text>`,
    );
  });

  // Chain endpoints and labels.
  caseData.signs.forEach((signs, chain) => {
    const y = ys[chain];
    const colour = CHAIN_COLOURS[chain];
    parts.push(
      `<circle cx="${x(0)}" cy="${y}" r="6.5" fill="#071523" stroke="#3f8cff" stroke-width="1.8" />`,
      `<circle cx="${x(signs.length)}" cy="${y}" r="6.5" fill="#071523" stroke="#37f2c9" stroke-width="1.8" />`,
      `<text x="${x(0)}" y="${y - 15}" text-anchor="middle" class="graph-svg-end">IN</text>`,
      `<text x="${x(signs.length)}" y="${y - 15}" text-anchor="end" class="graph-svg-end">OUT</text>`,
      `<text x="22" y="${y + 4}" text-anchor="middle" class="graph-svg-chain" fill="${colour}">C${chain}</text>`,
    );
  });

  return `<svg viewBox="0 0 ${width} ${height}" class="order-graph-svg" role="img" aria-label="${esc(t('order.v08.graphAria'))}">${parts.join('')}</svg>`;
}

function orderGraphMeta(caseData) {
  const cycle = caseData.cycle ? t('order.graphCyclic') : t('order.graphAcyclic');
  return t('order.v08.graphMeta', {
    nodes: caseData.nodeCount,
    edges: caseData.edgeCount,
    cycle,
  });
}

/* ------------------------------------------------------------------ */
/* v0.5 — two chains, one crossing                                     */
/* ------------------------------------------------------------------ */

function intersectionGraphSVG(result) {
  const width = 720;
  const height = 246;
  const yA = 72;
  const yB = 174;
  const xL = 92;
  const xR = 646;
  const xA = (index) => xL + (index * (xR - xL)) / result.lenA;
  const xB = (index) => xL + (index * (xR - xL)) / result.lenB;
  const parts = [];

  const drawChain = (len, signs, xf, y, tag) => {
    for (let i = 0; i < len; i++) {
      const xa = xf(i);
      const xb = xf(i + 1);
      const colour = signs[i] > 0 ? '#5fe1ff' : '#ff9b45';
      parts.push(`<line x1="${xa}" y1="${y}" x2="${xb}" y2="${y}" stroke="${colour}" stroke-width="2.4" stroke-opacity=".86" />`);
      parts.push(
        `<text x="${(xa + xb) / 2}" y="${y - 9}" text-anchor="middle" class="graph-svg-sign" fill="${colour}">${signs[i] > 0 ? '+' : '−'}</text>`,
      );
    }
    const pos = tag === 'A' ? result.posA : result.posB;
    for (let i = 0; i <= len; i++) {
      const x = xf(i);
      const isX = i === pos;
      const label = isX ? 'X' : `${tag}${i}`;
      if (isX) {
        parts.push(
          `<polygon points="${x},${y - 8} ${x + 8},${y} ${x},${y + 8} ${x - 8},${y}" fill="#071523" stroke="#37f2c9" stroke-width="2" />`,
        );
      } else {
        parts.push(`<circle cx="${x}" cy="${y}" r="5.5" fill="#071523" stroke="${i === 0 ? '#3f8cff' : i === len ? '#37f2c9' : 'rgba(180,220,245,.6)'}" stroke-width="1.7" />`);
      }
      if (i === 0) {
        parts.push(`<text x="${x}" y="${tag === 'A' ? y - 20 : y + 26}" text-anchor="start" class="graph-svg-end">${tag}_IN</text>`);
      } else if (i === len) {
        parts.push(`<text x="${x}" y="${tag === 'A' ? y - 20 : y + 26}" text-anchor="end" class="graph-svg-end">${tag}_OUT</text>`);
      } else {
        parts.push(
          `<text x="${x}" y="${tag === 'A' ? y + 21 : y - 14}" text-anchor="middle" class="graph-svg-node" fill="${isX ? '#37f2c9' : '#8aa3bc'}">${label}</text>`,
        );
      }
    }
  };

  drawChain(result.lenA, result.signsA, xA, yA, 'A');
  drawChain(result.lenB, result.signsB, xB, yB, 'B');

  const xa = xA(result.posA);
  const xb = xB(result.posB);
  parts.push(
    `<line x1="${xa}" y1="${yA}" x2="${xb}" y2="${yB}" stroke="#37f2c9" stroke-width="1.7" stroke-dasharray="5 4" stroke-opacity=".85" />`,
    `<text x="${(xa + xb) / 2 + 11}" y="${(yA + yB) / 2 + 4}" class="graph-svg-crossing" fill="#37f2c9">X</text>`,
    `<text x="22" y="${yA + 4}" text-anchor="middle" class="graph-svg-chain" fill="#5fe1ff">A</text>`,
    `<text x="22" y="${yB + 4}" text-anchor="middle" class="graph-svg-chain" fill="#37f2c9">B</text>`,
  );

  return `<svg viewBox="0 0 ${width} ${height}" class="order-graph-svg" role="img" aria-label="${esc(t('order.v05.graphAria'))}">${parts.join('')}</svg>`;
}

/* ------------------------------------------------------------------ */
/* Factory                                                             */
/* ------------------------------------------------------------------ */

export function createOrderLab({ root }) {
  if (!root) return { refresh() {} };

  const lab = {
    mode: 'v08',
    v08: {
      familyKey: 'F1',
      orders: defaultOrders(),
      selected: null,
      lastEdit: null,
    },
    v05: {
      presetId: 'sync',
      lenA: 3,
      lenB: 3,
      signsA: [-1, -1, -1],
      signsB: [-1, -1, -1],
      posA: 1,
      posB: 1,
    },
  };

  const familyCache = new Map();
  function familyResult(key) {
    if (!familyCache.has(key)) familyCache.set(key, analyzeOrderFamily(key, ORDER_STEPS));
    return familyCache.get(key);
  }

  function currentV08() {
    const family = familyByKey(lab.v08.familyKey);
    return analyzeOrderCase(family.key, family.signs, lab.v08.orders, ORDER_STEPS);
  }

  function preselectedNote() {
    const family = familyByKey(lab.v08.familyKey);
    const name = t(`order.v08.family.${family.key}`);
    const edit = lab.v08.lastEdit;
    if (!edit) return esc(t('order.v08.noEdit'));
    if (edit.type === 'loadA' || edit.type === 'loadB') {
      return esc(t(edit.type === 'loadA' ? 'order.v08.loadedA' : 'order.v08.loadedB', { family: name }));
    }
    if (edit.type === 'reset') return esc(t('order.v08.resetNote'));
    return esc(
      t('order.v08.swapNote', {
        a: edit.aLabel,
        b: edit.bLabel,
        chain: edit.chain,
        distance: fmtInt(edit.distance),
        from: fmtSigned(edit.prevMax),
        to: fmtSigned(edit.nextMax),
        fromG: fmtGrowth(edit.prevGrowth),
        toG: fmtGrowth(edit.nextGrowth),
      }),
    );
  }

  function applyV08Orders(next, edit) {
    const family = familyByKey(lab.v08.familyKey);
    const previous = currentV08();
    lab.v08.orders = next;
    lab.v08.selected = null;
    if (edit && edit.type === 'swap') {
      const after = analyzeOrderCase(family.key, family.signs, next, ORDER_STEPS);
      lab.v08.lastEdit = {
        ...edit,
        distance: outputDistance(previous, after),
        prevMax: previous.maxAbs,
        nextMax: after.maxAbs,
        prevGrowth: previous.growthRatio,
        nextGrowth: after.growthRatio,
      };
    } else {
      lab.v08.lastEdit = edit ?? null;
    }
    render();
  }

  function swapChainPositions(chain, posA, posB) {
    const next = cloneOrders(lab.v08.orders);
    const peerA = next[chain][posA];
    const peerB = next[chain][posB];
    [next[chain][posA], next[chain][posB]] = [next[chain][posB], next[chain][posA]];
    applyV08Orders(next, {
      type: 'swap',
      chain,
      aLabel: crossingLabel(chain, peerA),
      bLabel: crossingLabel(chain, peerB),
    });
  }

  function renderV08ChainsEditor() {
    const orders = lab.v08.orders;
    const selected = lab.v08.selected;
    return orders
      .map((order, chain) => {
        const tokens = order
          .map((peer, index) => {
            const label = crossingLabel(chain, peer);
            const colour = crossingColour(chain, peer);
            const isSelected = selected && selected.chain === chain && selected.peer === peer;
            const leftDisabled = index === 0 ? ' disabled' : '';
            const rightDisabled = index === order.length - 1 ? ' disabled' : '';
            return `<div class="order-token ${isSelected ? 'is-selected' : ''}" style="--cross:${colour}">
              <button type="button" class="order-token-arrow" data-order-move="left" data-chain="${chain}" data-pos="${index}"${leftDisabled} aria-label="${esc(t('order.v08.moveLeft', { label, chain }))}">◀</button>
              <button type="button" class="order-token-main" data-order-token="${peer}" data-chain="${chain}" aria-pressed="${isSelected}" title="${esc(t('order.v08.tokenTitle', { label, chain }))}">${label}</button>
              <button type="button" class="order-token-arrow" data-order-move="right" data-chain="${chain}" data-pos="${index}"${rightDisabled} aria-label="${esc(t('order.v08.moveRight', { label, chain }))}">▶</button>
            </div>`;
          })
          .join('');
        return `<div class="order-chain-row">
          <div class="order-chain-head">
            <span class="mono order-chain-name" style="color:${CHAIN_COLOURS[chain]}">C${chain}</span>
            <span class="order-chain-ends mono">IN → OUT</span>
          </div>
          <div class="order-chain-track">
            <span class="order-endpoint" aria-hidden="true"></span>
            ${tokens}
            <span class="order-endpoint is-out" aria-hidden="true"></span>
          </div>
        </div>`;
      })
      .join('');
  }

  function renderV08FamilyPolarities(family) {
    return family.signs
      .map(
        (signs, chain) =>
          `<div class="order-pol-row"><span class="mono" style="color:${CHAIN_COLOURS[chain]}">C${chain}</span><span class="order-pol-signs mono">${signs
            .map((sign) => `<i class="order-pol-sign ${sign > 0 ? 'pos' : 'neg'}">${sign > 0 ? '+' : '−'}</i>`)
            .join('')}</span></div>`,
      )
      .join('');
  }

  function renderV08Summary(family, result) {
    const stats = result.stats;
    const reference = family.reference;
    // "cases" is the family's ordering count (6^4); the reference summary lists
    // only the remaining fields, so compare those against SOUHRN_v08.json.
    const keys = ['behaviourClasses', 'cyclic', 'recirculating', 'fullCross', 'growing', 'strong', 'maxAbs', 'maxGrowth', 'maxResidual'];
    const matches = keys.every((key) => Math.abs((stats[key] ?? 0) - (reference[key] ?? 0)) <= 1e-6);
    const ref = {
      cyclic: `${fmtInt(reference.cyclic)} / ${fmtInt(reference.acyclic)}`,
    };
    const facts = [
      [t('order.v08.fact.cases'), fmtInt(stats.cases)],
      [t('order.v08.fact.classes'), fmtInt(stats.behaviourClasses)],
      [t('order.v08.fact.cyclic'), ref.cyclic],
      [t('order.v08.fact.recirc'), fmtInt(stats.recirculating)],
      [t('order.v08.fact.fullCross'), fmtInt(stats.fullCross)],
      [t('order.v08.fact.growing'), fmtInt(stats.growing)],
      [t('order.v08.fact.strong'), fmtInt(stats.strong)],
      [t('order.v08.fact.maxAbs'), fmtSigned(stats.maxAbs)],
      [t('order.v08.fact.maxGrowth'), fmtGrowth(stats.maxGrowth)],
      [t('order.v08.fact.maxResidual'), String(stats.maxResidual)],
    ];
    return `<div class="panel-head">
        <span class="panel-title">${esc(t('order.v08.summaryTitle', { family: t(`order.v08.family.${family.key}`) }))}</span>
        <span class="status-pill ${matches ? 'known' : 'unclassified'}">${esc(t(matches ? 'order.v08.summaryMatch' : 'order.v08.summaryMismatch'))}</span>
      </div>
      <div class="order-fact-grid">
        ${facts
          .map(
            ([label, value]) =>
              `<div class="order-fact"><span class="mono">${esc(label)}</span><strong class="mono">${esc(value)}</strong></div>`,
          )
          .join('')}
      </div>
      <p class="tiny-note">${esc(t('order.v08.summaryNote'))}</p>`;
  }

  function orderString(orders) {
    return orders.map((order, chain) => `C${chain}: ${order.join('→')}`).join('  ·  ');
  }

  function renderV08Showcase(family, result, current) {
    const best = result.bestSwap;
    if (!best) {
      return `<div class="panel-head"><span class="panel-title">${esc(t('order.v08.showcaseTitle'))}</span></div>`;
    }
    const diff = swapDifference(best.a.orders, best.b.orders);
    const isA = ordersEqual(current.orders, best.a.orders);
    const isB = ordersEqual(current.orders, best.b.orders);
    const side = (label, entry, active) => `<div class="order-swap-side ${active ? 'is-current' : ''}">
        <div class="order-swap-side-head">
          <span class="mono order-swap-label">${label}</span>
          ${active ? `<span class="status-pill known">${esc(t('order.v08.current'))}</span>` : ''}
        </div>
        <p class="mono order-swap-orders">${esc(orderString(entry.orders))}</p>
        <p class="order-swap-metrics mono">max |ΔL| ${esc(fmtSigned(entry.maxAbs))} · ${esc(t('order.stat.growth'))} ${esc(fmtGrowth(entry.growthRatio))}</p>
      </div>`;
    const text = t('order.v08.showcaseText', {
      chain: diff?.chain ?? 0,
      p1: diff?.p1 ?? 0,
      p2: diff?.p2 ?? 0,
      distance: fmtInt(best.distance),
      amp: fmtInt(best.amplitudeDelta),
      growth: fmtInt(best.growthDelta),
    });
    return `<div class="panel-head">
        <span class="panel-title">${esc(t('order.v08.showcaseTitle'))}</span>
        ${best.cycleFlip ? `<span class="status-pill unclassified">${esc(t('order.v08.cycleFlip'))}</span>` : ''}
      </div>
      <p class="order-showcase-text">${esc(text)}</p>
      <div class="order-swap-sides">
        ${side('A', best.a, isA)}
        ${side('B', best.b, isB)}
      </div>
      <div class="inline-actions">
        <button type="button" class="btn btn-small ${isA ? 'btn-primary' : 'btn-ghost'}" data-order-action="bestA">${esc(t('order.v08.loadA'))}</button>
        <button type="button" class="btn btn-small ${isB ? 'btn-primary' : 'btn-ghost'}" data-order-action="bestB">${esc(t('order.v08.loadB'))}</button>
      </div>`;
  }

  function renderV08() {
    const family = familyByKey(lab.v08.familyKey);
    const result = familyResult(family.key);
    const current = analyzeOrderCase(family.key, family.signs, lab.v08.orders, ORDER_STEPS);
    const familyName = t(`order.v08.family.${family.key}`);

    const familyChips = ORDER_FAMILIES.map(
      (entry) =>
        `<button type="button" data-family="${entry.key}" class="${entry.key === family.key ? 'is-active' : ''}" aria-pressed="${entry.key === family.key}">${esc(t(`order.v08.family.${entry.key}`))}</button>`,
    ).join('');

    const stats = `
      ${statCard(t('order.stat.cycle'), current.cycle ? t('order.stat.cycleYes') : t('order.stat.cycleNo'), {
        tone: current.cycle ? 'is-accent' : '',
        sub: current.cycle ? t('order.stat.cycleSubOn') : t('order.stat.cycleSubOff'),
      })}
      ${statCard(t('order.stat.maxAbs'), fmtSigned(current.maxAbs), { sub: t('order.stat.steps', { steps: ORDER_STEPS }) })}
      ${statCard(t('order.stat.growth'), fmtGrowth(current.growthRatio), { sub: t('order.stat.growthSub') })}
      ${statCard(t('order.stat.sync'), `${current.synchronizedPairs} / 6`, { sub: t('order.stat.syncSub') })}
      ${statCard(t('order.stat.cross'), `${current.crossChannels} / 12`, { sub: t('order.stat.crossSub') })}
      ${statCard(t('order.stat.echoes'), String(current.echoes), { sub: t('order.stat.echoesSub') })}
      ${statCard(t('order.stat.residual'), current.residualMax === 0 ? '0' : fmtSigned(current.residualMax), {
        tone: current.residualMax === 0 ? 'is-good' : 'is-bad',
        sub: current.residualMax === 0 ? t('order.stat.residualOk') : t('order.stat.residualBad'),
      })}`;

    const traceRows = current.combined.map((values, chain) => ({
      label: `C${chain}`,
      values,
    }));
    const peak = Math.max(0, ...current.combined.flat().map((value) => Math.abs(value)));
    const traceMeta = t('order.v08.traceMeta', { peak: fmtSigned(peak), steps: ORDER_STEPS });
    const valueRows = current.combined
      .map(
        (values, chain) => `<div class="order-value-row">
          <span class="mono order-value-label" style="color:${CHAIN_COLOURS[chain]}">C${chain}</span>
          <div class="sequence">${chipRow(values, 12)}</div>
        </div>`,
      )
      .join('');

    const labels = current.labels.map((label) => `<span class="tag">${esc(t(`order.v08.label.${label}`))}</span>`).join('');

    return `<div class="order-topbar panel">
        <div class="segmented order-mode-switch" role="group" aria-label="${esc(t('order.mode.aria'))}">
          <button type="button" class="is-active" data-order-mode="v08" aria-pressed="true">${esc(t('order.mode.v08'))}</button>
          <button type="button" data-order-mode="v05" aria-pressed="false">${esc(t('order.mode.v05'))}</button>
        </div>
        <p class="order-mode-note">${esc(t('order.mode.noteV08'))}</p>
      </div>
      <div class="order-layout">
        <aside class="panel order-controls" aria-label="${esc(t('order.v08.controlsAria'))}">
          <div class="panel-head">
            <span class="panel-title">${esc(t('order.v08.familyTitle'))}</span>
            <span class="mono small">${esc(family.key)} · ${esc(familyName)}</span>
          </div>
          <div class="filter-chips order-families" role="group" aria-label="${esc(t('order.v08.familyTitle'))}">${familyChips}</div>
          <p class="field-hint">${esc(t('order.v08.familyHint'))}</p>
          <div class="order-polarities">
            <span class="mono tiny order-sub-label">${esc(t('order.v08.polarity'))}</span>
            ${renderV08FamilyPolarities(family)}
          </div>
          <div class="panel-divider"></div>
          <span class="field-label">${esc(t('order.v08.orderTitle'))}</span>
          <p class="field-hint">${esc(t('order.v08.orderHint'))}</p>
          <div class="order-chains-editor">${renderV08ChainsEditor()}</div>
          <p class="order-swap-note" id="order-swap-note" role="status">${preselectedNote()}</p>
          <div class="order-actions">
            <button type="button" class="btn btn-small btn-ghost" data-order-action="reset">${esc(t('order.v08.reset'))}</button>
            <button type="button" class="btn btn-small btn-ghost" data-order-action="bestA">${esc(t('order.v08.bestA'))}</button>
            <button type="button" class="btn btn-small btn-ghost" data-order-action="bestB">${esc(t('order.v08.bestB'))}</button>
            <button type="button" class="btn btn-small btn-ghost" data-order-action="random">${esc(t('order.v08.random'))}</button>
          </div>
          <p class="tiny-note">${esc(t('order.v08.howto'))}</p>
        </aside>
        <div class="order-main">
          <div class="native-stats order-stats" aria-label="${esc(t('order.v08.statsAria'))}">${stats}</div>
          <div class="order-visual-grid">
            <div class="panel order-graph-panel">
              <div class="panel-head">
                <span class="panel-title">${esc(t('order.v08.graphTitle'))}</span>
                <span class="mono small">${esc(orderGraphMeta(current))}</span>
              </div>
              <div class="order-graph">${orderGraphSVG(current)}</div>
              <div class="order-legend mono">
                <span><i class="order-legend-node"></i>${esc(t('order.v08.legendNode'))}</span>
                <span><i class="order-legend-cross"></i>${esc(t('order.v08.legendCrossing'))}</span>
                <span><i class="order-legend-edge pos"></i>${esc(t('order.v08.legendPos'))}</span>
                <span><i class="order-legend-edge neg"></i>${esc(t('order.v08.legendNeg'))}</span>
              </div>
              <div class="tags order-labels">${labels}</div>
            </div>
            <div class="panel order-trace-panel">
              <div class="panel-head">
                <span class="panel-title">${esc(t('order.v08.traceTitle'))}</span>
                <span class="mono small">${esc(traceMeta)}</span>
              </div>
              ${traceBarsSVG(traceRows, ORDER_STEPS)}
              <div class="order-trace-values">${valueRows}</div>
              <p class="tiny-note">${esc(t('order.v08.traceNote'))}</p>
            </div>
          </div>
          <div class="order-summary-grid">
            <div class="panel order-summary">${renderV08Summary(family, result)}</div>
            <div class="panel order-showcase">${renderV08Showcase(family, result, current)}</div>
          </div>
        </div>
      </div>`;
  }

  /* ---------------------------------------------------------------- */
  /* v0.5 render                                                       */
  /* ---------------------------------------------------------------- */

  function v05ChainControls(tag, chainIndex, len, signs, pos) {
    const lengths = [2, 3, 4, 5]
      .map(
        (value) =>
          `<button type="button" data-v05-len="${value}" data-chain="${tag}" class="${value === len ? 'is-active' : ''}" aria-pressed="${value === len}">${value}</button>`,
      )
      .join('');
    const signButtons = signs
      .map(
        (sign, index) => `<button type="button" data-v05-sign="${tag}" data-index="${index}" class="${sign > 0 ? 'is-pos' : 'is-neg'}" aria-label="${esc(t('order.v05.signAria', { index: index + 1, chain: tag, sign: signText(sign) }))}" title="${esc(t('order.v05.signAria', { index: index + 1, chain: tag, sign: signText(sign) }))}">${esc(signText(sign))}</button>`,
      )
      .join('');
    const positions = Array.from({ length: Math.max(0, len - 1) }, (_, index) => index + 1)
      .map(
        (value) =>
          `<button type="button" data-v05-pos="${value}" data-chain="${tag}" class="${value === pos ? 'is-active' : ''}" aria-pressed="${value === pos}" aria-label="${esc(t('order.v05.posAria', { pos: value, chain: tag }))}" title="${esc(t('order.v05.posAria', { pos: value, chain: tag }))}">${value}</button>`,
      )
      .join('');
    const colour = CHAIN_COLOURS[chainIndex === 0 ? 0 : 1];
    return `<div class="v05-chain">
      <div class="v05-chain-head">
        <span class="mono v05-chain-name" style="color:${colour}">${esc(tag === 'A' ? t('order.v05.chainA') : t('order.v05.chainB'))}</span>
        <span class="field-hint">${esc(t('order.v05.chainHint'))}</span>
      </div>
      <div class="v05-control-row">
        <span class="v05-row-label mono">${esc(t('order.v05.length'))}</span>
        <div class="filter-chips v05-chip-row" role="group" aria-label="${esc(t('order.v05.length'))}">${lengths}</div>
      </div>
      <div class="v05-control-row">
        <span class="v05-row-label mono">${esc(t('order.v05.signs'))}</span>
        <div class="segmented v05-signs" role="group" aria-label="${esc(t('order.v05.signs'))}">${signButtons}</div>
      </div>
      <div class="v05-control-row">
        <span class="v05-row-label mono">${esc(t('order.v05.position'))}</span>
        <div class="filter-chips v05-chip-row" role="group" aria-label="${esc(t('order.v05.position'))}">${positions}</div>
      </div>
    </div>`;
  }

  function presetSummary(preset) {
    const text = (signs) => signs.map((sign) => (sign > 0 ? '+' : '−')).join('');
    return `A: ${text(preset.signsA)} @${preset.posA} · B: ${text(preset.signsB)} @${preset.posB}`;
  }

  function renderV05() {
    const v = lab.v05;
    const result = analyzeIntersectionCase({
      lenA: v.lenA,
      lenB: v.lenB,
      signsA: v.signsA,
      signsB: v.signsB,
      posA: v.posA,
      posB: v.posB,
      steps: INTERSECTION_STEPS,
    });
    const presets = INTERSECTION_PRESETS.map(
      (preset) =>
        `<button type="button" data-v05-preset="${preset.id}" class="${preset.id === v.presetId ? 'is-active' : ''}" aria-pressed="${preset.id === v.presetId}" title="${esc(presetSummary(preset))}">${esc(t(`order.v05.preset.${preset.id}`))}</button>`,
    ).join('');

    const stats = `
      ${statCard(t('order.v05.stat.effect'), fmtInt(result.effectL1), { sub: t('order.v05.stat.effectSub') })}
      ${statCard(t('order.v05.stat.cross'), fmtInt(result.crossL1), { sub: t('order.v05.stat.crossSub') })}
      ${statCard(t('order.v05.stat.amp'), `+${result.amplification}`, { sub: t('order.v05.stat.ampSub') })}
      ${statCard(t('order.v05.stat.cancel'), String(result.cancellation), { sub: t('order.v05.stat.cancelSub') })}
      ${statCard(t('order.v05.stat.sync'), result.synchronization ? t('order.stat.cycleYes') : t('order.stat.cycleNo'), { tone: result.synchronization ? 'is-accent' : '', sub: t('order.v05.stat.syncSub') })}
      ${statCard(t('order.v05.stat.multi'), result.multiPulse ? t('order.stat.cycleYes') : t('order.stat.cycleNo'), { tone: result.multiPulse ? 'is-accent' : '', sub: t('order.v05.stat.multiSub') })}
      ${statCard(t('order.v05.stat.residual'), result.maxResidual === 0 ? '0' : fmtSigned(result.maxResidual), {
        tone: result.maxResidual === 0 ? 'is-good' : 'is-bad',
        sub: result.maxResidual === 0 ? t('order.stat.residualOk') : t('order.stat.residualBad'),
      })}`;

    const traceRows = [
      { label: t('order.v05.rowBothA'), values: result.bothA },
      { label: t('order.v05.rowBothB'), values: result.bothB },
      { label: t('order.v05.rowIsoA'), values: result.isolatedA },
      { label: t('order.v05.rowIsoB'), values: result.isolatedB },
      { label: t('order.v05.rowCrossAB'), values: result.aOnlyB },
      { label: t('order.v05.rowCrossBA'), values: result.bOnlyA },
    ];

    const valueBlock = (label, values, colour) => `<div class="order-value-row">
        <span class="mono order-value-label" style="color:${colour}">${esc(label)}</span>
        <div class="sequence">${chipRow(values, 12)}</div>
      </div>`;

    const labelTags = result.labels.map((label) => `<span class="tag">${esc(t(`order.v05.label.${label}`))}</span>`).join('');

    const census = [
      [t('order.v05.census.cases'), fmtInt(INTERSECTION_CENSUS.cases)],
      [t('order.v05.census.classes'), fmtInt(INTERSECTION_CENSUS.behaviourClasses)],
      [t('order.v05.census.changed'), fmtInt(INTERSECTION_CENSUS.changed)],
      [t('order.v05.census.crossAll'), fmtInt(INTERSECTION_CENSUS.crossTransfer)],
      [t('order.v05.census.amplified'), fmtInt(INTERSECTION_CENSUS.amplified)],
      [t('order.v05.census.cancelled'), fmtInt(INTERSECTION_CENSUS.cancelled)],
      [t('order.v05.census.synchronized'), fmtInt(INTERSECTION_CENSUS.synchronized)],
      [t('order.v05.census.maxResidual'), String(INTERSECTION_CENSUS.maxResidual)],
    ];

    return `<div class="order-topbar panel">
        <div class="segmented order-mode-switch" role="group" aria-label="${esc(t('order.mode.aria'))}">
          <button type="button" data-order-mode="v08" aria-pressed="false">${esc(t('order.mode.v08'))}</button>
          <button type="button" class="is-active" data-order-mode="v05" aria-pressed="true">${esc(t('order.mode.v05'))}</button>
        </div>
        <p class="order-mode-note">${esc(t('order.mode.noteV05'))}</p>
      </div>
      <div class="order-layout">
        <aside class="panel order-controls" aria-label="${esc(t('order.v05.controlsAria'))}">
          <div class="panel-head">
            <span class="panel-title">${esc(t('order.v05.presetsTitle'))}</span>
          </div>
          <div class="filter-chips order-families" role="group" aria-label="${esc(t('order.v05.presetsTitle'))}">${presets}</div>
          <p class="field-hint">${esc(t('order.v05.presetsHint'))}</p>
          <div class="panel-divider"></div>
          ${v05ChainControls('A', 0, v.lenA, v.signsA, v.posA)}
          <div class="panel-divider"></div>
          ${v05ChainControls('B', 1, v.lenB, v.signsB, v.posB)}
          <p class="tiny-note">${esc(t('order.v05.howto'))}</p>
        </aside>
        <div class="order-main">
          <div class="native-stats order-stats" aria-label="${esc(t('order.v05.statsAria'))}">${stats}</div>
          <div class="order-visual-grid">
            <div class="panel order-graph-panel">
              <div class="panel-head">
                <span class="panel-title">${esc(t('order.v05.graphTitle'))}</span>
                <span class="mono small">${esc(t('order.v05.graphMeta', { nodes: result.graph.n, edges: result.graph.edges.length }))}</span>
              </div>
              <div class="order-graph">${intersectionGraphSVG(result)}</div>
              <div class="tags order-labels">${labelTags}</div>
            </div>
            <div class="panel order-trace-panel">
              <div class="panel-head">
                <span class="panel-title">${esc(t('order.v05.traceTitle'))}</span>
                <span class="mono small">${esc(t('order.v05.traceMeta', { steps: INTERSECTION_STEPS }))}</span>
              </div>
              ${traceBarsSVG(traceRows, INTERSECTION_STEPS, { labelWidth: 92, chartWidth: 410, barHalf: 14 })}
              <div class="order-trace-values">
                ${valueBlock(t('order.v05.rowBothA'), result.bothA, '#5fe1ff')}
                ${valueBlock(t('order.v05.rowBothB'), result.bothB, '#37f2c9')}
              </div>
              <p class="tiny-note">${esc(t('order.v05.traceNote'))}</p>
            </div>
          </div>
          <div class="order-summary-grid">
            <div class="panel order-summary">
              <div class="panel-head">
                <span class="panel-title">${esc(t('order.v05.superpositionTitle'))}</span>
                <span class="status-pill ${result.maxResidual === 0 ? 'known' : 'unclassified'}">${esc(t(result.maxResidual === 0 ? 'order.v05.superpositionOk' : 'order.v05.superpositionBad'))}</span>
              </div>
              <p class="order-showcase-text">${esc(t('order.v05.superpositionText', { residual: result.maxResidual === 0 ? '0' : fmtSigned(result.maxResidual) }))}</p>
              <div class="order-fact-grid order-fact-grid-4">
                <div class="order-fact"><span class="mono">effect A</span><strong class="mono">${esc(fmtInt(result.effectL1))}</strong></div>
                <div class="order-fact"><span class="mono">${esc(t('order.stat.residual'))}</span><strong class="mono">${esc(result.maxResidual === 0 ? '0' : fmtSigned(result.maxResidual))}</strong></div>
              </div>
            </div>
            <div class="panel order-showcase">
              <div class="panel-head">
                <span class="panel-title">${esc(t('order.v05.censusTitle'))}</span>
                <span class="status-pill known">${esc(t('order.v05.censusBadge'))}</span>
              </div>
              <div class="order-fact-grid order-fact-grid-4">
                ${census
                  .map(
                    ([label, value]) =>
                      `<div class="order-fact"><span class="mono">${esc(label)}</span><strong class="mono">${esc(value)}</strong></div>`,
                  )
                  .join('')}
              </div>
              <p class="tiny-note">${esc(t('order.v05.censusNote'))}</p>
            </div>
          </div>
        </div>
      </div>`;
  }

  function render() {
    root.innerHTML = lab.mode === 'v08' ? renderV08() : renderV05();
  }

  /* ---------------------------------------------------------------- */
  /* Events                                                            */
  /* ---------------------------------------------------------------- */

  root.addEventListener('click', (event) => {
    const target = event.target.closest('button');
    if (!target || target.disabled) return;

    // Mode switch.
    const modeButton = target.closest('[data-order-mode]');
    if (modeButton) {
      const mode = modeButton.dataset.orderMode === 'v05' ? 'v05' : 'v08';
      if (mode !== lab.mode) {
        lab.mode = mode;
        render();
      }
      return;
    }

    // v0.8 family.
    const familyButton = target.closest('[data-family]');
    if (familyButton && target.closest('.order-families')) {
      const key = familyButton.dataset.family;
      if (key && key !== lab.v08.familyKey && ORDER_FAMILIES.some((entry) => entry.key === key)) {
        lab.v08.familyKey = key;
        lab.v08.selected = null;
        lab.v08.lastEdit = null;
        render();
      }
      return;
    }

    // v0.8 arrow swap.
    const moveButton = target.closest('[data-order-move]');
    if (moveButton) {
      const chain = Number(moveButton.dataset.chain);
      const pos = Number(moveButton.dataset.pos);
      const other = moveButton.dataset.orderMove === 'left' ? pos - 1 : pos + 1;
      const order = lab.v08.orders[chain];
      if (order && other >= 0 && other < order.length) swapChainPositions(chain, pos, other);
      return;
    }

    // v0.8 token click: first selects, second on the same chain swaps.
    const tokenButton = target.closest('[data-order-token]');
    if (tokenButton) {
      const chain = Number(tokenButton.dataset.chain);
      const peer = Number(tokenButton.dataset.orderToken);
      const selected = lab.v08.selected;
      if (!selected) {
        lab.v08.selected = { chain, peer };
        render();
      } else if (selected.chain === chain && selected.peer === peer) {
        lab.v08.selected = null;
        render();
      } else if (selected.chain !== chain) {
        lab.v08.selected = { chain, peer };
        render();
      } else {
        const posA = lab.v08.orders[chain].indexOf(selected.peer);
        const posB = lab.v08.orders[chain].indexOf(peer);
        if (posA >= 0 && posB >= 0 && posA !== posB) swapChainPositions(chain, posA, posB);
      }
      return;
    }

    // v0.8 actions.
    const actionButton = target.closest('[data-order-action]');
    if (actionButton) {
      const action = actionButton.dataset.orderAction;
      if (action === 'reset') {
        applyV08Orders(defaultOrders(), { type: 'reset' });
      } else if (action === 'bestA' || action === 'bestB') {
        const result = familyResult(lab.v08.familyKey);
        if (!result.bestSwap) return;
        const source = action === 'bestA' ? result.bestSwap.a : result.bestSwap.b;
        applyV08Orders(cloneOrders(source.orders), { type: action === 'bestA' ? 'loadA' : 'loadB' });
      } else if (action === 'random') {
        const chain = Math.floor(Math.random() * 4);
        const position = Math.floor(Math.random() * 2);
        swapChainPositions(chain, position, position + 1);
      }
      return;
    }

    // v0.5 presets.
    const presetButton = target.closest('[data-v05-preset]');
    if (presetButton) {
      const preset = INTERSECTION_PRESETS.find((entry) => entry.id === presetButton.dataset.v05Preset);
      if (!preset) return;
      lab.v05 = {
        presetId: preset.id,
        lenA: preset.lenA,
        lenB: preset.lenB,
        signsA: preset.signsA.slice(),
        signsB: preset.signsB.slice(),
        posA: preset.posA,
        posB: preset.posB,
      };
      render();
      return;
    }

    // v0.5 chain length.
    const lengthButton = target.closest('[data-v05-len]');
    if (lengthButton) {
      const tag = lengthButton.dataset.chain === 'A' ? 'A' : 'B';
      const value = Number(lengthButton.dataset.v05Len);
      const key = tag === 'A' ? 'lenA' : 'lenB';
      const signsKey = tag === 'A' ? 'signsA' : 'signsB';
      const posKey = tag === 'A' ? 'posA' : 'posB';
      const current = lab.v05[signsKey];
      const next = current.slice(0, value);
      while (next.length < value) next.push(1);
      lab.v05[signsKey] = next;
      lab.v05[key] = value;
      lab.v05[posKey] = Math.min(Math.max(1, lab.v05[posKey]), value - 1);
      lab.v05.presetId = null;
      render();
      return;
    }

    // v0.5 edge polarity.
    const signButton = target.closest('[data-v05-sign]');
    if (signButton) {
      const tag = signButton.dataset.v05Sign === 'A' ? 'A' : 'B';
      const signsKey = tag === 'A' ? 'signsA' : 'signsB';
      const index = Number(signButton.dataset.index);
      if (lab.v05[signsKey][index] !== undefined) {
        lab.v05[signsKey][index] *= -1;
        lab.v05.presetId = null;
        render();
      }
      return;
    }

    // v0.5 crossing position.
    const posButton = target.closest('[data-v05-pos]');
    if (posButton) {
      const tag = posButton.dataset.chain === 'A' ? 'A' : 'B';
      const key = tag === 'A' ? 'posA' : 'posB';
      const len = tag === 'A' ? lab.v05.lenA : lab.v05.lenB;
      const value = Math.min(Math.max(1, Number(posButton.dataset.v05Pos)), len - 1);
      lab.v05[key] = value;
      lab.v05.presetId = null;
      render();
    }
  });

  render();
  return {
    refresh() {
      render();
    },
    /** Exposed for tests: deterministic state snapshot. */
    getState() {
      return lab;
    },
  };
}

export { traceBarsSVG, orderGraphSVG, intersectionGraphSVG };
