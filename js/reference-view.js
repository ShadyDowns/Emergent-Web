/**
 * Atlas — Reference classes view.
 *
 * The catalogue tab shows the 13 curated laboratory motifs. This module adds
 * the second tab: the 30 behaviour classes of the reference output
 * "Behaviorální ekvivalence.txt" (ΔL Emergence Lab v0.2), with their sizes
 * (1,043 topologies in total) and the example topologies printed under each
 * class.
 *
 * Everything shown is reference data, not a new discovery: a class is a
 * 20-step ΔL output trace at the output node after one impulse at node 0.
 * Reference topologies are labelled up to node permutation; each example is
 * relabelled so its output becomes node 5 (the app's output node) without
 * changing the trace — see reference-catalogue.js.
 */

import { i18n } from './i18n.js';
import {
  REFERENCE_CATALOGUE,
  REFERENCE_NODE_COUNT,
  REFERENCE_SOURCE,
  REFERENCE_TOTAL_TOPOLOGIES,
  labEdgesForExample,
} from './math/reference-catalogue.js';
import {
  classifyTrace,
  formatMotif,
  formatSequence,
  motifOf,
  topologyText,
} from './math/emergence-run.js';
import { previewSVG } from './atlas.js';

const TIERS = ['all', 'familiar', 'composite'];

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
  return Math.round(Number(value) || 0).toLocaleString(i18n.lang === 'cs' ? 'cs-CZ' : 'en-US');
}

function fmtSigned(value) {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  const abs = Math.abs(value);
  return value > 0 ? `+${abs}` : `−${abs}`;
}

function refId(id) {
  return `REF-${String(id).padStart(2, '0')}`;
}

/** Static description of every reference class (language-independent part). */
const CLASSES = REFERENCE_CATALOGUE.map((cls, order) => {
  const behavior = classifyTrace(cls.delta);
  const motif = motifOf(cls.delta);
  const examples = cls.examples.map((example, index) => {
    const edges = labEdgesForExample(example, REFERENCE_NODE_COUNT);
    return { index, edges, text: topologyText(edges) };
  });
  return {
    id: cls.id,
    refId: refId(cls.id),
    size: cls.size,
    rank: order + 1,
    delta: cls.delta,
    behavior,
    motif,
    motifText: formatMotif(motif),
    traceText: formatSequence(cls.delta),
    examples,
  };
});

const TIER_COUNTS = CLASSES.reduce(
  (counts, entry) => {
    counts[entry.behavior.tier] = (counts[entry.behavior.tier] ?? 0) + 1;
    counts.all += 1;
    return counts;
  },
  { all: 0, familiar: 0, composite: 0 },
);

function chipRow(values, limit = 20) {
  return values
    .slice(0, limit)
    .map((value) => {
      const tone = value > 0 ? 'tone-pos' : value < 0 ? 'tone-neg' : 'tone-zero';
      return `<span class="seq-chip ${tone}" title="${esc(fmtSigned(value))}">${esc(fmtSigned(value))}</span>`;
    })
    .join('');
}

function tierText(tier) {
  return t(`atlas.ref.tier.${tier}`);
}

/**
 * @param {object} options
 * @param {HTMLElement} options.root       Container that receives the whole view.
 * @param {(info: object) => string} options.behaviorText  Localized behaviour sentence.
 * @param {(payload: object) => void} options.onLoad       "Load to lab" callback.
 * @param {() => string} [options.getQuery]  Current atlas search text.
 */
export function createReferenceView({ root, behaviorText, onLoad, getQuery }) {
  if (!root) return { refresh() {} };

  const state = {
    tier: 'all',
    exampleIndex: new Map(),
  };

  function currentExample(entry) {
    const index = state.exampleIndex.get(entry.id) ?? 0;
    return entry.examples[index] ?? entry.examples[0];
  }

  function searchText(entry) {
    const behavior = behaviorText(entry.behavior);
    const parts = [
      entry.refId,
      entry.refId.toLowerCase(),
      `ref ${entry.id}`,
      `class ${entry.id}`,
      String(entry.id),
      entry.behavior.tier,
      tierText(entry.behavior.tier),
      behavior,
      entry.motifText,
      entry.traceText,
      entry.delta.join(','),
      entry.delta.join(' '),
      String(entry.size),
      ...entry.examples.map((example) => example.text),
    ];
    return parts.join(' ').toLowerCase();
  }

  function cardHTML(entry) {
    const example = currentExample(entry);
    const tier = entry.behavior.tier;
    const preview = previewSVG({ n: REFERENCE_NODE_COUNT, edges: example.edges, analysis: {} }, 300, 140);
    return `<article class="atlas-card ref-card" data-ref-id="${entry.id}">
      <div class="card-top">
        <span class="mono card-id">${esc(entry.refId)}</span>
        <span class="tier-badge tier-${esc(tier)}">${esc(tierText(tier))}</span>
      </div>
      <div class="card-preview">${preview}</div>
      <div class="ref-example-bar">
        <button type="button" class="mini-btn" data-ref-example="-1" aria-label="${esc(t('atlas.ref.prevExample'))}" title="${esc(t('atlas.ref.prevExample'))}">‹</button>
        <span class="mono ref-example-label">${esc(t('atlas.ref.exampleLabel', { index: example.index + 1, total: entry.examples.length }))}</span>
        <button type="button" class="mini-btn" data-ref-example="1" aria-label="${esc(t('atlas.ref.nextExample'))}" title="${esc(t('atlas.ref.nextExample'))}">›</button>
      </div>
      <div class="card-body">
        <h3 class="card-title ref-behavior-title">${esc(behaviorText(entry.behavior))}</h3>
        <p class="card-source mono">${esc(t('atlas.ref.traceMeta', { steps: entry.delta.length }))}</p>
        <dl class="card-facts">
          <div><dt>${esc(t('atlas.ref.fact.size'))}</dt><dd>${esc(t('atlas.ref.sizeValue', { size: fmtInt(entry.size), rank: entry.rank, total: CLASSES.length }))}</dd></div>
          <div><dt>${esc(t('atlas.ref.fact.motif'))}</dt><dd class="mono ref-motif">${esc(entry.motifText)}</dd></div>
          <div><dt>${esc(t('atlas.ref.fact.edges'))}</dt><dd class="mono ref-edges">${esc(example.text)}</dd></div>
        </dl>
        <div class="card-repr">
          <span class="mono label">${esc(t('atlas.ref.fact.trace'))}</span>
          <div class="sequence ref-trace">${chipRow(entry.delta, entry.delta.length)}</div>
        </div>
      </div>
      <div class="card-actions">
        <button type="button" class="btn btn-small btn-primary" data-ref-action="load">${esc(t('atlas.ref.load'))}</button>
      </div>
    </article>`;
  }

  function render() {
    const query = String(getQuery?.() ?? '')
      .trim()
      .toLowerCase();
    const tier = TIERS.includes(state.tier) ? state.tier : 'all';
    const filtered = CLASSES.filter((entry) => {
      if (tier !== 'all' && entry.behavior.tier !== tier) return false;
      if (query && !searchText(entry).includes(query)) return false;
      return true;
    });

    const tierChips = TIERS.map(
      (key) => `<button type="button" data-ref-tier="${key}" class="${key === tier ? 'is-active' : ''}" aria-pressed="${key === tier}">
        ${esc(t(`atlas.ref.tierFilter.${key}`))} <span class="filter-count mono">${fmtInt(TIER_COUNTS[key] ?? 0)}</span>
      </button>`,
    ).join('');

    const countText = t('atlas.ref.showing', {
      shown: fmtInt(filtered.length),
      total: fmtInt(CLASSES.length),
      topologies: fmtInt(REFERENCE_TOTAL_TOPOLOGIES),
    });

    const cards = filtered.map(cardHTML).join('');
    const empty = !filtered.length;

    root.innerHTML = `<div class="reference-toolbar panel">
        <div class="panel-head">
          <span class="panel-title">${esc(t('atlas.ref.title'))}</span>
          <span class="mono small">${esc(countText)}</span>
        </div>
        <div class="reference-toolbar-row">
          <div class="filter-chips" role="group" aria-label="${esc(t('atlas.ref.tierAria'))}">${tierChips}</div>
          <p class="field-hint">${esc(t('atlas.ref.tierHint'))}</p>
        </div>
      </div>
      <div class="atlas-grid reference-grid" role="list">${cards}</div>
      <p class="empty-state"${empty ? '' : ' hidden'}>${esc(t('atlas.ref.empty'))}</p>
      <p class="reference-provenance tiny-note">${esc(
        t('atlas.ref.provenance', {
          source: REFERENCE_SOURCE,
          classes: fmtInt(CLASSES.length),
          topologies: fmtInt(REFERENCE_TOTAL_TOPOLOGIES),
        }),
      )}</p>`;
  }

  root.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;

    const tierButton = button.closest('[data-ref-tier]');
    if (tierButton) {
      const tier = tierButton.dataset.refTier;
      if (TIERS.includes(tier) && tier !== state.tier) {
        state.tier = tier;
        render();
      }
      return;
    }

    const card = button.closest('.ref-card');
    if (!card) return;
    const entry = CLASSES.find((item) => item.refId === card.dataset.refId || String(item.id) === card.dataset.refId);
    if (!entry) return;

    const exampleButton = button.closest('[data-ref-example]');
    if (exampleButton) {
      const step = Number(exampleButton.dataset.refExample) === -1 ? -1 : 1;
      const current = state.exampleIndex.get(entry.id) ?? 0;
      const total = entry.examples.length;
      state.exampleIndex.set(entry.id, (current + step + total) % total);
      render();
      return;
    }

    if (button.dataset.refAction === 'load') {
      const example = currentExample(entry);
      onLoad?.({
        entry,
        exampleIndex: example.index,
        edges: example.edges.map((edge) => edge.slice()),
        label: `${entry.refId}-EX${example.index + 1}`,
      });
    }
  });

  render();

  return {
    refresh() {
      render();
    },
    /** Exposed for tests: jump directly to a tier or example. */
    setTier(tier) {
      if (TIERS.includes(tier)) {
        state.tier = tier;
        render();
      }
    },
    setExample(id, index) {
      const entry = CLASSES.find((item) => item.id === id);
      if (!entry) return;
      state.exampleIndex.set(id, ((index % entry.examples.length) + entry.examples.length) % entry.examples.length);
      render();
    },
    getState() {
      return { tier: state.tier, exampleIndex: Object.fromEntries(state.exampleIndex) };
    },
  };
}
