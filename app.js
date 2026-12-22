import { i18n } from './js/i18n.js';
import {
  DEFAULT_ANALYSIS_STEPS,
  ENGINE_ID,
  NetworkEngine,
  analyzeNetwork,
  classifyNetwork,
  generateGraph,
  normalizeSeed,
  parseEdgeDSL,
  serializeEdges,
} from './js/math/delta-engine.js';
import {
  NATIVE_DEFAULT_SEED,
  NATIVE_REFERENCE_COUNT,
  NATIVE_STEPS,
  NATIVE_SWEEP_SEED_QUOTA,
  NativeEmergenceRun,
  NativeEmergenceSweep,
  formatMotif,
  formatSequence,
  topologyText,
} from './js/math/emergence-run.js';
import {
  V8D_ENGINE_ID,
  V8D_FRAMES,
  V8DEngine,
  findRichV8DSeed,
} from './js/math/v8d-engine.js';
import { GraphView } from './js/viz/graph-view.js';
import { FrameView } from './js/viz/frame-view.js';
import * as Atlas from './js/atlas.js';
import { createOrderLab } from './js/order-lab.js';
import { createPrimitiveLab } from './js/primitive-lab.js';
import { createReferenceView } from './js/reference-view.js';
import { REFERENCE_NODE_COUNT } from './js/math/reference-catalogue.js';

/* ================================================================== */
/* Configuration                                                       */
/* ================================================================== */

/**
 * giscus configuration for the public discussion tab.
 * Identifiers belong to ShadyDowns/Emergent-Web (generated at https://giscus.app).
 * Comments load only after the giscus GitHub App is installed on the repository
 * (https://github.com/apps/giscus); until then giscus shows its own notice.
 * `General` is an open category, so the giscus bot may create discussions in it.
 */
const GISCUS_CONFIG = {
  repo: 'ShadyDowns/Emergent-Web',
  repoId: 'R_kgDOWY6FUQ',
  category: 'General',
  categoryId: 'DIC_kwDOWY6FUc4DN58W',
  mapping: 'pathname',
  strict: '0',
  reactionsEnabled: '1',
  inputPosition: 'top',
  theme: 'transparent_dark',
};

const STORAGE_LANG_KEY = 'esl.lang.v1';
const GUIDE_STORAGE_KEY = 'esl.guide.v1';
const SCAN_COUNT = 400;
const MAX_EXPORT_HISTORY = 2000;
const GUIDE_STEPS = ['step', 'inspect', 'preset'];
const NATIVE_PACE_MS = { slow: 1600, normal: 950, fast: 460, rapid: 190 };
const NATIVE_PACE_DEFAULT = 'normal';
const NATIVE_FILTERS = ['all', 'familiar', 'composite', 'frontier', 'reference'];
const NATIVE_MODES = ['sweep', 'single'];
const NATIVE_MODE_DEFAULT = 'sweep';

/**
 * Curated one-click examples. They are ordinary structures from the atlas,
 * written in the same edge format as the structure editor, so nothing about
 * the simulation changes — they only give a first-time visitor a readable
 * starting point.
 */
const NETWORK_PRESETS = [
  {
    id: 'delay',
    n: 3,
    nameKey: 'preset.delay',
    flowKey: 'preset.flow.delay',
    descKey: 'preset.desc.delay',
    edges: [
      [0, 1, 1],
      [1, 2, 1],
    ],
  },
  {
    id: 'fanout',
    n: 3,
    nameKey: 'preset.fanout',
    flowKey: 'preset.flow.fanout',
    descKey: 'preset.desc.fanout',
    edges: [
      [0, 1, 1],
      [0, 2, 1],
    ],
  },
  {
    id: 'sum',
    n: 4,
    nameKey: 'preset.sum',
    flowKey: 'preset.flow.sum',
    descKey: 'preset.desc.sum',
    edges: [
      [0, 1, 1],
      [0, 2, 1],
      [1, 3, 1],
      [2, 3, 1],
    ],
  },
  {
    id: 'cancellation',
    n: 4,
    nameKey: 'preset.cancellation',
    flowKey: 'preset.flow.cancellation',
    descKey: 'preset.desc.cancellation',
    edges: [
      [0, 1, 1],
      [0, 2, -1],
      [1, 3, 1],
      [2, 3, 1],
    ],
  },
  {
    id: 'oscillator',
    n: 3,
    nameKey: 'preset.oscillator',
    flowKey: 'preset.flow.oscillator',
    descKey: 'preset.desc.oscillator',
    edges: [
      [0, 1, 1],
      [1, 2, 1],
      [2, 1, -1],
    ],
  },
];

function defaultGuideState() {
  return { hidden: false, done: { step: false, inspect: false, preset: false } };
}

function loadGuideState() {
  const fallback = defaultGuideState();
  try {
    const raw = localStorage.getItem(GUIDE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      hidden: Boolean(parsed?.hidden),
      done: {
        step: Boolean(parsed?.done?.step),
        inspect: Boolean(parsed?.done?.inspect),
        preset: Boolean(parsed?.done?.preset),
      },
    };
  } catch {
    return fallback;
  }
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================================================================== */
/* State                                                               */
/* ================================================================== */

const state = {
  mode: 'network',
  running: false,
  speed: 4,
  preview: null,
  guide: loadGuideState(),
  graphView: null,
  frameView: null,
  heroView: null,
  native: {
    run: null,
    mode: NATIVE_MODE_DEFAULT,
    running: true,
    pace: NATIVE_PACE_DEFAULT,
    timer: null,
    filter: 'all',
    sort: 'newest',
    latest: null,
    bornInView: null,
    ticks: 0,
  },
  network: {
    engine: null,
    source: 'generated',
    seed: 20260826,
    n: 6,
    m: 9,
    impulse: 1,
    customEdges: null,
    presetId: null,
    analysis: null,
    classification: null,
    selectedNode: null,
  },
  v8d: {
    engine: null,
    seed: 20260826,
    chains: 6,
    length: 10,
    wI: 1,
    chi: 0,
    eta: 1,
    selected: null,
    analysis: null,
  },
  atlas: {
    entries: [],
    view: 'catalogue',
    filter: 'all',
    search: '',
    compare: [],
    scanResults: [],
    scanBusy: false,
    scanProgress: 0,
    scanText: '',
    modalEntry: null,
  },
};

let scanWorker = null;
let scanGeneration = 0;
let toastTimer = null;
let feedbackTimer = null;
let orderLab = null;
let primitiveLab = null;
let referenceView = null;

/* ================================================================== */
/* Small helpers                                                       */
/* ================================================================== */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function clampInt(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return clamp(Math.trunc(number), min, max);
}

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatSigned(value) {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  const abs = Math.abs(value);
  const body = Number.isInteger(abs) ? String(abs) : formatNumber(abs);
  return value > 0 ? `+${body}` : `−${body}`;
}

function formatNumber(value) {
  if (!Number.isFinite(value)) return '—';
  const abs = Math.abs(value);
  if (abs === 0) return '0';
  if (abs >= 10000 || abs < 0.001) return value.toExponential(2).replace('-', '−');
  if (Number.isInteger(value)) return String(value).replace('-', '−');
  return Number(value.toFixed(4)).toString().replace('-', '−');
}

function toneFor(value) {
  if (!Number.isFinite(value) || value === 0) return 'tone-zero';
  return value > 0 ? 'tone-pos' : 'tone-neg';
}

function labelForTag(tag) {
  const key = `metric.label.${tag}`;
  return i18n.has(key) ? i18n.t(key) : tag;
}

function yesNo(value) {
  return i18n.t(value ? 'detail.yes' : 'detail.no');
}

function randomSeed() {
  try {
    const values = new Uint32Array(1);
    crypto.getRandomValues(values);
    return values[0] >>> 0;
  } catch {
    return (Date.now() ^ (Math.random() * 0xffffffff)) >>> 0;
  }
}

function showToast(message) {
  const element = $('#toast');
  if (!element) return;
  clearTimeout(toastTimer);
  element.textContent = message;
  element.hidden = false;
  requestAnimationFrame(() => element.classList.add('is-visible'));
  toastTimer = setTimeout(() => {
    element.classList.remove('is-visible');
    setTimeout(() => {
      element.hidden = true;
    }, 260);
  }, 3400);
}

function saveGuideState() {
  try {
    localStorage.setItem(GUIDE_STORAGE_KEY, JSON.stringify(state.guide));
  } catch {
    /* storage may be unavailable; the guide still works for this session */
  }
}

function renderGuide() {
  const guide = $('#lab-guide');
  const toggle = $('#btn-guide');
  if (!guide || !toggle) return;
  const { hidden, done } = state.guide;
  guide.hidden = hidden;
  toggle.classList.toggle('is-active', !hidden);
  toggle.setAttribute('aria-expanded', String(!hidden));

  const nextStep = GUIDE_STEPS.find((id) => !done[id]);
  let completed = 0;
  GUIDE_STEPS.forEach((id, index) => {
    const item = guide.querySelector(`[data-guide-step="${id}"]`);
    if (!item) return;
    const isDone = Boolean(done[id]);
    if (isDone) completed += 1;
    item.classList.toggle('is-done', isDone);
    const check = item.querySelector('.guide-check');
    if (check) check.textContent = isDone ? '✓' : String(index + 1);
    const action = item.querySelector('[data-guide-action]');
    if (action) {
      const isNext = id === nextStep;
      action.classList.toggle('btn-primary', isNext);
      action.classList.toggle('btn-ghost', !isNext);
      action.setAttribute('aria-current', isNext ? 'step' : 'false');
    }
  });

  const progress = $('#guide-progress');
  if (progress) {
    progress.textContent =
      completed === GUIDE_STEPS.length
        ? i18n.t('guide.progressComplete')
        : i18n.t('guide.progress', { done: completed, total: GUIDE_STEPS.length });
  }
}

function setGuideHidden(hidden) {
  state.guide.hidden = Boolean(hidden);
  saveGuideState();
  renderGuide();
}

function markGuide(step) {
  if (!state.guide.done || !(step in state.guide.done) || state.guide.done[step]) return;
  state.guide.done[step] = true;
  saveGuideState();
  renderGuide();
}

/* ================================================================== */
/* Navigation, language, reveal                                        */
/* ================================================================== */

function setupNavigation() {
  const header = $('#site-header');
  const navToggle = $('#nav-toggle');
  const nav = $('#site-nav');

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  navToggle?.addEventListener('click', () => {
    const open = header.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  nav?.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      header.classList.remove('nav-open');
      navToggle?.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('click', (event) => {
    if (!header.contains(event.target)) {
      header.classList.remove('nav-open');
      navToggle?.setAttribute('aria-expanded', 'false');
    }
  });

  const sections = ['emerge', 'lab', 'order', 'primitives', 'atlas', 'docs', 'discussion']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          $$('.site-nav a').forEach((link) =>
            link.classList.toggle('is-active', link.dataset.nav === entry.target.id),
          );
        });
      },
      { rootMargin: '-38% 0px -55% 0px', threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
  }

  $('#lang-switch')?.addEventListener('click', (event) => {
    const option = event.target.closest('[data-lang-option]');
    const next = option ? option.dataset.langOption : i18n.lang === 'en' ? 'cs' : 'en';
    i18n.setLang(next);
  });

  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#lab?') || location.hash.startsWith('#emerge?')) location.reload();
  });
}

function setupReveal() {
  const elements = $$('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    elements.forEach((element) => element.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -6% 0px' },
  );
  elements.forEach((element) => observer.observe(element));
}

function handleLanguageChange() {
  applyModeLabels();
  renderNativeAll({ preserveFeedScroll: true });
  updatePlayButton();
  renderHud();
  renderTimeline();
  renderInspector();
  renderSelection();
  orderLab?.refresh();
  primitiveLab?.refresh();
  refreshAtlas();
  renderPresetChips();
  renderGuide();
  refreshScanStatus();
  hideTooltip();
  updateGiscus(true);
  if (state.atlas.modalEntry && !$('#atlas-modal').hidden) {
    const entry = resolveAtlasEntry(state.atlas.modalEntry.id);
    if (entry) {
      state.atlas.modalEntry = entry;
      $('#modal-body').innerHTML = atlasModalHTML(entry);
    }
  }
}

/* ================================================================== */
/* Hero                                                                */
/* ================================================================== */

function setupHero() {
  const canvas = $('#hero-canvas');
  if (!canvas) return;
  const generated = generateGraph({ seed: 20260826, n: 6, m: 9 });
  const engine = new NetworkEngine({
    n: generated.n,
    edges: generated.edges,
    seed: 20260826,
  });
  state.heroView = new GraphView({
    canvas,
    engine,
    interactive: false,
    ambient: true,
    reducedMotion: prefersReducedMotion,
  });

  $('#hero-enter')?.addEventListener('click', () => {
    if (!prefersReducedMotion) setRunning(true);
  });
}

/* ================================================================== */
/* Native emergence run                                               */
/* ================================================================== */

function nativeHashParams() {
  return location.hash.startsWith('#emerge?') ? new URLSearchParams(location.hash.slice('#emerge?'.length)) : null;
}

function nativeShareUrl(run, pace) {
  const params = new URLSearchParams();
  params.set('mode', run.mode === 'sweep' ? 'sweep' : 'single');
  params.set('seed', String(run.seed));
  params.set('pace', pace);
  return `${location.origin}${location.pathname}${location.search}#emerge?${params.toString()}`;
}

function updateNativeHash(run, pace) {
  const mode = run?.mode === 'sweep' ? 'sweep' : 'single';
  const seed = run?.seed ?? NATIVE_DEFAULT_SEED;
  try {
    history.replaceState(
      null,
      '',
      `#emerge?mode=${mode}&seed=${encodeURIComponent(seed)}&pace=${encodeURIComponent(pace)}`,
    );
  } catch {
    /* file:// or sandboxed contexts can reject replaceState */
  }
}

function nativeModeFromHash(hash) {
  const requested = hash?.get('mode');
  if (NATIVE_MODES.includes(requested)) return requested;
  // Older single-seed links (#emerge?seed=…&pace=…) carry no mode; keep them single.
  if (hash?.has('seed') && requested === null) return 'single';
  return NATIVE_MODE_DEFAULT;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    /* fall through to legacy copy */
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function nativeTierLabel(tier) {
  return i18n.t(`emerge.tier.${tier}`);
}

function nativeFactor(value) {
  return value < 0 ? `−${Math.abs(value)}` : String(value);
}

function nativeIsSweep() {
  return state.native.run?.mode === 'sweep';
}

/** "1 seed" / "3 seedy" / "12 seedů" (English: 1 seed / 3 seeds). */
function nativeSeedsText(count) {
  const n = Number(count) || 0;
  if (i18n.lang === 'cs') {
    if (n === 1) return i18n.t('emerge.seeds.one');
    if (n >= 2 && n <= 4) return i18n.t('emerge.seeds.few', { count: n });
    return i18n.t('emerge.seeds.many', { count: n });
  }
  return i18n.t(n === 1 ? 'emerge.seeds.one' : 'emerge.seeds.many', { count: n });
}

function nativeSeedChipHTML(entry) {
  return `<span class="native-seed-chip mono" title="${esc(i18n.t('emerge.card.seedsTitle'))}">${esc(nativeSeedsText(entry.seedCount ?? 1))}</span>`;
}

function nativeSignedSign(sign) {
  return sign > 0 ? '+1' : '−1';
}

function nativeEdge(u, v) {
  return `${u}→${v}`;
}

function nativeBehaviorText(info) {
  const t = (key, vars) => i18n.t(key, vars);
  switch (info.family) {
    case 'zero':
      return t('emerge.behavior.zero');
    case 'impulse': {
      const steps = info.index;
      const value = info.value;
      if (steps === 0) {
        if (value === 1) return t('emerge.behavior.impulseDirect');
        if (value === -1) return t('emerge.behavior.invertDirect');
        return t('emerge.behavior.impulseScaled', { value: nativeFactor(value) });
      }
      if (value === 1) return t('emerge.behavior.delay', { steps });
      if (value === -1) return t('emerge.behavior.delayedInvert', { steps });
      return t('emerge.behavior.delayedScaled', { steps, value: nativeFactor(value) });
    }
    case 'constant':
      return t('emerge.behavior.constant', { value: String(info.value) });
    case 'periodic': {
      const [a, b] = info.unit ?? [];
      if (info.period === 2) {
        if (a === 0 || b === 0) return t('emerge.behavior.period2Pulse');
        if (a === -b) return t('emerge.behavior.period2Oscillation');
      }
      return t('emerge.behavior.periodic', { period: info.period });
    }
    case 'long-period':
      return t('emerge.behavior.longPeriod', { period: info.period });
    case 'geometric':
      return t(
        info.ratio < 0 ? 'emerge.behavior.geometricAlternating' : 'emerge.behavior.geometric',
        { ratio: Math.abs(info.ratio) },
      );
    case 'linear':
      return t('emerge.behavior.linear', { slope: String(info.slope), start: String(info.start) });
    case 'quadratic':
      return t('emerge.behavior.quadratic', { secondDiff: String(info.secondDiff) });
    case 'finite':
      return t('emerge.behavior.finite', { steps: info.transient });
    case 'finite-long':
      return t('emerge.behavior.finiteLong', { steps: info.transient });
    case 'step':
      return t('emerge.behavior.step', { steps: info.transient, period: info.period });
    case 'transient':
      return t('emerge.behavior.transient', { steps: info.transient, period: info.period });
    case 'fibonacci':
      return t('emerge.behavior.fibonacci');
    case 'padovan':
      return t('emerge.behavior.padovan');
    case 'recurrence':
      return t('emerge.behavior.recurrence', { order: info.order, coeffs: info.coeffs.join(', ') });
    case 'sparse':
      return t('emerge.behavior.sparse', { count: info.count });
    default:
      return t('emerge.behavior.frontier');
  }
}

function nativeMutationText(entry) {
  const op = entry.operation || {};
  const t = (key, vars) => i18n.t(key, vars);
  switch (op.type) {
    case 'root':
      return t('emerge.mutation.root', { name: i18n.t(`preset.${op.rootId}`) });
    case 'flip':
      return t('emerge.mutation.flip', { edge: nativeEdge(op.u, op.v), sign: nativeSignedSign(op.sign) });
    case 'retarget':
      return t('emerge.mutation.retarget', {
        u: op.u,
        from: op.from,
        to: op.to,
        sign: nativeSignedSign(op.sign),
      });
    case 'add':
      return t('emerge.mutation.add', { edge: nativeEdge(op.u, op.v), sign: nativeSignedSign(op.sign) });
    case 'remove':
      return t('emerge.mutation.remove', { edge: nativeEdge(op.u, op.v), sign: nativeSignedSign(op.sign) });
    case 'reverse':
      return t('emerge.mutation.reverse', {
        edge: nativeEdge(op.from, op.to),
        sign: nativeSignedSign(op.sign),
      });
    case 'grow': {
      let text = t('emerge.mutation.grow', { edge: nativeEdge(op.u, op.v), node: op.v, sign: nativeSignedSign(op.sign) });
      if (op.extra) {
        text += ` · ${t('emerge.mutation.add', {
          edge: nativeEdge(op.extra.u, op.extra.v),
          sign: nativeSignedSign(op.extra.sign),
        })}`;
      }
      return text;
    }
    case 'flip-pair': {
      const list = (op.edges ?? []).map((edge) => `${nativeEdge(edge.u, edge.v)} (${nativeSignedSign(edge.sign)})`).join(', ');
      return t('emerge.mutation.flipPair', { list });
    }
    default:
      return '';
  }
}

function nativeLineageText(entry) {
  const mutation = nativeMutationText(entry);
  if (entry.parentClassId) {
    return i18n.t('emerge.now.derived', { parent: entry.parentClassId, gen: entry.generation, mutation });
  }
  return i18n.t('emerge.now.ancestor', { mutation });
}

function nativeShortLineage(entry) {
  if (entry.parentClassId) {
    return i18n.t('emerge.card.lineage', { parent: entry.parentClassId, gen: entry.generation });
  }
  return i18n.t('emerge.card.ancestor');
}

function nativeValuesHTML(values) {
  const inner = Array.from(values)
    .map((value) => `<span class="seq-val ${toneFor(value)}">${esc(String(value))}</span>`)
    .join('<span class="seq-comma">, </span>');
  return `<span class="seq-bracket">[</span>${inner}<span class="seq-bracket">]</span>`;
}

function nativeMotifHTML(motif) {
  return `${nativeValuesHTML(motif.unit)}${motif.periodic ? `<span class="seq-times"> × ${motif.repeats}</span>` : ''}`;
}

function nativeTierBadge(entry, { newest = false } = {}) {
  const tier = entry.behavior.tier;
  const bits = [];
  if (newest) bits.push(`<span class="native-new">${esc(i18n.t('emerge.card.new'))}</span>`);
  bits.push(`<span class="tier-badge tier-${tier}">${esc(nativeTierLabel(tier))}</span>`);
  if (entry.referenceId !== null) {
    bits.push(
      `<span class="tier-badge tier-reference" title="${esc(i18n.t('emerge.card.refTitle', { id: entry.referenceId }))}">${esc(i18n.t('emerge.card.ref', { id: entry.referenceId }))}</span>`,
    );
  }
  if (nativeIsSweep()) bits.push(nativeSeedChipHTML(entry));
  return bits.join('');
}

function nativeClassCardHTML(entry) {
  const newest = state.native.latest?.id === entry.id;
  const examples = entry.examples
    .map(
      (example, index) =>
        `<li><button type="button" class="native-example mono" data-native-example-index="${index}" title="${esc(i18n.t('emerge.card.exampleTitle'))}">${esc(topologyText(example.edges))}</button></li>`,
    )
    .join('');
  return `
    <article class="native-card tier-${entry.behavior.tier}${newest ? ' is-new' : ''}" data-class-id="${entry.id}">
      <header class="native-card-head">
        <div class="native-card-badges">
          <span class="native-card-number mono">${esc(i18n.t('emerge.card.class'))} ${entry.id}</span>
          ${nativeTierBadge(entry, { newest })}
        </div>
        <span class="native-card-size mono">${esc(i18n.t('emerge.card.topologies', { count: entry.testCount }))}</span>
      </header>
      <p class="native-card-behavior">${esc(nativeBehaviorText(entry.behavior))}</p>
      <div class="native-card-lines">
        <div class="native-card-line">
          <span class="native-seq-label mono">${esc(i18n.t('emerge.card.delta'))}</span>
          <code class="native-seq">${nativeValuesHTML(entry.delta)}</code>
        </div>
        <div class="native-card-line">
          <span class="native-seq-label mono">${esc(i18n.t('emerge.card.L'))}</span>
          <code class="native-seq">${nativeValuesHTML(entry.accumulated)}</code>
        </div>
        <div class="native-card-line">
          <span class="native-seq-label mono">${esc(i18n.t('emerge.card.motif'))}</span>
          <code class="native-seq">${nativeMotifHTML(entry.motif)}</code>
        </div>
      </div>
      <div class="native-card-examples">
        <span class="mono tiny">${esc(i18n.t('emerge.card.examples'))}</span>
        <ul class="native-example-list">${examples}</ul>
      </div>
      <footer class="native-card-foot">
        <span class="mono tiny native-card-origin">${esc(nativeShortLineage(entry))} · ${esc(i18n.t('emerge.card.firstSeen', { n: entry.firstTest }))}${nativeIsSweep() ? ` · ${esc(i18n.t('emerge.card.firstSeed', { seed: entry.firstSeed }))}` : ''}</span>
        <button type="button" class="mini-btn wide" data-native-open-class="${entry.id}">${esc(i18n.t('emerge.card.open'))}</button>
      </footer>
    </article>`;
}

function nativeMatchesFilter(entry) {
  const filter = state.native.filter;
  if (filter === 'all') return true;
  if (filter === 'reference') return entry.referenceId !== null;
  return entry.behavior.tier === filter;
}

function nativeSortClasses(classes) {
  const list = classes.slice();
  if (state.native.sort === 'oldest') list.sort((a, b) => a.id - b.id);
  else if (state.native.sort === 'largest') list.sort((a, b) => b.testCount - a.testCount || a.id - b.id);
  else list.sort((a, b) => b.id - a.id);
  return list;
}

function nativeGraphPositions(n) {
  const positions = new Map();
  positions.set(0, { x: 52, y: 107 });
  positions.set(n - 1, { x: 328, y: 107 });
  const inner = n - 2;
  const rows = {
    1: [107],
    2: [66, 148],
    3: [46, 107, 168],
    4: [36, 84, 130, 178],
  };
  const ys = rows[inner] ?? rows[1];
  for (let i = 0; i < inner; i++) {
    positions.set(i + 1, { x: 190 + (i % 2 === 0 ? -14 : 14), y: ys[i] });
  }
  return positions;
}

function quadPoint(a, c, b, t) {
  const mt = 1 - t;
  return {
    x: mt * mt * a.x + 2 * mt * t * c.x + t * t * b.x,
    y: mt * mt * a.y + 2 * mt * t * c.y + t * t * b.y,
  };
}

function renderNativeGraph(example) {
  const svg = $('#native-graph');
  if (!svg || !example) return;
  const { n, edges } = example;
  const positions = nativeGraphPositions(n);
  const hasReverse = (u, v) => edges.some(([a, b]) => a === v && b === u);
  let edgeMarkup = '';
  edges.forEach(([u, v, s], index) => {
    const a = positions.get(u);
    const b = positions.get(v);
    if (!a || !b) return;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const bend = hasReverse(u, v) ? 27 : 8 + (index % 3) * 4;
    const bendSign = index % 2 === 0 ? 1 : -1;
    const c = { x: (a.x + b.x) / 2 + nx * bend * bendSign, y: (a.y + b.y) / 2 + ny * bend * bendSign };
    const start = quadPoint(a, c, b, 0.2);
    const end = quadPoint(a, c, b, 0.82);
    const d = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} Q ${c.x.toFixed(1)} ${c.y.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
    const marker = `native-arrow-${s > 0 ? 'pos' : 'neg'}`;
    edgeMarkup += `<path class="native-edge ${s > 0 ? 'edge-pos' : 'edge-neg'}" d="${d}" marker-end="url(#${marker})" />`;
  });
  let nodeMarkup = '';
  for (let i = 0; i < n; i++) {
    const point = positions.get(i);
    const terminal = i === 0 || i === n - 1;
    nodeMarkup += `<g class="native-node${terminal ? ' is-terminal' : ''}"><circle cx="${point.x}" cy="${point.y}" r="${terminal ? 15 : 12.5}" /><text x="${point.x}" y="${point.y + 4}" text-anchor="middle">${i}</text></g>`;
  }
  svg.innerHTML = `
    <defs>
      <marker id="native-arrow-pos" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path class="arrow-pos" d="M 0 0 L 10 5 L 0 10 z" /></marker>
      <marker id="native-arrow-neg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path class="arrow-neg" d="M 0 0 L 10 5 L 0 10 z" /></marker>
    </defs>
    ${edgeMarkup}
    ${nodeMarkup}`;
  svg.setAttribute(
    'aria-label',
    i18n.t('emerge.now.graphAria', { n, edges: edges.length, topology: topologyText(edges) }),
  );
}

function renderNativeSpark(delta) {
  const element = $('#native-spark');
  if (!element) return;
  const max = Math.max(1, ...delta.map((value) => Math.abs(value)));
  const zeroY = 37;
  const maxHeight = 25;
  let bars = '';
  delta.forEach((value, index) => {
    const x = 4 + index * 15.7;
    if (value === 0) {
      bars += `<rect class="spark-zero" x="${x.toFixed(1)}" y="${zeroY - 1}" width="9" height="2" rx="1" />`;
      return;
    }
    const height = Math.max(1.6, (Math.abs(value) / max) * maxHeight);
    const y = value > 0 ? zeroY - height : zeroY;
    bars += `<rect class="spark-bar ${value > 0 ? 'pos' : 'neg'}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="9" height="${height.toFixed(1)}" rx="2" />`;
  });
  element.innerHTML = `<svg viewBox="0 0 320 74" preserveAspectRatio="none" aria-hidden="true"><line class="spark-base" x1="0" y1="${zeroY}" x2="320" y2="${zeroY}" />${bars}</svg>`;
  element.setAttribute('aria-label', i18n.t('emerge.now.sparkAria', { values: formatSequence(delta) }));
}

function renderNativeStage() {
  const entry = state.native.latest;
  if (!entry) return;
  const sweep = nativeIsSweep();
  const tier = entry.behavior.tier;
  const tierElement = $('#native-now-tier');
  if (tierElement) {
    tierElement.className = `tier-badge tier-${tier}`;
    tierElement.textContent = nativeTierLabel(tier);
  }
  const seedChip = $('#native-now-seed');
  if (seedChip) {
    seedChip.hidden = !sweep;
    seedChip.textContent = sweep ? nativeSeedsText(entry.seedCount) : '';
    if (sweep) seedChip.title = i18n.t('emerge.card.seedsTitle');
    else seedChip.removeAttribute('title');
  }
  const idElement = $('#native-now-id');
  if (idElement) idElement.textContent = `#${entry.id}`;
  const behaviorElement = $('#native-now-behavior');
  if (behaviorElement) behaviorElement.textContent = nativeBehaviorText(entry.behavior);
  const example = entry.examples[0];
  const metaElement = $('#native-now-meta');
  if (metaElement && example) {
    metaElement.textContent = i18n.t('emerge.now.meta', {
      n: example.n,
      edges: example.edges.length,
      gen: entry.generation,
      test: entry.firstTest,
    });
  }
  const deltaElement = $('#native-now-delta');
  if (deltaElement) deltaElement.innerHTML = nativeValuesHTML(entry.delta);
  const lElement = $('#native-now-L');
  if (lElement) lElement.innerHTML = nativeValuesHTML(entry.accumulated);
  const motifElement = $('#native-now-motif');
  if (motifElement) motifElement.innerHTML = nativeMotifHTML(entry.motif);
  const lineageElement = $('#native-lineage');
  if (lineageElement) lineageElement.textContent = nativeLineageText(entry);
  const countElement = $('#native-now-count');
  if (countElement) {
    countElement.textContent = sweep
      ? i18n.t('emerge.now.countSweep', { count: entry.testCount, seed: entry.firstSeed })
      : i18n.t('emerge.card.topologies', { count: entry.testCount });
  }
  renderNativeGraph(example);
  renderNativeSpark(entry.delta);
}

function renderNativeStats() {
  const run = state.native.run;
  if (!run) return;
  const stats = run.stats();
  const setText = (selector, value) => {
    const element = $(selector);
    if (element) element.textContent = String(value);
  };
  setText('#native-stat-classes', stats.classes);
  setText('#native-stat-tests', stats.tests);
  setText('#native-stat-frontier', stats.frontier);
  setText('#native-stat-reference', `${stats.referenceHits} / ${stats.referenceTotal}`);
  const referenceElement = $('#native-stat-reference');
  if (referenceElement) {
    referenceElement.title = i18n.t('emerge.stats.referenceTitle', { total: stats.referenceTotal });
    referenceElement.closest('.native-stat')?.setAttribute('title', referenceElement.title);
  }
  setText('#native-stat-novelty', stats.tests ? `${Math.round((stats.classes / stats.tests) * 100)}%` : '—');
  setText('#native-stat-generation', stats.maxGeneration);
  const sweep = stats.mode === 'sweep';
  const statsGrid = $('#native-stats');
  if (statsGrid) statsGrid.classList.toggle('is-sweep', sweep);
  $$('[data-native-sweep-only]').forEach((element) => {
    element.hidden = !sweep;
  });
  if (sweep) {
    setText('#native-stat-seeds', stats.seedsUsed);
    setText('#native-stat-current-seed', stats.currentSeed);
    const seedsTile = $('#native-stat-seeds')?.closest('.native-stat');
    if (seedsTile) {
      seedsTile.title = i18n.t('emerge.stats.seedsTitle', {
        quota: stats.quota ?? NATIVE_SWEEP_SEED_QUOTA,
        start: stats.startSeed,
      });
    }
  }
  const countBadge = $('#native-count-badge');
  if (countBadge) countBadge.textContent = String(stats.classes);
  const counts = {
    all: stats.classes,
    familiar: stats.familiar,
    composite: stats.composite,
    frontier: stats.frontier,
    reference: stats.referenceHits,
  };
  NATIVE_FILTERS.forEach((filter) => {
    const element = $(`[data-native-count="${filter}"]`);
    if (element) element.textContent = String(counts[filter] ?? 0);
    const button = $(`[data-native-filter="${filter}"]`);
    if (button) {
      const active = state.native.filter === filter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    }
  });
}

function renderNativeControls() {
  const run = state.native.run;
  if (!run) return;
  const sweep = run.mode === 'sweep';
  const toggle = $('#native-toggle-label');
  if (toggle) toggle.textContent = i18n.t(state.native.running ? 'emerge.controls.pause' : 'emerge.controls.resume');
  $$('[data-native-mode]').forEach((button) => {
    const active = button.dataset.nativeMode === run.mode;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const algorithm = $('#native-algorithm');
  if (algorithm) algorithm.textContent = i18n.t(sweep ? 'emerge.algorithm' : 'emerge.algorithmSingle');
  const modeNote = $('#native-mode-note');
  if (modeNote) {
    modeNote.textContent = i18n.t(sweep ? 'emerge.modeNote.sweep' : 'emerge.modeNote.single', {
      quota: run.quota ?? NATIVE_SWEEP_SEED_QUOTA,
    });
  }
  const seedLabel = $('#native-seed-label');
  if (seedLabel) seedLabel.textContent = i18n.t(sweep ? 'emerge.controls.baseSeed' : 'emerge.controls.seed');
  const seedInput = $('#native-seed');
  if (seedInput && document.activeElement !== seedInput) seedInput.value = String(run.seed);
  const paceSelect = $('#native-pace');
  if (paceSelect) paceSelect.value = state.native.pace;
  const sortSelect = $('#native-sort');
  if (sortSelect) sortSelect.value = state.native.sort;
}

function renderNativeFeed({ preserveScroll = false } = {}) {
  const feed = $('#native-feed');
  const run = state.native.run;
  if (!feed || !run) return;
  const scrollTop = preserveScroll ? feed.scrollTop : 0;
  const items = nativeSortClasses(run.classes.filter(nativeMatchesFilter));
  feed.innerHTML = items.map(nativeClassCardHTML).join('');
  if (preserveScroll) feed.scrollTop = scrollTop;
  const empty = $('#native-feed-empty');
  if (empty) empty.hidden = items.length > 0;
}

function renderNativeAll({ preserveFeedScroll = false } = {}) {
  if (!state.native.run) return;
  renderNativeControls();
  renderNativeStats();
  renderNativeStage();
  renderNativeFeed({ preserveScroll: preserveFeedScroll });
}

function updateNativeCard(entry) {
  const feed = $('#native-feed');
  if (!feed) return;
  const existing = feed.querySelector(`[data-class-id="${entry.id}"]`);
  if (!existing) return;
  const template = document.createElement('template');
  template.innerHTML = nativeClassCardHTML(entry).trim();
  const fresh = template.content.firstElementChild;
  if (fresh) existing.replaceWith(fresh);
}

function reorderNativeFeed() {
  const feed = $('#native-feed');
  const run = state.native.run;
  if (!feed || !run) return;
  const order = new Map(nativeSortClasses(run.classes).map((entry, index) => [entry.id, index]));
  const nodes = Array.from(feed.children);
  nodes.sort((a, b) => {
    const ai = order.get(Number(a.dataset.classId)) ?? Number.MAX_SAFE_INTEGER;
    const bi = order.get(Number(b.dataset.classId)) ?? Number.MAX_SAFE_INTEGER;
    return ai - bi;
  });
  nodes.forEach((node) => feed.appendChild(node));
}

function syncNativeFeedAfterBirth(entry, previous) {
  const feed = $('#native-feed');
  const run = state.native.run;
  if (!feed || !run) return;

  if (previous && previous.id !== entry.id) updateNativeCard(previous);
  run.changedIds.forEach((id) => {
    if (id === entry.id || (previous && id === previous.id)) return;
    const changed = run.classes[id - 1];
    if (changed) updateNativeCard(changed);
  });

  if (nativeMatchesFilter(entry)) {
    const template = document.createElement('template');
    template.innerHTML = nativeClassCardHTML(entry).trim();
    const node = template.content.firstElementChild;
    if (node) {
      if (state.native.sort === 'newest') feed.prepend(node);
      else feed.appendChild(node);
    }
    const empty = $('#native-feed-empty');
    if (empty) empty.hidden = true;
  }
  if (state.native.sort === 'largest') reorderNativeFeed();
}

function clearNativeTimer() {
  if (state.native.timer !== null) {
    clearInterval(state.native.timer);
    state.native.timer = null;
  }
}

function scheduleNativeTimer() {
  clearNativeTimer();
  if (!state.native.running || !state.native.run) return;
  const ms = NATIVE_PACE_MS[state.native.pace] ?? NATIVE_PACE_MS[NATIVE_PACE_DEFAULT];
  state.native.timer = setInterval(nativeTick, ms);
}

function nativeTick() {
  const run = state.native.run;
  if (!run || !state.native.running) return;
  const previous = state.native.latest;
  const entry = run.nextClass();
  if (!entry) {
    renderNativeStats();
    return;
  }
  state.native.latest = entry;
  state.native.bornInView = entry.id;
  state.native.ticks += 1;
  syncNativeFeedAfterBirth(entry, previous);
  renderNativeStats();
  renderNativeStage();
}

function setNativeRunning(flag) {
  state.native.running = Boolean(flag);
  if (state.native.running) scheduleNativeTimer();
  else clearNativeTimer();
  renderNativeControls();
}

function startNativeRun({ seed, pace, mode = state.native.mode, updateUrl = false }) {
  clearNativeTimer();
  const nextMode = NATIVE_MODES.includes(mode) ? mode : NATIVE_MODE_DEFAULT;
  const run =
    nextMode === 'sweep' ? new NativeEmergenceSweep({ seed, quota: NATIVE_SWEEP_SEED_QUOTA }) : new NativeEmergenceRun({ seed });
  state.native.run = run;
  state.native.mode = run.mode;
  state.native.running = true;
  state.native.pace = NATIVE_PACE_MS[pace] ? pace : NATIVE_PACE_DEFAULT;
  state.native.filter = 'all';
  state.native.sort = 'newest';
  state.native.ticks = 0;
  state.native.bornInView = null;
  state.native.latest = run.classes[run.classes.length - 1] ?? null;
  const seedInput = $('#native-seed');
  if (seedInput) seedInput.value = String(run.seed);
  const sortSelect = $('#native-sort');
  if (sortSelect) sortSelect.value = 'newest';
  if (updateUrl) updateNativeHash(run, state.native.pace);
  renderNativeAll();
  scheduleNativeTimer();
}

function applyNativeSeedInput() {
  const raw = $('#native-seed')?.value ?? '';
  const seed = normalizeSeed(raw, NATIVE_DEFAULT_SEED);
  const mode = state.native.run?.mode ?? state.native.mode;
  startNativeRun({ seed, pace: state.native.pace, mode, updateUrl: true });
  showToast(i18n.t(mode === 'sweep' ? 'emerge.toast.sweepSeedStarted' : 'emerge.toast.seedStarted', { seed }));
}

function switchNativeMode(mode) {
  if (!NATIVE_MODES.includes(mode) || mode === state.native.run?.mode) return;
  const seed = state.native.run?.seed ?? NATIVE_DEFAULT_SEED;
  startNativeRun({ seed, pace: state.native.pace, mode, updateUrl: true });
  showToast(i18n.t(mode === 'sweep' ? 'emerge.toast.modeSweep' : 'emerge.toast.modeSingle', { seed }));
}

function openNativeExample(classId, exampleIndex = 0) {
  const run = state.native.run;
  const entry = run?.classes[classId - 1];
  const example = entry?.examples[exampleIndex] ?? entry?.examples[0];
  if (!example) return;
  state.mode = 'network';
  const seed = normalizeSeed(entry.firstSeed ?? run.seed, state.network.seed);
  const controls = readControls();
  state.network.seed = seed;
  state.network.n = example.n;
  state.network.m = example.edges.length;
  state.network.customEdges = { n: example.n, edges: example.edges.map((edge) => edge.slice()) };
  state.network.impulse = 1;
  $('#seed').value = String(seed);
  $('#custom-edges').value = serializeEdges(example.edges);
  initNetworkFromParams(
    {
      seed,
      n: controls.n,
      m: controls.m,
      impulse: 1,
      customEdges: { n: example.n, edges: example.edges },
    },
    { updateUrl: true },
  );
  state.network.n = example.n;
  state.network.m = example.edges.length;
  applyModeUI();
  syncControlsToMode();
  updateHash();
  renderAll();
  setStructureFeedback(i18n.t('structure.ok', { n: example.n, m: example.edges.length }));
  showToast(i18n.t('toast.loaded'));
  document.getElementById('lab')?.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
}

function downloadTextFile(filename, text, mime) {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function buildNativeMarkdown() {
  const run = state.native.run;
  if (!run) return '';
  const stats = run.stats();
  const sweep = run.mode === 'sweep';
  const lines = [];
  lines.push(`# ΔL Emergence Lab — ${i18n.t(sweep ? 'emerge.export.sweepTitle' : 'emerge.export.mdTitle')}`);
  lines.push('');
  lines.push(
    i18n.t(sweep ? 'emerge.export.sweepIntro' : 'emerge.export.mdIntro', {
      seed: run.seed,
      seeds: stats.seedsUsed,
      classes: stats.classes,
      tests: stats.tests,
      hits: stats.referenceHits,
      total: stats.referenceTotal,
    }),
  );
  lines.push('');
  lines.push(`> ${i18n.t('emerge.disclaimerTitle')}: ${i18n.t('emerge.disclaimer')}`);
  lines.push('');
  const sorted = run.classes.slice().sort((a, b) => b.testCount - a.testCount || a.id - b.id);
  for (const entry of sorted) {
    lines.push(
      `## ${i18n.t('emerge.export.classHeading', {
        id: entry.id,
        count: entry.testCount,
      })}${entry.referenceId !== null ? ` · ${i18n.t('emerge.card.ref', { id: entry.referenceId })}` : ''}`,
    );
    lines.push('');
    lines.push(`* ${i18n.t('emerge.card.delta')}: \`${formatSequence(entry.delta)}\``);
    lines.push(`* ${i18n.t('emerge.card.L')}: \`${formatSequence(entry.accumulated)}\``);
    lines.push(`* ${i18n.t('emerge.export.motif')}: \`${formatMotif(entry.motif)}\``);
    lines.push(`* ${i18n.t('emerge.export.behavior')}: ${nativeBehaviorText(entry.behavior)} (${nativeTierLabel(entry.behavior.tier)})`);
    lines.push(`* ${i18n.t('emerge.export.origin')}: ${nativeLineageText(entry)}`);
    if (sweep) {
      lines.push(`* ${i18n.t('emerge.export.seed')}: \`${entry.firstSeed}\` · ${nativeSeedsText(entry.seedCount)}`);
    }
    lines.push(`* ${i18n.t('emerge.card.examples')}:`);
    lines.push('');
    entry.examples.forEach((example) => {
      lines.push(`  * \`${topologyText(example.edges)}\``);
    });
    lines.push('');
  }
  return lines.join('\n');
}

function exportNativeMarkdown() {
  const run = state.native.run;
  if (!run) return;
  const prefix = run.mode === 'sweep' ? 'delta_l_native_sweep' : 'delta_l_native_run';
  downloadTextFile(`${prefix}_${run.seed}.md`, buildNativeMarkdown(), 'text/markdown');
  showToast(i18n.t('emerge.toast.mdExported'));
}

function exportNativeJson() {
  const run = state.native.run;
  if (!run) return;
  const payload = run.toJSON({ generatedAt: new Date().toISOString(), pace: state.native.pace });
  const prefix = run.mode === 'sweep' ? 'delta_l_native_sweep' : 'delta_l_native_run';
  downloadTextFile(`${prefix}_${run.seed}.json`, `${JSON.stringify(payload, null, 2)}\n`, 'application/json');
  showToast(i18n.t('emerge.toast.jsonExported'));
}

function setupEmerge() {
  const hash = nativeHashParams();
  const mode = nativeModeFromHash(hash);
  const seed = hash?.has('seed') ? normalizeSeed(hash.get('seed'), NATIVE_DEFAULT_SEED) : NATIVE_DEFAULT_SEED;
  const pace = hash && NATIVE_PACE_MS[hash.get('pace')] ? hash.get('pace') : NATIVE_PACE_DEFAULT;

  $('#btn-native-toggle')?.addEventListener('click', () => setNativeRunning(!state.native.running));
  $('#btn-native-restart')?.addEventListener('click', () => {
    const run = state.native.run;
    const currentMode = run?.mode ?? mode;
    startNativeRun({ seed: run?.seed ?? NATIVE_DEFAULT_SEED, pace: state.native.pace, mode: currentMode, updateUrl: true });
    showToast(i18n.t(currentMode === 'sweep' ? 'emerge.toast.sweepRestarted' : 'emerge.toast.restarted'));
  });
  $('#btn-native-new')?.addEventListener('click', () => {
    const nextSeed = (randomSeed() % 900000000) + 100000000;
    const currentMode = state.native.run?.mode ?? mode;
    startNativeRun({ seed: nextSeed, pace: state.native.pace, mode: currentMode, updateUrl: true });
    showToast(i18n.t(currentMode === 'sweep' ? 'emerge.toast.sweepNew' : 'emerge.toast.newRun', { seed: nextSeed }));
  });
  $('#native-mode')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-native-mode]');
    if (button) switchNativeMode(button.dataset.nativeMode);
  });
  $('#btn-native-seed')?.addEventListener('click', applyNativeSeedInput);
  $('#native-seed')?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      applyNativeSeedInput();
    }
  });
  $('#native-pace')?.addEventListener('change', (event) => {
    const nextPace = event.target.value;
    state.native.pace = NATIVE_PACE_MS[nextPace] ? nextPace : NATIVE_PACE_DEFAULT;
    scheduleNativeTimer();
    const run = state.native.run;
    if (run) updateNativeHash(run, state.native.pace);
  });
  $('#native-sort')?.addEventListener('change', (event) => {
    const nextSort = ['newest', 'oldest', 'largest'].includes(event.target.value) ? event.target.value : 'newest';
    state.native.sort = nextSort;
    renderNativeFeed({ preserveScroll: false });
  });
  $('#native-filters')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-native-filter]');
    if (!button) return;
    const nextFilter = button.dataset.nativeFilter;
    if (!NATIVE_FILTERS.includes(nextFilter)) return;
    state.native.filter = nextFilter;
    renderNativeStats();
    renderNativeFeed({ preserveScroll: false });
  });
  $('#btn-native-copy')?.addEventListener('click', async () => {
    const run = state.native.run;
    if (!run) return;
    const ok = await copyText(nativeShareUrl(run, state.native.pace));
    showToast(i18n.t(ok ? 'emerge.toast.linkCopied' : 'emerge.toast.linkFailed'));
  });
  $('#btn-native-md')?.addEventListener('click', exportNativeMarkdown);
  $('#btn-native-json')?.addEventListener('click', exportNativeJson);
  $('#native-open-lab')?.addEventListener('click', () => {
    const entry = state.native.latest;
    if (entry) openNativeExample(entry.id, 0);
  });
  $('#native-feed')?.addEventListener('click', (event) => {
    const exampleButton = event.target.closest('[data-native-example-index]');
    if (exampleButton) {
      const card = exampleButton.closest('[data-class-id]');
      if (card) openNativeExample(Number(card.dataset.classId), Number(exampleButton.dataset.nativeExampleIndex));
      return;
    }
    const openButton = event.target.closest('[data-native-open-class]');
    if (openButton) openNativeExample(Number(openButton.dataset.nativeOpenClass), 0);
  });

  // Keep the address bar in step with the run, except while a #lab?/#atlas/#docs
  // style hash (or any other anchor) is what the visitor arrived on.
  const canWriteHash = !location.hash || location.hash.startsWith('#emerge');
  startNativeRun({ seed, pace, mode, updateUrl: canWriteHash });
}

/* ================================================================== */
/* Laboratory — engine setup                                           */
/* ================================================================== */

function parseHashParams() {
  const raw = location.hash.replace(/^#/, '');
  if (!raw.startsWith('lab?')) return null;
  return new URLSearchParams(raw.slice(raw.indexOf('?') + 1));
}

function updateHash() {
  const params = new URLSearchParams();
  params.set('mode', state.mode);
  if (state.mode === 'network') {
    params.set('n', String(state.network.n));
    params.set('m', String(state.network.m));
    params.set('seed', String(state.network.seed));
    if (state.network.customEdges) {
      params.set('custom', serializeEdges(state.network.customEdges.edges));
    }
  } else {
    params.set('c', String(state.v8d.chains));
    params.set('len', String(state.v8d.length));
    params.set('wI', String(state.v8d.wI));
    params.set('chi', String(state.v8d.chi));
    params.set('eta', state.v8d.eta ? '1' : '0');
    params.set('seed', String(state.v8d.seed));
  }
  params.set('speed', String(state.speed));
  const url = `${location.pathname}${location.search}#lab?${params.toString()}`;
  try {
    history.replaceState(null, '', url);
  } catch {
    /* file:// or sandboxed contexts can reject replaceState */
  }
}

function shareUrl() {
  const params = new URLSearchParams();
  params.set('mode', state.mode);
  if (state.mode === 'network') {
    params.set('n', String(state.network.n));
    params.set('m', String(state.network.m));
    params.set('seed', String(state.network.seed));
    if (state.network.customEdges) params.set('custom', serializeEdges(state.network.customEdges.edges));
  } else {
    params.set('c', String(state.v8d.chains));
    params.set('len', String(state.v8d.length));
    params.set('wI', String(state.v8d.wI));
    params.set('chi', String(state.v8d.chi));
    params.set('eta', state.v8d.eta ? '1' : '0');
    params.set('seed', String(state.v8d.seed));
  }
  params.set('speed', String(state.speed));
  return `${location.origin}${location.pathname}${location.search}#lab?${params.toString()}`;
}

async function copyShareLink() {
  const url = shareUrl();
  try {
    await navigator.clipboard.writeText(url);
    showToast(i18n.t('toast.linkCopied'));
    return;
  } catch {
    /* fall through to legacy copy */
  }
  try {
    const area = document.createElement('textarea');
    area.value = url;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(i18n.t(ok ? 'toast.linkCopied' : 'toast.linkFailed'));
  } catch {
    showToast(i18n.t('toast.linkFailed'));
  }
}

function initNetworkFromParams(
  { seed, n, m, impulse = 1, customEdges = null },
  { updateUrl = false } = {},
) {
  const safeSeed = normalizeSeed(seed, 20260826);
  const safeN = clampInt(n, 3, 8);
  const safeM = clampInt(m, 2, 12);
  let engine;
  if (customEdges) {
    engine = new NetworkEngine({
      n: customEdges.n,
      edges: customEdges.edges,
      impulse,
      seed: safeSeed,
      source: 'custom',
    });
  } else {
    const generated = generateGraph({ seed: safeSeed, n: safeN, m: safeM, impulse });
    engine = new NetworkEngine({
      n: generated.n,
      edges: generated.edges,
      impulse,
      seed: safeSeed,
      source: 'generated',
    });
  }
  const preset = customEdges
    ? (NETWORK_PRESETS.find((item) => serializeEdges(item.edges) === serializeEdges(customEdges.edges))?.id ?? null)
    : null;
  const analysis = engine.analyze(DEFAULT_ANALYSIS_STEPS);
  const classification = classifyNetwork(analysis);

  state.network = {
    ...state.network,
    engine,
    analysis,
    classification,
    seed: safeSeed,
    n: customEdges ? customEdges.n : safeN,
    m: customEdges ? customEdges.edges.length : safeM,
    impulse,
    customEdges: customEdges ? { n: customEdges.n, edges: customEdges.edges.map((e) => e.slice()) } : null,
    presetId: preset,
    source: engine.source,
    selectedNode: null,
  };

  state.running = false;
  state.preview = null;
  state.accumulator = 0;
  $('#preview-banner').hidden = true;

  if (state.graphView) {
    state.graphView.setEngine(engine, { fit: true });
    state.graphView.setSelectedNode(null);
  }
  if (updateUrl) updateHash();
}

function initV8D({ seed, chains, length, wI, chi, eta }, { updateUrl = false } = {}) {
  const baseSeed = normalizeSeed(seed, 20260826);
  const safeChains = clampInt(chains, 3, 6);
  const safeLength = clampInt(length, 6, 12);
  const safeWI = [-1, 0, 1, 2].includes(Number(wI)) ? Number(wI) : 1;
  const safeChi = [-1, 0, 1].includes(Number(chi)) ? Number(chi) : 0;
  const safeEta = eta ? 1 : 0;

  const rich = findRichV8DSeed({
    baseSeed,
    tries: 24,
    chains: safeChains,
    length: safeLength,
    wI: safeWI,
    chi: safeChi,
    eta: safeEta,
  });
  const actualSeed = rich?.seed ?? baseSeed;
  const engine = new V8DEngine({
    seed: actualSeed,
    chains: safeChains,
    length: safeLength,
    wI: safeWI,
    chi: safeChi,
    eta: safeEta,
  });

  state.v8d = {
    engine,
    seed: actualSeed,
    chains: safeChains,
    length: safeLength,
    wI: safeWI,
    chi: safeChi,
    eta: safeEta,
    selected: null,
    analysis: engine.analyze(),
  };

  state.running = false;
  state.preview = null;
  state.accumulator = 0;
  $('#preview-banner').hidden = true;

  if (state.frameView) {
    state.frameView.setEngine(engine);
    state.frameView.setSelected(null);
  }
  if (updateUrl) updateHash();
}

/* ================================================================== */
/* Laboratory — controls                                               */
/* ================================================================== */

function readControls() {
  const number = (selector, fallback) => {
    const value = Number($(selector)?.value);
    return Number.isFinite(value) ? value : fallback;
  };
  return {
    seed: normalizeSeed($('#seed')?.value, 20260826),
    n: clampInt(number('#param-nodes', 6), 3, 8),
    m: clampInt(number('#param-edges', 9), 2, 12),
    chains: clampInt(number('#param-chains', 6), 3, 6),
    length: clampInt(number('#param-length', 10), 6, 12),
    wI: number('#param-wi', 1),
    chi: number('#param-chi', 0),
    eta: $('#param-eta')?.checked ? 1 : 0,
    speed: clamp(number('#speed', 4), 0.5, 16),
  };
}

function syncRangeOutputs() {
  $('#nodes-value').textContent = $('#param-nodes').value;
  $('#edges-value').textContent = $('#param-edges').value;
  $('#chains-value').textContent = $('#param-chains').value;
  $('#length-value').textContent = $('#param-length').value;
  $('#speed-value').textContent = `${Number($('#speed').value).toFixed(1)}×`;
}

function syncControlsToMode() {
  if (state.mode === 'network') {
    $('#seed').value = state.network.seed;
    // When a curated or hand-written structure is loaded, the node/edge sliders
    // keep describing the random generator instead of the loaded structure.
    if (state.network.source === 'generated' || !state.network.customEdges) {
      $('#param-nodes').value = clampInt(state.network.n, 3, 8);
      $('#param-edges').value = clampInt(state.network.m, 2, 12);
    }
  } else {
    $('#seed').value = state.v8d.seed;
    $('#param-chains').value = clampInt(state.v8d.chains, 3, 6);
    $('#param-length').value = clampInt(state.v8d.length, 6, 12);
    $('#param-wi').value = String(state.v8d.wI);
    $('#param-chi').value = String(state.v8d.chi);
    $('#param-eta').checked = Boolean(state.v8d.eta);
  }
  syncRangeOutputs();
}

function applyModeUI() {
  const isNetwork = state.mode === 'network';
  $('#lab-graph-canvas').hidden = !isNetwork;
  $('#lab-frame-canvas').hidden = isNetwork;
  $$('[data-mode-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.modePanel !== state.mode;
  });
  $$('[data-mode]').forEach((button) => {
    const active = button.dataset.mode === state.mode;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  applyModeLabels();
}

function applyModeLabels() {
  const isNetwork = state.mode === 'network';
  $('#mode-badge').textContent = i18n.t(isNetwork ? 'lab.modeBadgeNetwork' : 'lab.modeBadgeV8D');
  $('#stage-mode-label').textContent = i18n.t(isNetwork ? 'lab.stageModeNetwork' : 'lab.stageModeV8D');
  const nodesLabel = $('#hud-nodes')?.previousElementSibling;
  const edgesLabel = $('#hud-edges')?.previousElementSibling;
  const extraLabel = $('#hud-extra-label');
  if (nodesLabel) nodesLabel.textContent = i18n.t(isNetwork ? 'lab.hudNodes' : 'lab.hudChains');
  if (edgesLabel) edgesLabel.textContent = i18n.t(isNetwork ? 'lab.hudEdges' : 'lab.hudFrames');
  if (extraLabel) extraLabel.textContent = i18n.t(isNetwork ? 'lab.hudExtraNetwork' : 'lab.hudExtraV8D');
  const hint = $('#stage-hint .mono');
  if (hint) hint.textContent = i18n.t(isNetwork ? 'lab.stageHint' : 'lab.stageHintV8D');
  const resetView = $('#btn-view-reset');
  if (resetView) resetView.hidden = isNetwork;
  $('#btn-zoom-in').setAttribute('aria-label', 'Zoom in');
  $('#btn-zoom-out').setAttribute('aria-label', 'Zoom out');
}

function updatePlayButton() {
  const label = i18n.t(state.running ? 'lab.pause' : 'lab.start');
  const labelElement = $('#play-label');
  if (labelElement) labelElement.textContent = label;
  const icon = $('#play-icon');
  if (icon) icon.textContent = state.running ? '⏸' : '▶';
  const button = $('#btn-play');
  if (button) {
    button.classList.toggle('is-running', state.running);
    button.setAttribute('aria-label', label);
  }
  $('#run-dot')?.classList.toggle('is-on', state.running);
}

function setRunning(flag) {
  if (flag) {
    if (state.mode === 'network' && !state.network.engine) return;
    if (state.mode === 'v8d' && !state.v8d.engine) return;
    if (state.preview !== null) exitPreview(true);
    state.accumulator = 0;
  }
  state.running = Boolean(flag);
  updatePlayButton();
  renderHud();
}

function enterPreview(step) {
  const engine = activeEngine();
  if (!engine) return;
  state.running = false;
  state.preview = step;
  updatePlayButton();
  const snapshot = engine.getSnapshot(step);
  const banner = $('#preview-banner');
  banner.hidden = false;
  $('#preview-label').textContent = i18n.t('lab.previewLabel', {
    step: snapshot.step,
    total: engine.t,
  });
  if (state.mode === 'network') state.graphView.setSnapshot(snapshot);
  else state.frameView.setSnapshot(snapshot);
  renderHud();
  renderTimeline();
  renderInspector();
  renderSelection();
}

function exitPreview(render = true) {
  if (state.preview === null) return;
  state.preview = null;
  $('#preview-banner').hidden = true;
  if (state.mode === 'network') state.graphView.setSnapshot(null);
  else state.frameView.setSnapshot(null);
  if (render) {
    renderHud();
    renderTimeline();
    renderInspector();
    renderSelection();
  }
}

function activeEngine() {
  return state.mode === 'network' ? state.network.engine : state.v8d.engine;
}

function manualStep() {
  if (!activeEngine()) return;
  if (state.running) {
    state.running = false;
    updatePlayButton();
  }
  if (state.preview !== null) exitPreview(false);
  doStep();
}

function doStep() {
  if (state.mode === 'network') {
    const network = state.network;
    if (!network.engine) return;
    const snapshot = network.engine.step();
    state.graphView.onStep(snapshot);
    network.analysis = network.engine.analyze(DEFAULT_ANALYSIS_STEPS);
    network.classification = classifyNetwork(network.analysis);
  } else {
    const v8d = state.v8d;
    if (!v8d.engine) return;
    const snapshot = v8d.engine.step();
    state.frameView.onStep(snapshot);
    v8d.analysis = v8d.engine.analyze();
  }
  state.preview = null;
  $('#preview-banner').hidden = true;
  renderHud();
  renderTimeline();
  renderInspector();
  renderSelection();
  if (state.mode === 'network') markGuide('step');
}

function resetExperiment({ silent = false } = {}) {
  if (!activeEngine()) return;
  state.running = false;
  state.preview = null;
  state.accumulator = 0;
  $('#preview-banner').hidden = true;
  if (state.mode === 'network') {
    const network = state.network;
    network.engine.reset();
    network.selectedNode = null;
    network.analysis = network.engine.analyze(DEFAULT_ANALYSIS_STEPS);
    network.classification = classifyNetwork(network.analysis);
    state.graphView.setEngine(network.engine, { fit: false });
    state.graphView.setSelectedNode(null);
  } else {
    const v8d = state.v8d;
    v8d.engine.reset();
    v8d.selected = null;
    v8d.analysis = v8d.engine.analyze();
    state.frameView.setEngine(v8d.engine);
    state.frameView.setSelected(null);
  }
  hideTooltip();
  renderAll();
  if (!silent) showToast(i18n.t('toast.reset'));
}

function applyParamsFromControls({ silent = false } = {}) {
  const controls = readControls();
  state.speed = controls.speed;
  if (state.preview !== null) {
    state.preview = null;
    state.graphView.setSnapshot(null);
    state.frameView.setSnapshot(null);
    $('#preview-banner').hidden = true;
  }
  if (state.mode === 'network') {
    state.network.n = controls.n;
    state.network.m = controls.m;
    state.network.customEdges = null;
    $('#custom-edges').value = '';
    clearStructureFeedback();
    $('#generator-details').open = true;
    initNetworkFromParams({
      seed: controls.seed,
      n: controls.n,
      m: controls.m,
      impulse: 1,
      customEdges: null,
    });
  } else {
    initV8D({
      seed: controls.seed,
      chains: controls.chains,
      length: controls.length,
      wI: controls.wI,
      chi: controls.chi,
      eta: controls.eta,
    });
  }
  syncControlsToMode();
  updateHash();
  renderAll();
  if (!silent) showToast(i18n.t(state.mode === 'network' ? 'toast.generated' : 'toast.paramsApplied'));
}

function randomizeExperiment() {
  const seed = randomSeed();
  const controls = readControls();
  state.speed = controls.speed;
  if (state.mode === 'network') {
    state.network.customEdges = null;
    $('#custom-edges').value = '';
    clearStructureFeedback();
    initNetworkFromParams({
      seed,
      n: controls.n,
      m: controls.m,
      impulse: 1,
      customEdges: null,
    });
  } else {
    initV8D({
      seed,
      chains: controls.chains,
      length: controls.length,
      wI: controls.wI,
      chi: controls.chi,
      eta: controls.eta,
    });
  }
  syncControlsToMode();
  updateHash();
  renderAll();
  showToast(i18n.t('toast.randomized'));
}

function setMode(mode, { fromInit = false } = {}) {
  if (mode !== 'network' && mode !== 'v8d') return;
  if (state.mode === mode && !fromInit) {
    applyModeUI();
    return;
  }
  state.running = false;
  state.preview = null;
  state.accumulator = 0;
  $('#preview-banner').hidden = true;
  state.mode = mode;
  applyModeUI();

  if (mode === 'v8d' && !state.v8d.engine) {
    const controls = readControls();
    initV8D({
      seed: state.v8d.seed,
      chains: controls.chains,
      length: controls.length,
      wI: controls.wI,
      chi: controls.chi,
      eta: controls.eta,
    });
  } else if (mode === 'network' && !state.network.engine) {
    const controls = readControls();
    initNetworkFromParams({
      seed: controls.seed,
      n: controls.n,
      m: controls.m,
      impulse: 1,
    });
  }
  if (state.graphView) state.graphView.setSnapshot(null);
  if (state.frameView) state.frameView.setSnapshot(null);
  hideTooltip();
  syncControlsToMode();
  applyModeUI();
  updatePlayButton();
  renderAll();
  if (!fromInit) updateHash();

  requestAnimationFrame(() => {
    if (mode === 'network') state.graphView.resize({ fit: true });
    else {
      state.frameView.resizeNow();
      state.frameView.fit();
    }
  });
}

/* ================================================================== */
/* Laboratory — structure editor                                       */
/* ================================================================== */

function setStructureFeedback(message, error = false) {
  const element = $('#structure-feedback');
  if (!element) return;
  element.textContent = message;
  element.classList.toggle('is-error', error);
  element.classList.toggle('is-ok', !error && Boolean(message));
  clearTimeout(feedbackTimer);
  if (message) {
    feedbackTimer = setTimeout(() => {
      if (element.classList.contains('is-ok')) {
        element.textContent = '';
        element.classList.remove('is-ok');
      }
    }, 5000);
  }
}

function clearStructureFeedback() {
  clearTimeout(feedbackTimer);
  const element = $('#structure-feedback');
  if (!element) return;
  element.textContent = '';
  element.classList.remove('is-error', 'is-ok');
}

function applyCustomStructure() {
  const textarea = $('#custom-edges');
  try {
    const parsed = parseEdgeDSL(textarea.value);
    if (state.mode !== 'network') setMode('network');
    const controls = readControls();
    state.network.n = parsed.n;
    state.network.m = parsed.edges.length;
    state.network.customEdges = { n: parsed.n, edges: parsed.edges };
    initNetworkFromParams({
      seed: controls.seed,
      n: state.network.n,
      m: state.network.m,
      impulse: 1,
      customEdges: parsed,
    });
    syncControlsToMode();
    updateHash();
    renderAll();
    setStructureFeedback(i18n.t('structure.ok', { n: parsed.n, m: parsed.edges.length }));
    showToast(i18n.t('toast.structureApplied'));
  } catch (error) {
    const message = String(error?.message ?? error);
    let text;
    if (message === 'EMPTY') text = i18n.t('structure.error.empty');
    else if (message === 'UNREACHABLE') text = i18n.t('structure.error.unreachable');
    else if (message === 'NODE_RANGE') text = i18n.t('structure.error.nodeRange');
    else if (message === 'TOO_MANY_NODES') text = i18n.t('structure.error.tooManyNodes');
    else if (message.startsWith('TOKEN:')) {
      text = i18n.t('structure.error.token', { token: message.slice(6) });
    } else text = message;
    setStructureFeedback(text, true);
  }
}

/* ================================================================== */
/* Laboratory — curated examples and guide actions                     */
/* ================================================================== */

function renderPresetChips() {
  const wrap = $('#preset-chips');
  if (!wrap) return;
  wrap.innerHTML = '';
  NETWORK_PRESETS.forEach((preset) => {
    const active = state.network.presetId === preset.id;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `preset-chip${active ? ' is-active' : ''}`;
    button.dataset.preset = preset.id;
    button.setAttribute('aria-pressed', String(active));
    if (active) button.title = i18n.t('preset.active');
    const name = document.createElement('span');
    name.className = 'preset-name';
    name.textContent = i18n.t(preset.nameKey);
    const flow = document.createElement('span');
    flow.className = 'preset-flow mono';
    flow.textContent = i18n.t(preset.flowKey);
    button.append(name, flow);
    wrap.appendChild(button);
  });
  const note = $('#preset-note');
  if (note) {
    const active = NETWORK_PRESETS.find((preset) => preset.id === state.network.presetId);
    note.hidden = !active;
    note.textContent = active ? i18n.t(active.descKey) : '';
  }
}

/**
 * Load one of the curated examples into the network laboratory.
 * `run` starts the simulation immediately (used by the guide's oscillator action).
 */
function playPreset(id, { run = false, fromGuide = false } = {}) {
  const preset = NETWORK_PRESETS.find((item) => item.id === id);
  if (!preset) return;
  const wasNetwork = state.mode === 'network';
  const controls = readControls();
  state.speed = controls.speed;
  if (!wasNetwork) {
    state.mode = 'network';
    state.running = false;
    state.preview = null;
    state.accumulator = 0;
    $('#preview-banner').hidden = true;
    if (state.frameView) state.frameView.setSnapshot(null);
    applyModeUI();
  }
  clearStructureFeedback();
  $('#custom-edges').value = serializeEdges(preset.edges);
  initNetworkFromParams({
    seed: normalizeSeed($('#seed').value, 20260826),
    n: preset.n,
    m: preset.edges.length,
    impulse: 1,
    customEdges: { n: preset.n, edges: preset.edges },
  });
  syncControlsToMode();
  applyModeUI();
  updateHash();
  renderAll();
  if (!wasNetwork) {
    requestAnimationFrame(() => state.graphView.resize({ fit: true }));
  }
  const name = i18n.t(preset.nameKey);
  if (preset.id === 'oscillator') markGuide('preset');
  if (run) setRunning(true);
  showToast(
    i18n.t(fromGuide && preset.id === 'oscillator' ? 'toast.presetRun' : 'toast.presetApplied', { name }),
  );
}

function selectNetworkNode(node) {
  const network = state.network;
  const engine = network.engine;
  if (!engine || !Number.isInteger(node) || node < 0 || node >= engine.n) return;
  network.selectedNode = node;
  state.graphView.setSelectedNode(node);
  renderSelection();
  markGuide('inspect');
}

function runGuideAction(action) {
  if (action === 'step') {
    if (state.mode !== 'network') setMode('network');
    manualStep();
    markGuide('step');
  } else if (action === 'inspect') {
    if (state.mode !== 'network') setMode('network');
    const engine = state.network.engine;
    if (engine) selectNetworkNode(engine.n - 1);
  } else if (action === 'preset') {
    playPreset('oscillator', { run: true, fromGuide: true });
  }
}

/* ================================================================== */
/* Laboratory — rendering                                              */
/* ================================================================== */

function renderAll() {
  applyModeLabels();
  updatePlayButton();
  renderHud();
  renderTimeline();
  renderInspector();
  renderSelection();
  renderPresetChips();
  renderGuide();
}

function effectiveNetworkSnapshot() {
  const network = state.network;
  if (!network.engine) return null;
  if (state.preview !== null) return network.engine.getSnapshot(state.preview);
  return network.engine.lastStep;
}

function effectiveV8DSnapshot() {
  const v8d = state.v8d;
  if (!v8d.engine) return null;
  if (state.preview !== null) return v8d.engine.getSnapshot(state.preview);
  return v8d.engine.last;
}

function currentStatusKey() {
  if (state.preview !== null) return 'status.preview';
  if (state.running) return 'status.running';
  if (state.mode === 'network') {
    const network = state.network;
    const snapshot = network.engine?.lastStep;
    const silent = snapshot && network.engine.t > 0 && snapshot.delta.every((x) => x === 0);
    if (silent) return 'status.quiescent';
    return network.engine?.t > 0 ? 'status.paused' : 'status.ready';
  }
  const v8d = state.v8d;
  if (v8d.engine?.t > 0 && (v8d.engine.cyclePeriod || 0) > 0) {
    return state.running ? 'status.running' : 'status.paused';
  }
  return v8d.engine?.t > 0 ? 'status.paused' : 'status.ready';
}

function renderHud() {
  const stepEl = $('#hud-step');
  const periodEl = $('#hud-period');
  const extraEl = $('#hud-extra');
  const statusEl = $('#hud-status');
  if (!stepEl) return;

  if (state.mode === 'network') {
    const network = state.network;
    const engine = network.engine;
    if (!engine) return;
    stepEl.textContent = String(state.preview !== null ? state.preview : engine.t);
    $('#hud-nodes').textContent = String(engine.n);
    $('#hud-edges').textContent = String(engine.edges.length);
    const outputPeriod = network.analysis?.period ?? 0;
    periodEl.textContent = outputPeriod ? String(outputPeriod) : '—';
    extraEl.textContent = String(engine.crossings?.length ?? 0);
  } else {
    const v8d = state.v8d;
    const engine = v8d.engine;
    if (!engine) return;
    const snapshot = effectiveV8DSnapshot();
    stepEl.textContent = String(state.preview !== null ? state.preview : engine.t);
    $('#hud-nodes').textContent = String(engine.params.chains);
    $('#hud-edges').textContent = String(engine.params.chains * engine.params.length);
    periodEl.textContent = engine.cyclePeriod ? String(engine.cyclePeriod) : '—';
    extraEl.textContent = String(snapshot?.intersectionPoints?.length ?? 0);
  }
  const statusKey = currentStatusKey();
  statusEl.textContent = i18n.t(statusKey);
  statusEl.dataset.status = statusKey.replace('status.', '');
  renderNow();
}

/** Plain-language explanation of the step currently shown on the stage. */
function renderNow() {
  const text = $('#now-text');
  if (!text) return;
  const fact1Label = $('#now-fact1-label');
  const fact2Label = $('#now-fact2-label');
  const fact1 = $('#now-output');
  const fact2 = $('#now-accumulated');

  if (state.mode === 'network') {
    const engine = state.network.engine;
    const snapshot = effectiveNetworkSnapshot();
    if (!engine || !snapshot) return;
    const last = engine.n - 1;
    const output = snapshot.delta[last] ?? 0;
    const accumulated = snapshot.state[last] ?? 0;
    if (fact1Label) fact1Label.textContent = i18n.t('now.output');
    if (fact2Label) fact2Label.textContent = i18n.t('now.accumulated');
    if (fact1) {
      fact1.textContent = formatSigned(output);
      fact1.className = `mono ${toneFor(output)}`;
    }
    if (fact2) {
      fact2.textContent = formatSigned(accumulated);
      fact2.className = `mono ${toneFor(accumulated)}`;
    }
    if (state.preview !== null) {
      text.textContent = i18n.t('now.preview', { step: snapshot.step });
      return;
    }
    const step = snapshot.step;
    if (step === 0) {
      text.textContent = i18n.t('now.atStart');
      return;
    }
    const active = [];
    snapshot.delta.forEach((value, index) => {
      if (Math.abs(value) <= 1e-9) return;
      const name = index === 0 ? 'IN' : index === last ? 'OUT' : `n${index}`;
      active.push(i18n.t('now.nodePair', { name, value: formatSigned(value) }));
    });
    if (active.length === 0) {
      text.textContent = i18n.t('now.quiet', { step });
      return;
    }
    let line = i18n.t('now.atNode', { step, nodes: active.join(', ') });
    if (engine.cyclePeriod > 0) line += ` ${i18n.t('now.cycle', { period: engine.cyclePeriod })}`;
    text.textContent = line;
    return;
  }

  const engine = state.v8d.engine;
  const snapshot = effectiveV8DSnapshot();
  if (!engine || !snapshot) return;
  const changed = snapshot.activeSegments?.length ?? 0;
  const intersections = snapshot.intersectionPoints?.length ?? 0;
  if (fact1Label) fact1Label.textContent = i18n.t('now.changed');
  if (fact2Label) fact2Label.textContent = i18n.t('now.intersections');
  if (fact1) {
    fact1.textContent = String(changed);
    fact1.className = 'mono';
  }
  if (fact2) {
    fact2.textContent = String(intersections);
    fact2.className = 'mono';
  }
  if (state.preview !== null) {
    text.textContent = i18n.t('now.preview', { step: snapshot.step });
    return;
  }
  if (engine.t === 0 || snapshot.step === 0) {
    text.textContent = i18n.t('now.v8dStart');
    return;
  }
  let line = i18n.t('now.v8dStep', { step: snapshot.step, changed, intersections });
  if (engine.cyclePeriod > 0) line += ` ${i18n.t('now.v8dCycle', { period: engine.cyclePeriod })}`;
  text.textContent = line;
}

function isNetworkQuiescent() {
  const engine = state.network.engine;
  if (!engine || engine.t === 0) return false;
  return engine.current.every((value) => value === 0);
}

function renderTimeline() {
  const track = $('#timeline');
  const empty = $('#timeline-empty');
  const count = $('#history-count');
  if (!track) return;
  const engine = activeEngine();
  if (!engine) {
    track.innerHTML = '';
    return;
  }
  count.textContent = String(engine.t);
  const snapshots = engine.history.slice(-36);
  empty.hidden = engine.history.length > 0;
  track.innerHTML = '';
  const fragment = document.createDocumentFragment();

  snapshots.forEach((snapshot) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'timeline-chip';
    button.setAttribute('role', 'listitem');
    const active = state.preview !== null ? state.preview === snapshot.step : snapshot.step === engine.history.at(-1).step;
    button.classList.toggle('is-active', active);
    button.dataset.step = String(snapshot.step);

    const stepLabel = document.createElement('span');
    stepLabel.className = 'timeline-step';
    stepLabel.textContent = i18n.t('timeline.step', { step: snapshot.step });

    const detailLabel = document.createElement('span');
    detailLabel.className = 'timeline-detail mono';
    if (state.mode === 'network') {
      const target = snapshot.delta[engine.n - 1] ?? 0;
      const activeCount = snapshot.activeEdges.length;
      detailLabel.textContent = `ΔL ${formatSigned(target)} · ${i18n.t('timeline.active', { count: activeCount })}`;
      detailLabel.classList.add(toneFor(target));
    } else {
      detailLabel.textContent = `∩ ${snapshot.intersectionPoints?.length ?? 0} · ↻ ${snapshot.activeSegments?.length ?? 0}`;
    }

    button.append(stepLabel, detailLabel);
    button.addEventListener('click', () => enterPreview(snapshot.step));
    fragment.appendChild(button);
  });

  track.appendChild(fragment);
  requestAnimationFrame(() => {
    if (state.preview === null) track.scrollLeft = track.scrollWidth;
  });
}

function renderInspector() {
  const mode = state.mode;
  const pill = $('#class-status');
  const title = $('#class-title');
  const reason = $('#class-reason');
  const labels = $('#class-labels');
  const saveButton = $('#btn-save-atlas');
  const metrics = $('#metrics');
  if (!pill || !metrics) return;

  if (mode === 'network') {
    const network = state.network;
    const analysis = network.analysis;
    const classification = network.classification;
    if (!analysis || !classification) return;
    pill.className = `status-pill ${classification.status.toLowerCase()}`;
    pill.textContent = i18n.t(`classification.status.${classification.status}`);
    title.textContent = i18n.t(classification.titleKey);
    reason.textContent = i18n.t(classification.reasonKey);
    labels.innerHTML = analysis.labels
      .map((tag) => `<span class="tag">${esc(labelForTag(tag))}</span>`)
      .join('');
    saveButton.disabled = false;
    saveButton.removeAttribute('title');

    const rows = [
      [i18n.t('metric.nodes'), esc(String(analysis.n))],
      [i18n.t('metric.edges'), esc(String(network.engine.edges.length))],
      [i18n.t('metric.branches'), esc(String(analysis.branches))],
      [i18n.t('metric.merges'), esc(String(analysis.merges))],
      [i18n.t('metric.paths'), esc(String(analysis.paths))],
      [i18n.t('metric.cycle'), esc(yesNo(analysis.cycle))],
      [i18n.t('metric.period'), esc(analysis.period ? String(analysis.period) : '—'), analysis.period ? 'tone-pos' : ''],
      [i18n.t('metric.crossings'), esc(String(network.engine.crossings?.length ?? 0))],
      [i18n.t('metric.sensitivity'), esc(formatNumber(analysis.sensitivity))],
      [i18n.t('metric.score'), esc(formatNumber(analysis.score))],
      [
        i18n.t('metric.accumulated'),
        esc(formatSigned(analysis.stateOut.at(-1) ?? 0)),
        toneFor(analysis.stateOut.at(-1) ?? 0),
      ],
    ];
    metrics.innerHTML = rows
      .map(
        ([label, value, tone]) =>
          `<div class="metric"><dt>${esc(label)}</dt><dd class="${tone ?? ''}">${value}</dd></div>`,
      )
      .join('');
  } else {
    const v8d = state.v8d;
    const engine = v8d.engine;
    if (!engine) return;
    const analysis = v8d.analysis ?? engine.analyze();
    pill.className = 'status-pill neutral';
    pill.textContent = '—';
    title.textContent = i18n.t('classification.v8dTitle');
    reason.textContent = i18n.t('classification.v8dReason');
    labels.innerHTML = '';
    saveButton.disabled = true;
    saveButton.title = i18n.t('lab.saveAtlasDisabled');

    const rows = [
      [i18n.t('metric.chains'), esc(String(engine.params.chains))],
      [i18n.t('metric.frames'), esc(String(engine.params.chains * engine.params.length))],
      [i18n.t('metric.intersections'), esc(String(analysis.intersections))],
      [i18n.t('metric.pairs'), esc(String(analysis.pairs))],
      [i18n.t('metric.period'), esc(engine.cyclePeriod ? String(engine.cyclePeriod) : '—'), engine.cyclePeriod ? 'tone-pos' : ''],
      [i18n.t('metric.cycleStart'), esc(engine.cycleStart === null ? '—' : String(engine.cycleStart))],
      [i18n.t('metric.clusters'), esc(String(analysis.clusters.length))],
      [i18n.t('metric.largestCluster'), esc(String(analysis.largestCluster))],
      [i18n.t('metric.changed'), esc(String(analysis.changed))],
    ];
    metrics.innerHTML = rows
      .map(
        ([label, value, tone]) =>
          `<div class="metric"><dt>${esc(label)}</dt><dd class="${tone ?? ''}">${value}</dd></div>`,
      )
      .join('');
  }
}

function edgeChips(edges, node, direction) {
  const filtered = edges
    .map(([u, v, s], index) => ({ u, v, s, index }))
    .filter((edge) => (direction === 'in' ? edge.v === node : edge.u === node));
  if (!filtered.length) return `<span class="muted small">${esc(i18n.t('detail.edgeListEmpty'))}</span>`;
  return filtered
    .map((edge) => {
      const sign = edge.s > 0 ? '+' : '−';
      const label = direction === 'in' ? `${edge.u} → ${edge.v}` : `${edge.u} → ${edge.v}`;
      return `<span class="edge-chip ${edge.s > 0 ? 'pos' : 'neg'} mono">${esc(label)} ${sign}ΔL</span>`;
    })
    .join('');
}

function renderSelection() {
  const details = $('#node-details');
  const kind = $('#selection-kind');
  if (!details) return;

  if (state.mode === 'network') {
    const network = state.network;
    const engine = network.engine;
    const node = network.selectedNode;
    if (!engine || node === null || node === undefined || node >= engine.n) {
      kind.textContent = '';
      details.innerHTML = `<p class="selection-empty">${esc(i18n.t('selection.empty'))}</p><p class="muted small">${esc(i18n.t('selection.networkHint'))}</p>`;
      return;
    }
    const snapshot = effectiveNetworkSnapshot();
    const delta = snapshot?.delta[node] ?? 0;
    const accumulated = snapshot?.state[node] ?? 0;
    const role = node === 0 ? 'input' : node === engine.n - 1 ? 'output' : 'internal';
    const incomingData = engine.edges.filter(([, v]) => v === node);
    const outgoingData = engine.edges.filter(([u]) => u === node);
    const isMerge = incomingData.length > 1;
    const isBranch = outgoingData.length > 1;
    const inCycle = engine.cycleNodes?.has(node);

    kind.textContent = i18n.t('selection.node');
    details.innerHTML = `
      <div class="selection-title">
        <span class="node-badge">${role === 'input' ? 'IN' : role === 'output' ? 'OUT' : `n${node}`}</span>
        <div>
          <strong>${esc(i18n.t('tooltip.node', { node }))}</strong>
          <span class="muted small">${esc(i18n.t('detail.role'))}: ${esc(i18n.t(`detail.${role}`))}</span>
        </div>
      </div>
      <div class="detail-grid">
        <div><span>${esc(i18n.t('detail.currentDelta'))}</span><strong class="${toneFor(delta)}">${esc(formatSigned(delta))}</strong></div>
        <div><span>${esc(i18n.t('detail.accumulated'))}</span><strong>${esc(formatNumber(accumulated))}</strong></div>
      </div>
      <div class="detail-row"><span>${esc(i18n.t('detail.incoming'))}</span><div class="edge-list">${edgeChips(engine.edges, node, 'in')}</div></div>
      <div class="detail-row"><span>${esc(i18n.t('detail.outgoing'))}</span><div class="edge-list">${edgeChips(engine.edges, node, 'out')}</div></div>
      <div class="detail-flags">
        <span class="flag ${isMerge ? 'on' : ''}">${esc(i18n.t('detail.merge'))}: ${esc(yesNo(isMerge))}</span>
        <span class="flag ${isBranch ? 'on' : ''}">${esc(i18n.t('tooltip.branch'))}: ${esc(yesNo(isBranch))}</span>
        <span class="flag ${inCycle ? 'on' : ''}">${esc(i18n.t('detail.cycle'))}: ${esc(yesNo(inCycle))}</span>
      </div>`;
    return;
  }

  const v8d = state.v8d;
  const engine = v8d.engine;
  const selection = v8d.selected;
  if (!engine || !selection) {
    kind.textContent = '';
    details.innerHTML = `<p class="selection-empty">${esc(i18n.t('selection.empty'))}</p><p class="muted small">${esc(i18n.t('selection.v8dHint'))}</p>`;
    return;
  }
  const snapshot = effectiveV8DSnapshot();
  const { chain, segment } = selection;
  const sign = snapshot?.signs?.[chain]?.[segment] ?? engine.signs[chain][segment];
  const orientation = snapshot?.orientations?.[chain]?.[segment] ?? engine.orientations[chain][segment];
  const position = snapshot?.positions?.[chain]?.[segment] ?? [0, 0, 0];
  const next = snapshot?.positions?.[chain]?.[segment + 1] ?? null;
  const matrix = V8D_FRAMES.orientations[orientation] ?? [];
  const field = snapshot?.fields?.[chain]?.[segment] ?? null;
  const fieldMagnitude = field ? Math.hypot(field[0], field[1], field[2]) : null;
  const matrixRows = [0, 1, 2]
    .map((row) => matrix.slice(row * 3, row * 3 + 3).map((value) => String(value).padStart(2, ' ')).join(' '))
    .join('\n');

  kind.textContent = i18n.t('selection.segment');
  details.innerHTML = `
    <div class="selection-title">
      <span class="node-badge">C${chain}</span>
      <div>
        <strong>${esc(i18n.t('tooltip.segment', { chain, index: segment + 1 }))}</strong>
        <span class="muted small">${esc(i18n.t('detail.role'))}: ${esc(i18n.t('detail.segment'))} ${segment + 1} / ${engine.params.length}</span>
      </div>
    </div>
    <div class="detail-grid">
      <div><span>${esc(i18n.t('detail.sign'))}</span><strong class="${sign > 0 ? 'tone-pos' : 'tone-neg'}">${sign > 0 ? '+1' : '−1'} · ${sign > 0 ? '+ΔL' : '−ΔL'}</strong></div>
      <div><span>${esc(i18n.t('detail.orientation'))}</span><strong>#${orientation}</strong></div>
      <div><span>${esc(i18n.t('detail.position'))}</span><strong class="mono">[${position.map((v) => esc(String(v))).join(', ')}]</strong></div>
      <div><span>${esc(i18n.t('detail.next'))}</span><strong class="mono">${next ? `[${next.map((v) => esc(String(v))).join(', ')}]` : '—'}</strong></div>
    </div>
    <div class="detail-row"><span>${esc(i18n.t('detail.matrix'))} · ${esc(i18n.t('detail.field'))} |H| = ${fieldMagnitude === null ? '—' : esc(fieldMagnitude.toFixed(2))}</span><pre class="matrix mono">${esc(matrixRows)}</pre></div>`;
}

/* ================================================================== */
/* Tooltips                                                            */
/* ================================================================== */

function hideTooltip() {
  const tooltip = $('#lab-tooltip');
  if (tooltip) tooltip.hidden = true;
}

function showTooltip(html, x, y) {
  const tooltip = $('#lab-tooltip');
  if (!tooltip) return;
  const wrap = tooltip.parentElement;
  tooltip.innerHTML = html;
  tooltip.hidden = false;
  const maxWidth = wrap.clientWidth;
  const maxHeight = wrap.clientHeight;
  const width = tooltip.offsetWidth;
  const height = tooltip.offsetHeight;
  let left = x + 18;
  let top = y + 16;
  if (left + width > maxWidth - 8) left = x - width - 16;
  if (top + height > maxHeight - 8) top = y - height - 14;
  tooltip.style.left = `${Math.max(8, left)}px`;
  tooltip.style.top = `${Math.max(8, top)}px`;
}

function onGraphHover(hit) {
  if (!hit) {
    hideTooltip();
    return;
  }
  const network = state.network;
  const engine = network.engine;
  if (!engine) return;
  if (hit.type === 'node') {
    const snapshot = effectiveNetworkSnapshot();
    const node = hit.node;
    const delta = snapshot?.delta[node] ?? 0;
    const accumulated = snapshot?.state[node] ?? 0;
    const role = hit.role;
    const incoming = engine.edges.filter(([, v]) => v === node).length;
    const outgoing = engine.edges.filter(([u]) => u === node).length;
    const flags = [];
    if (incoming > 1) flags.push(i18n.t('tooltip.merge'));
    if (outgoing > 1) flags.push(i18n.t('tooltip.branch'));
    if (engine.cycleNodes?.has(node)) flags.push(i18n.t('tooltip.cycle'));
    showTooltip(
      `<div class="tt-head"><strong>${esc(i18n.t('tooltip.node', { node }))}</strong><span>${esc(i18n.t(`detail.${role}`))}</span></div>
       <div class="tt-row"><span>${esc(i18n.t('tooltip.nodeDelta'))}</span><strong class="${toneFor(delta)}">${esc(formatSigned(delta))}</strong></div>
       <div class="tt-row"><span>${esc(i18n.t('tooltip.nodeL'))}</span><strong>${esc(formatNumber(accumulated))}</strong></div>
       <div class="tt-row"><span>${esc(i18n.t('tooltip.nodeDegree'))}</span><strong>${incoming} / ${outgoing}</strong></div>
       ${flags.length ? `<div class="tt-flags">${flags.map((f) => `<span>${esc(f)}</span>`).join('')}</div>` : ''}`,
      hit.screen.x,
      hit.screen.y,
    );
  } else if (hit.type === 'edge') {
    showTooltip(
      `<div class="tt-head"><strong>${esc(i18n.t('tooltip.edge', { u: hit.u, v: hit.v }))}</strong></div>
       <div class="tt-row"><span>${esc(i18n.t('tooltip.edgeSign'))}</span><strong class="${hit.s > 0 ? 'tone-pos' : 'tone-neg'}">${hit.s > 0 ? '+ΔL' : '−ΔL'}</strong></div>`,
      hit.screen.x,
      hit.screen.y,
    );
  }
}

function onFrameHover(hit) {
  if (!hit) {
    hideTooltip();
    return;
  }
  showTooltip(
    `<div class="tt-head"><strong>${esc(i18n.t('tooltip.segment', { chain: hit.chain, index: hit.segment + 1 }))}</strong></div>
     <div class="tt-row"><span>${esc(i18n.t('tooltip.sign'))}</span><strong class="${hit.sign > 0 ? 'tone-pos' : 'tone-neg'}">${hit.sign > 0 ? '+1' : '−1'}</strong></div>
     <div class="tt-row"><span>${esc(i18n.t('tooltip.orientation'))}</span><strong>#${hit.orientation}</strong></div>
     <div class="tt-row"><span>${esc(i18n.t('tooltip.position'))}</span><strong class="mono">[${hit.position.join(', ')}]</strong></div>`,
    hit.screen.x,
    hit.screen.y,
  );
}

function onGraphSelect(info) {
  const network = state.network;
  if (!info || info.type !== 'node') {
    network.selectedNode = null;
    state.graphView.setSelectedNode(null);
  } else {
    network.selectedNode = info.node;
    state.graphView.setSelectedNode(info.node);
    markGuide('inspect');
  }
  renderSelection();
}

function onFrameSelect(info) {
  const v8d = state.v8d;
  if (!info) {
    v8d.selected = null;
    state.frameView.setSelected(null);
  } else {
    v8d.selected = { chain: info.chain, segment: info.segment };
    state.frameView.setSelected(v8d.selected);
  }
  renderSelection();
}

/* ================================================================== */
/* Export                                                              */
/* ================================================================== */

function buildExport() {
  const exportedAt = new Date().toISOString();
  const base = {
    schema: 'emergent-structures-lab/export/1',
    exportedAt,
    language: i18n.lang,
    mode: state.mode,
    speed: state.speed,
    currentStep: activeEngine()?.t ?? 0,
    historyTruncated: false,
  };

  if (state.mode === 'network') {
    const network = state.network;
    const engine = network.engine;
    const json = engine.toJSON();
    const history = json.history;
    const truncated = history.length > MAX_EXPORT_HISTORY;
    if (truncated) json.history = history.slice(-MAX_EXPORT_HISTORY);
    return {
      ...base,
      engine: ENGINE_ID,
      algorithmSource: 'delta_l_emergence_lab.py (ΔL Emergence Lab v0.1)',
      historyTruncated: truncated,
      seed: engine.seed,
      source: engine.source,
      parameters: { nodes: engine.n, edges: engine.edges.length, impulse: engine.impulse },
      representation: serializeEdges(engine.edges),
      state: json,
      classification: {
        status: network.classification?.status,
        id: network.classification?.id,
        titleKey: network.classification?.titleKey,
        reasonKey: network.classification?.reasonKey,
        confidence: network.classification?.confidence,
        labels: network.analysis?.labels,
      },
      analysis: {
        deltaOut: network.analysis?.deltaOut,
        stateOut: network.analysis?.stateOut,
        period: network.analysis?.period,
        cycle: network.analysis?.cycle,
        branches: network.analysis?.branches,
        merges: network.analysis?.merges,
        paths: network.analysis?.paths,
        sensitivity: network.analysis?.sensitivity,
        score: network.analysis?.score,
        crossings: engine.crossings?.length ?? 0,
      },
    };
  }

  const v8d = state.v8d;
  const engine = v8d.engine;
  const json = engine.toJSON();
  const history = engine.history.map((snapshot) => ({
    step: snapshot.step,
    signs: snapshot.signs.map((row) => Array.from(row)),
    orientations: snapshot.orientations.map((row) => Array.from(row)),
    intersectionPoints: snapshot.intersectionPoints,
    pairs: snapshot.pairs,
    activeSegments: snapshot.activeSegments,
  }));
  const truncated = history.length > MAX_EXPORT_HISTORY;
  const windowed = truncated ? history.slice(-MAX_EXPORT_HISTORY) : history;
  return {
    ...base,
    engine: V8D_ENGINE_ID,
    algorithmSource: 'delta_l_v8d_relational_lab_v10.py (v0.10)',
    historyTruncated: truncated,
    seed: v8d.seed,
    parameters: {
      chains: engine.params.chains,
      length: engine.params.length,
      wI: engine.params.wI,
      chi: engine.params.chi,
      eta: engine.params.eta,
    },
    state: {
      ...json,
      history: windowed,
      signs: json.signs,
      orientations: json.orientations,
    },
    measurements: engine.analyze(),
    note: 'Relational frames are not classified into the network atlas in this build.',
  };
}

function exportResults() {
  if (!activeEngine()) return;
  try {
    const payload = buildExport();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const stamp = new Date().toISOString().replaceAll(/[:.]/g, '-');
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `emergent-structures-${state.mode}-seed-${payload.seed}-${stamp}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(i18n.t('toast.exported'));
  } catch (error) {
    console.error('Export failed', error);
    showToast(i18n.t('toast.exportFailed'));
  }
}

/* ================================================================== */
/* Save to atlas                                                       */
/* ================================================================== */

function saveCurrentStructure() {
  if (state.mode !== 'network' || !state.network.engine) return;
  const network = state.network;
  const engine = network.engine;
  const existing = [...Atlas.getCatalogEntries(), ...Atlas.readSavedEntries()];
  if (existing.some((entry) => entry.canonical === network.analysis.canonical)) {
    showToast(i18n.t('classification.duplicate'));
    return;
  }
  const result = Atlas.saveEntry({
    n: engine.n,
    edges: engine.edges,
    impulse: engine.impulse,
    seed: engine.seed,
    status: network.classification.status,
    analysis: network.analysis,
    classification: network.classification,
    canonical: network.analysis.canonical,
  });
  if (result.saved) {
    showToast(i18n.t('classification.saved', { id: result.entry.id }));
    renderAtlas();
  } else if (result.reason === 'duplicate') {
    showToast(i18n.t('classification.duplicate'));
  } else {
    showToast(i18n.t('classification.saveFailed'));
  }
}

/* ================================================================== */
/* Atlas                                                               */
/* ================================================================== */

function collectAtlasEntries() {
  const catalog = Atlas.getCatalogEntries();
  const saved = Atlas.readSavedEntries();
  const known = new Set([...catalog, ...saved].map((entry) => entry.canonical));
  const scans = state.atlas.scanResults.filter((entry) => !known.has(entry.canonical));
  return [...scans, ...saved, ...catalog];
}

function resolveAtlasEntry(id) {
  return collectAtlasEntries().find((entry) => entry.id === id) ?? null;
}

function statusKey(status) {
  return `classification.status.${status}`;
}

function statusPill(entry) {
  const status = entry.status ?? 'UNCLASSIFIED';
  return `<span class="status-pill ${status.toLowerCase()}">${esc(i18n.t(statusKey(status)))}</span>`;
}

function entrySearchText(entry) {
  return [
    entry.id,
    entry.name?.en,
    entry.name?.cs,
    entry.operation?.en,
    entry.operation?.cs,
    entry.topology?.en,
    entry.topology?.cs,
    entry.canonical,
    (entry.tags ?? []).join(' '),
    entry.status,
  ]
    .join(' ')
    .toLowerCase();
}

/** Shows the catalogue controls or the reference-classes view, and keeps labels in sync. */
function syncAtlasView() {
  const reference = state.atlas.view === 'reference';
  $$('[data-atlas-view]').forEach((button) => {
    const active = (button.dataset.atlasView === 'reference') === reference;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  $$('[data-atlas-catalogue]').forEach((element) => {
    element.hidden = reference;
  });
  const note = $('#atlas-view-note');
  if (note) {
    const key = reference ? 'atlas.view.noteReference' : 'atlas.view.noteCatalogue';
    note.dataset.i18n = key;
    note.textContent = i18n.t(key);
  }
  const catalogueGrid = $('#atlas-grid');
  if (catalogueGrid) catalogueGrid.hidden = reference;
  const catalogueEmpty = $('#atlas-empty');
  if (catalogueEmpty && reference) catalogueEmpty.hidden = true;
  const referenceRoot = $('#reference-view');
  if (referenceRoot) referenceRoot.hidden = !reference;
  const drawer = $('#compare-drawer');
  if (drawer && reference) drawer.hidden = true;
  const scanStatus = $('#scan-status');
  if (scanStatus && reference) scanStatus.hidden = true;
  $('.atlas-toolbar')?.classList.toggle('is-reference', reference);
  const search = $('#atlas-search');
  if (search) {
    const key = reference ? 'atlas.ref.searchPlaceholder' : 'atlas.searchPlaceholder';
    search.dataset.i18nPlaceholder = key;
    search.placeholder = i18n.t(key);
  }
}

/** Re-renders whichever atlas view is active. */
function refreshAtlas() {
  syncAtlasView();
  if (state.atlas.view === 'reference') referenceView?.refresh();
  else renderAtlas();
}

function renderAtlas() {
  const grid = $('#atlas-grid');
  const empty = $('#atlas-empty');
  if (!grid) return;
  const entries = collectAtlasEntries();
  state.atlas.entries = entries;
  state.atlas.compare = state.atlas.compare.filter((id) => entries.some((entry) => entry.id === id));

  const filter = state.atlas.filter;
  const query = state.atlas.search.trim().toLowerCase();
  const filtered = entries.filter((entry) => {
    if (filter !== 'all' && entry.status !== filter) return false;
    if (query && !entrySearchText(entry).includes(query)) return false;
    return true;
  });

  grid.innerHTML = '';
  filtered.forEach((entry) => {
    const selected = state.atlas.compare.includes(entry.id);
    const sourceTag =
      entry.source === 'scan'
        ? i18n.t('atlas.sourceScan')
        : entry.source === 'saved'
          ? i18n.t('atlas.sourceSaved')
          : i18n.t('atlas.sourceCatalog');
    const article = document.createElement('article');
    article.className = `atlas-card${selected ? ' is-selected' : ''}`;
    article.dataset.id = entry.id;
    article.innerHTML = `
      <div class="card-top">
        <span class="mono card-id">${esc(entry.id)}</span>
        ${statusPill(entry)}
      </div>
      <div class="card-preview">${Atlas.previewSVG(entry, 300, 140)}</div>
      <div class="card-body">
        <h3 class="card-title">${esc(i18n.localize(entry.name))}</h3>
        <p class="card-source mono">${esc(sourceTag)}</p>
        <dl class="card-facts">
          <div><dt>${esc(i18n.t('atlas.operation'))}</dt><dd>${esc(i18n.localize(entry.operation) || i18n.t('atlas.noOperation'))}</dd></div>
          <div><dt>${esc(i18n.t('atlas.topology'))}</dt><dd>${esc(i18n.localize(entry.topology))}</dd></div>
        </dl>
        <div class="card-repr">
          <span class="mono label">ΔL</span>
          <code title="${esc(entry.canonical)}">${esc(entry.canonical.length > 58 ? `${entry.canonical.slice(0, 58)}…` : entry.canonical)}</code>
        </div>
        <div class="card-tags">
          ${(entry.tags ?? [])
            .slice(0, 4)
            .map((tag) => `<span class="tag">${esc(labelForTag(tag))}</span>`)
            .join('')}
        </div>
      </div>
      <div class="card-actions">
        <button type="button" class="btn btn-small btn-primary" data-atlas-action="load">${esc(i18n.t('atlas.loadShort'))}</button>
        <button type="button" class="btn btn-small btn-ghost" data-atlas-action="details">${esc(i18n.t('atlas.details'))}</button>
        <button type="button" class="btn btn-small ${selected ? 'btn-primary' : 'btn-ghost'}" data-atlas-action="compare">${esc(i18n.t(selected ? 'atlas.remove' : 'atlas.compare'))}</button>
        ${
          entry.source === 'saved'
            ? `<button type="button" class="mini-btn danger" data-atlas-action="delete" title="${esc(i18n.t('atlas.deleteTitle'))}" aria-label="${esc(i18n.t('atlas.deleteTitle'))}">×</button>`
            : ''
        }
      </div>`;
    grid.appendChild(article);
  });

  empty.hidden = filtered.length > 0;
  renderCompare();
}

function toggleCompare(id) {
  const current = state.atlas.compare;
  if (current.includes(id)) {
    state.atlas.compare = current.filter((item) => item !== id);
  } else if (current.length >= 2) {
    showToast(i18n.t('atlas.compareLimit'));
    return;
  } else {
    state.atlas.compare = [...current, id];
  }
  renderAtlas();
}

function sequenceChips(values, limit = 24) {
  return values
    .slice(0, limit)
    .map((value) => {
      const text = formatSigned(value);
      return `<span class="seq-chip ${toneFor(value)}" title="${esc(text)}">${esc(formatNumber(value))}</span>`;
    })
    .join('');
}

function renderCompare() {
  const drawer = $('#compare-drawer');
  const body = $('#compare-body');
  if (!drawer || !body) return;
  const entries = state.atlas.compare
    .map((id) => resolveAtlasEntry(id))
    .filter(Boolean);
  // The comparison tray belongs to the catalogue tab only.
  if (state.atlas.view === 'reference') {
    drawer.hidden = true;
    return;
  }
  if (entries.length === 0) {
    drawer.hidden = true;
    body.innerHTML = '';
    return;
  }
  drawer.hidden = false;

  if (entries.length === 1) {
    const entry = entries[0];
    body.innerHTML = `
      <p class="compare-hint">${esc(i18n.t('atlas.compareHint'))}</p>
      <div class="compare-pick">
        <span class="mono">${esc(entry.id)}</span>
        <strong>${esc(i18n.localize(entry.name))}</strong>
        ${statusPill(entry)}
        <button type="button" class="text-btn" data-compare-action="remove" data-id="${esc(entry.id)}">${esc(i18n.t('atlas.remove'))}</button>
      </div>`;
    return;
  }

  const [a, b] = entries;
  const result = Atlas.compareEntries(a, b);
  const verdictKey = `atlas.verdict.${result.verdict}`;
  const percent = (value) => `${Math.round(clamp(value, 0, 1) * 100)}%`;
  const side = (entry, label) => `
    <div class="compare-side">
      <div class="compare-side-head">
        <span class="mono compare-label">${label} · ${esc(entry.id)}</span>
        ${statusPill(entry)}
      </div>
      <h3>${esc(i18n.localize(entry.name))}</h3>
      <p class="compare-op">${esc(i18n.t('atlas.operation'))}: ${esc(i18n.localize(entry.operation) || i18n.t('atlas.noOperation'))}</p>
      <p class="muted small">${esc(i18n.localize(entry.topology))}</p>
      <div class="seq-label mono">${esc(i18n.t('atlas.behaviorSequenceShort'))}</div>
      <div class="sequence">${sequenceChips(Atlas.behaviorVector(entry, 12), 12)}</div>
      <div class="compare-stats mono">
        <span>${esc(i18n.t('metric.nodes'))}: ${entry.n}</span>
        <span>${esc(i18n.t('metric.edges'))}: ${entry.edges.length}</span>
        <span>${esc(i18n.t('metric.period'))}: ${entry.analysis.period || '—'}</span>
      </div>
      <button type="button" class="btn btn-small btn-ghost" data-compare-action="load" data-id="${esc(entry.id)}">${esc(i18n.t('atlas.loadLab'))}</button>
    </div>`;

  body.innerHTML = `
    <p class="compare-instructions muted small">${esc(i18n.t('atlas.compareInstructions'))}</p>
    <div class="compare-pair">
      ${side(a, 'A')}
      <div class="compare-vs mono" aria-hidden="true">VS</div>
      ${side(b, 'B')}
    </div>
    <div class="compare-verdict verdict-${result.verdict}">
      <span class="mono">${esc(i18n.t('atlas.verdictLabel'))}</span>
      <strong>${esc(i18n.t(verdictKey))}</strong>
    </div>
    <div class="compare-meters">
      <div class="meter-row">
        <span>${esc(i18n.t('atlas.behavioralSimilarity'))}</span>
        <div class="meter"><i style="width:${percent(result.behavioral)}"></i></div>
        <strong class="mono">${percent(result.behavioral)}</strong>
      </div>
      <div class="meter-row">
        <span>${esc(i18n.t('atlas.structuralOverlap'))}</span>
        <div class="meter"><i style="width:${percent(result.structural)}"></i></div>
        <strong class="mono">${percent(result.structural)}</strong>
      </div>
      <div class="meter-flags">
        <span>${esc(i18n.t('atlas.samePeriod'))}: <strong>${esc(yesNo(result.samePeriod))}</strong></span>
        <span>${esc(i18n.t('atlas.sameStatus'))}: <strong>${esc(yesNo(result.sameStatus))}</strong></span>
      </div>
    </div>`;
}

function atlasModalHTML(entry) {
  const status = entry.status ?? 'UNCLASSIFIED';
  const sourceText =
    entry.source === 'scan'
      ? i18n.t('atlas.sourceScan')
      : entry.source === 'saved'
        ? i18n.t('atlas.sourceSaved')
        : i18n.t('atlas.sourceCatalog');
  const selected = state.atlas.compare.includes(entry.id);
  const tags = (entry.tags ?? [])
    .map((tag) => `<span class="tag">${esc(labelForTag(tag))}</span>`)
    .join('');
  return `
    <div class="modal-head">
      <div class="modal-topline">
        <span class="mono modal-id">${esc(entry.id)}</span>
        ${statusPill(entry)}
      </div>
      <h2 id="modal-title">${esc(i18n.localize(entry.name))}</h2>
      <p class="muted">${esc(sourceText)} · ${esc(i18n.localize(entry.operation) || i18n.t('atlas.noOperation'))}</p>
    </div>
    <div class="modal-preview">${Atlas.previewSVG(entry, 720, 260)}</div>
    <div class="modal-grid">
      <section>
        <h4>${esc(i18n.t('atlas.topology'))}</h4>
        <p>${esc(i18n.localize(entry.topology))}</p>
        <h4>${esc(i18n.t('atlas.behavior'))}</h4>
        <p>${esc(i18n.localize(entry.behavior))}</p>
        <h4>${esc(i18n.t('atlas.representation'))}</h4>
        <code class="repr-block">${esc(entry.canonical)}</code>
        <dl class="modal-facts">
          <div><dt>${esc(i18n.t('atlas.id'))}</dt><dd class="mono">${esc(entry.id)}</dd></div>
          <div><dt>${esc(i18n.t('atlas.operation'))}</dt><dd>${esc(i18n.localize(entry.operation) || i18n.t('atlas.noOperation'))}</dd></div>
          <div><dt>${esc(i18n.t('atlas.requiredImpulse'))}</dt><dd>+${entry.impulse ?? 1}</dd></div>
          <div><dt>${esc(i18n.t('atlas.seed'))}</dt><dd class="mono">${esc(entry.seed ?? '—')}</dd></div>
          <div><dt>${esc(i18n.t('atlas.source'))}</dt><dd>${esc(sourceText)}</dd></div>
          <div><dt>${esc(i18n.t('atlas.status'))}</dt><dd>${esc(i18n.t(statusKey(status)))}</dd></div>
        </dl>
        <div class="tags">${tags}</div>
      </section>
      <section>
        <h4>${esc(i18n.t('atlas.behaviorSequence'))}</h4>
        <div class="sequence">${sequenceChips(entry.analysis.deltaOut, 24)}</div>
        <h4>${esc(i18n.t('atlas.accumulatedSequence'))}</h4>
        <div class="sequence">${sequenceChips(entry.analysis.stateOut, 24)}</div>
        <div class="modal-actions">
          <button type="button" class="btn btn-primary btn-small" data-modal-action="load">${esc(i18n.t('atlas.loadLab'))}</button>
          <button type="button" class="btn btn-small btn-ghost" data-modal-action="compare">${esc(i18n.t(selected ? 'atlas.remove' : 'atlas.compare'))}</button>
          ${
            entry.source === 'saved'
              ? `<button type="button" class="text-btn danger" data-modal-action="delete">${esc(i18n.t('atlas.delete'))}</button>`
              : ''
          }
        </div>
      </section>
    </div>`;
}

function openAtlasModal(entry) {
  if (!entry) return;
  state.atlas.modalEntry = entry;
  const modal = $('#atlas-modal');
  $('#modal-body').innerHTML = atlasModalHTML(entry);
  modal.hidden = false;
  document.body.classList.add('modal-open');
  setTimeout(() => modal.querySelector('.modal-close')?.focus(), 20);
}

function closeAtlasModal() {
  const modal = $('#atlas-modal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove('modal-open');
  state.atlas.modalEntry = null;
  $('#modal-body').innerHTML = '';
}

function loadEntryInLab(entry) {
  if (!entry) return;
  closeAtlasModal();
  state.mode = 'network';
  const controls = readControls();
  state.network.seed = normalizeSeed(entry.seed ?? state.network.seed, state.network.seed);
  state.network.n = entry.n;
  state.network.m = entry.edges.length;
  state.network.customEdges = { n: entry.n, edges: entry.edges.map((edge) => edge.slice()) };
  state.network.impulse = entry.impulse ?? 1;
  $('#seed').value = state.network.seed;
  $('#custom-edges').value = serializeEdges(entry.edges);
  initNetworkFromParams({
    seed: state.network.seed,
    n: controls.n,
    m: controls.m,
    impulse: entry.impulse ?? 1,
    customEdges: { n: entry.n, edges: entry.edges },
  }, { updateUrl: true });
  state.network.n = entry.n;
  state.network.m = entry.edges.length;
  applyModeUI();
  syncControlsToMode();
  updateHash();
  renderAll();
  setStructureFeedback(i18n.t('structure.ok', { n: entry.n, m: entry.edges.length }));
  showToast(i18n.t('toast.loaded'));
  document.getElementById('lab')?.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
}

function deleteSaved(id) {
  const entry = resolveAtlasEntry(id);
  if (!entry) return;
  Atlas.deleteSavedEntry(id);
  state.atlas.compare = state.atlas.compare.filter((item) => item !== id);
  if (state.atlas.modalEntry?.id === id) closeAtlasModal();
  renderAtlas();
  showToast(i18n.t('toast.removed'));
}

function setupAtlas() {
  const referenceRoot = $('#reference-view');
  if (referenceRoot) {
    referenceView = createReferenceView({
      root: referenceRoot,
      behaviorText: nativeBehaviorText,
      getQuery: () => state.atlas.search,
      onLoad: ({ edges, label }) => {
        loadEntryInLab({
          n: REFERENCE_NODE_COUNT,
          edges,
          impulse: 1,
          seed: null,
        });
        showToast(i18n.t('atlas.ref.loaded', { id: label }));
      },
    });
  }

  $$('[data-atlas-view]').forEach((button) => {
    button.addEventListener('click', () => {
      const view = button.dataset.atlasView === 'reference' ? 'reference' : 'catalogue';
      if (view === state.atlas.view) return;
      state.atlas.view = view;
      refreshAtlas();
    });
  });

  refreshAtlas();

  $('#atlas-grid')?.addEventListener('click', (event) => {
    const card = event.target.closest('.atlas-card');
    if (!card) return;
    const entry = resolveAtlasEntry(card.dataset.id);
    if (!entry) return;
    const button = event.target.closest('[data-atlas-action]');
    if (!button) return;
    const action = button.dataset.atlasAction;
    if (action === 'details') openAtlasModal(entry);
    else if (action === 'load') loadEntryInLab(entry);
    else if (action === 'compare') toggleCompare(entry.id);
    else if (action === 'delete') deleteSaved(entry.id);
  });

  $('#compare-body')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-compare-action]');
    if (!button) return;
    const id = button.dataset.id;
    const entry = resolveAtlasEntry(id);
    if (!entry) return;
    if (button.dataset.compareAction === 'load') loadEntryInLab(entry);
    else if (button.dataset.compareAction === 'remove') toggleCompare(id);
  });

  $('#btn-close-compare')?.addEventListener('click', () => {
    state.atlas.compare = [];
    renderAtlas();
  });

  $$('[data-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      state.atlas.filter = button.dataset.filter;
      $$('[data-filter]').forEach((chip) => chip.classList.toggle('is-active', chip === button));
      renderAtlas();
    });
  });

  $('#atlas-search')?.addEventListener('input', (event) => {
    state.atlas.search = event.target.value;
    if (state.atlas.view === 'reference') referenceView?.refresh();
    else renderAtlas();
  });

  $('#btn-scan')?.addEventListener('click', runAutoScan);
  $('#btn-save-atlas')?.addEventListener('click', saveCurrentStructure);

  const modal = $('#atlas-modal');
  modal?.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-modal]')) {
      closeAtlasModal();
      return;
    }
    const actionButton = event.target.closest('[data-modal-action]');
    if (!actionButton || !state.atlas.modalEntry) return;
    const entry = resolveAtlasEntry(state.atlas.modalEntry.id);
    if (!entry) return;
    const action = actionButton.dataset.modalAction;
    if (action === 'load') loadEntryInLab(entry);
    else if (action === 'compare') {
      toggleCompare(entry.id);
      closeAtlasModal();
    } else if (action === 'delete') deleteSaved(entry.id);
  });
}

/* ================================================================== */
/* Auto-scan (Web Worker)                                              */
/* ================================================================== */

function refreshScanStatus() {
  const status = $('#scan-status');
  const text = $('#scan-status-text');
  if (!status || !text) return;
  if (state.atlas.scanBusy) {
    status.hidden = false;
    text.textContent = i18n.t('atlas.scanning', { done: state.atlas.scanProgress });
  } else if (state.atlas.scanText) {
    status.hidden = false;
    text.textContent = state.atlas.scanText;
  } else {
    status.hidden = true;
  }
}

function runAutoScan() {
  if (state.atlas.scanBusy) return;
  const button = $('#btn-scan');
  let worker;
  try {
    worker = new Worker(new URL('./js/worker/analysis-worker.js', import.meta.url), {
      type: 'module',
    });
  } catch (error) {
    console.error('Worker unavailable', error);
    showToast(i18n.t('toast.scanFailed'));
    return;
  }
  scanWorker = worker;
  scanGeneration += 1;
  state.atlas.scanBusy = true;
  state.atlas.scanProgress = 0;
  state.atlas.scanText = '';
  button?.classList.add('is-busy');
  if (button) button.disabled = true;
  refreshScanStatus();

  const baseSeed = (normalizeSeed(state.network.seed) + scanGeneration * 7919) >>> 0;

  worker.onmessage = (event) => {
    const message = event.data ?? {};
    if (message.type === 'progress') {
      state.atlas.scanProgress = message.done;
      refreshScanStatus();
    } else if (message.type === 'done') {
      state.atlas.scanResults = (message.results ?? []).map((result) =>
        Atlas.makeEntryFromGraph({
          n: result.n,
          edges: result.edges,
          seed: result.seed,
          status: 'CANDIDATE',
          source: 'scan',
        }),
      );
      state.atlas.scanBusy = false;
      state.atlas.scanProgress = 100;
      state.atlas.scanText = i18n.t('atlas.scanResult', { count: message.kept });
      finishScan(worker, button);
      renderAtlas();
      refreshScanStatus();
      showToast(i18n.t('toast.scanDone', { scanned: message.scanned, kept: message.kept }));
    } else if (message.type === 'error') {
      finishScan(worker, button);
      showToast(i18n.t('toast.scanFailed'));
    }
  };
  worker.onerror = (event) => {
    console.error('Scan worker error', event);
    finishScan(worker, button);
    showToast(i18n.t('toast.scanFailed'));
  };
  worker.postMessage({ type: 'scan', seed: baseSeed, count: SCAN_COUNT });
}

function finishScan(worker, button) {
  try {
    worker.terminate();
  } catch {
    /* already terminated */
  }
  if (scanWorker === worker) scanWorker = null;
  state.atlas.scanBusy = false;
  button?.classList.remove('is-busy');
  if (button) button.disabled = false;
  refreshScanStatus();
}

/* ================================================================== */
/* Discussion (giscus)                                                 */
/* ================================================================== */

function giscusConfigured() {
  return (
    typeof GISCUS_CONFIG.repo === 'string' &&
    GISCUS_CONFIG.repo.includes('/') &&
    !/YOUR_|example/i.test(GISCUS_CONFIG.repo) &&
    Boolean(GISCUS_CONFIG.repoId) &&
    Boolean(GISCUS_CONFIG.categoryId)
  );
}

function updateGiscus(reload = false) {
  const container = $('#giscus-container');
  const placeholder = $('#giscus-placeholder');
  if (!container || !placeholder) return;
  const configured = giscusConfigured();
  placeholder.hidden = configured;
  if (!configured) {
    container.innerHTML = '';
    if (reload) i18n.apply(placeholder);
    return;
  }
  if (container.dataset.loaded === 'true' && !reload) return;
  container.innerHTML = '';
  container.dataset.loaded = 'true';

  const script = document.createElement('script');
  script.src = 'https://giscus.app/client.js';
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.setAttribute('data-repo', GISCUS_CONFIG.repo);
  script.setAttribute('data-repo-id', GISCUS_CONFIG.repoId);
  script.setAttribute('data-category', GISCUS_CONFIG.category);
  script.setAttribute('data-category-id', GISCUS_CONFIG.categoryId);
  script.setAttribute('data-mapping', GISCUS_CONFIG.mapping);
  script.setAttribute('data-strict', GISCUS_CONFIG.strict);
  script.setAttribute('data-reactions-enabled', GISCUS_CONFIG.reactionsEnabled);
  script.setAttribute('data-emit-metadata', '0');
  script.setAttribute('data-input-position', GISCUS_CONFIG.inputPosition);
  script.setAttribute('data-theme', GISCUS_CONFIG.theme);
  script.setAttribute('data-lang', i18n.lang === 'cs' ? 'cs' : 'en');
  script.setAttribute('data-loading', 'lazy');
  container.appendChild(script);

  const link = $('#discussions-link');
  if (link) {
    link.href = `https://github.com/${GISCUS_CONFIG.repo}/discussions`;
    link.target = '_blank';
    link.rel = 'noopener';
  }
}

function setupDiscussion() {
  updateGiscus(false);
}

/* ================================================================== */
/* Event wiring                                                        */
/* ================================================================== */

function setupLab() {
  state.graphView = new GraphView({
    canvas: $('#lab-graph-canvas'),
    interactive: true,
    onSelect: onGraphSelect,
    onHover: onGraphHover,
  });
  state.frameView = new FrameView({
    canvas: $('#lab-frame-canvas'),
    interactive: true,
    onSelect: onFrameSelect,
    onHover: onFrameHover,
  });

  // Transport
  $('#btn-play').addEventListener('click', () => {
    if (state.preview !== null) exitPreview(true);
    setRunning(!state.running);
  });
  $('#btn-step').addEventListener('click', manualStep);
  $('#btn-reset').addEventListener('click', () => resetExperiment());
  $('#btn-random').addEventListener('click', randomizeExperiment);
  $('#btn-live').addEventListener('click', () => {
    exitPreview(true);
    showToast(i18n.t('toast.previewStopped') ?? '');
  });

  // Speed
  $('#speed').addEventListener('input', (event) => {
    const value = clamp(Number(event.target.value) || 4, 0.5, 16);
    state.speed = value;
    $('#speed-value').textContent = `${value.toFixed(1)}×`;
  });

  // Live range readouts
  const ranges = [
    ['#param-nodes', '#nodes-value'],
    ['#param-edges', '#edges-value'],
    ['#param-chains', '#chains-value'],
    ['#param-length', '#length-value'],
  ];
  ranges.forEach(([input, output]) => {
    $(input)?.addEventListener('input', () => {
      $(output).textContent = $(input).value;
    });
  });

  // Mode switch
  $$('[data-mode]').forEach((button) => {
    button.addEventListener('click', () => setMode(button.dataset.mode));
  });

  // Params form
  $('#params-form').addEventListener('submit', (event) => {
    event.preventDefault();
    applyParamsFromControls();
  });
  $('#btn-generate').addEventListener('click', () => applyParamsFromControls());
  $('#btn-apply-structure').addEventListener('click', applyCustomStructure);
  $('#custom-edges').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      applyCustomStructure();
    }
  });

  // Curated examples
  $('#preset-chips')?.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-preset]');
    if (chip) playPreset(chip.dataset.preset);
  });

  // Quick-start guide
  $('#btn-guide')?.addEventListener('click', () => setGuideHidden(!state.guide.hidden));
  $('#btn-guide-hide')?.addEventListener('click', () => setGuideHidden(true));
  $('#lab-guide')?.addEventListener('click', (event) => {
    const action = event.target.closest('[data-guide-action]');
    if (action) runGuideAction(action.dataset.guideAction);
  });

  // Export / share
  $('#btn-copy-link').addEventListener('click', copyShareLink);
  ['#btn-export', '#btn-export-inspector', '#btn-export-2'].forEach((selector) => {
    $(selector)?.addEventListener('click', exportResults);
  });

  // Canvas tools
  $('#btn-zoom-in').addEventListener('click', () => {
    if (state.mode === 'network') state.graphView.zoomBy(1.25);
    else state.frameView.zoomBy(1.25);
  });
  $('#btn-zoom-out').addEventListener('click', () => {
    if (state.mode === 'network') state.graphView.zoomBy(0.8);
    else state.frameView.zoomBy(0.8);
  });
  $('#btn-fit').addEventListener('click', () => {
    if (state.mode === 'network') state.graphView.fit();
    else state.frameView.fit();
  });
  $('#btn-view-reset').addEventListener('click', () => {
    state.frameView.resetView();
  });

  // Keyboard: SPACE steps the simulation unless the user is typing.
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (!$('#atlas-modal').hidden) closeAtlasModal();
      return;
    }
    if (event.code !== 'Space') return;
    if (event.repeat) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (target instanceof Element) {
      if (target.closest('input, textarea, select, [contenteditable="true"]')) return;
    }
    event.preventDefault();
    manualStep();
  });

  // Initial state from controls + optional reproducible hash.
  const controls = readControls();
  state.speed = controls.speed;
  state.network.n = controls.n;
  state.network.m = controls.m;
  state.network.seed = controls.seed;
  state.v8d.chains = controls.chains;
  state.v8d.length = controls.length;
  state.v8d.wI = controls.wI;
  state.v8d.chi = controls.chi;
  state.v8d.eta = controls.eta;
  state.v8d.seed = controls.seed;

  const hash = parseHashParams();
  let hashCustom = null;
  if (hash) {
    const hashMode = hash.get('mode');
    if (hashMode === 'network' || hashMode === 'v8d') state.mode = hashMode;
    if (hash.has('speed')) {
      const speed = clamp(Number(hash.get('speed')) || 4, 0.5, 16);
      state.speed = speed;
      $('#speed').value = String(speed);
    }
    if (hash.has('seed')) {
      const seed = normalizeSeed(hash.get('seed'), 20260826);
      $('#seed').value = String(seed);
    }
    const numberFromHash = (key, selector, min, max) => {
      if (!hash.has(key)) return;
      const value = clampInt(hash.get(key), min, max);
      $(selector).value = String(value);
    };
    if (hash.has('custom')) {
      try {
        hashCustom = parseEdgeDSL(hash.get('custom'));
        $('#custom-edges').value = serializeEdges(hashCustom.edges);
      } catch {
        hashCustom = null;
      }
    }
    // Node/edge sliders describe the random generator only, so a shared custom
    // structure keeps the generator defaults instead of shrinking to its size.
    if (!hashCustom) {
      numberFromHash('n', '#param-nodes', 3, 8);
      numberFromHash('m', '#param-edges', 2, 12);
    }
    numberFromHash('c', '#param-chains', 3, 6);
    numberFromHash('len', '#param-length', 6, 12);
    if (hash.has('wI')) $('#param-wi').value = String([-1, 0, 1, 2].includes(Number(hash.get('wI'))) ? Number(hash.get('wI')) : 1);
    if (hash.has('chi')) $('#param-chi').value = String([-1, 0, 1].includes(Number(hash.get('chi'))) ? Number(hash.get('chi')) : 0);
    if (hash.has('eta')) $('#param-eta').checked = hash.get('eta') !== '0';
  }
  syncRangeOutputs();

  const bootSeed = normalizeSeed($('#seed').value, 20260826);

  if (state.mode === 'v8d') {
    initV8D({
      seed: bootSeed,
      chains: clampInt($('#param-chains').value, 3, 6),
      length: clampInt($('#param-length').value, 6, 12),
      wI: Number($('#param-wi').value),
      chi: Number($('#param-chi').value),
      eta: $('#param-eta').checked ? 1 : 0,
    });
    syncControlsToMode();
  } else if (hashCustom) {
    initNetworkFromParams({
      seed: bootSeed,
      n: hashCustom.n,
      m: hashCustom.edges.length,
      impulse: 1,
      customEdges: hashCustom,
    });
    syncControlsToMode();
  } else if (hash) {
    const n = clampInt($('#param-nodes').value, 3, 8);
    const m = clampInt($('#param-edges').value, 2, 12);
    initNetworkFromParams({ seed: bootSeed, n, m, impulse: 1, customEdges: null });
    syncControlsToMode();
  } else {
    // First visit: open with the small two-step delay example instead of a
    // random graph, so the first STEP has an obvious, readable result.
    const preset = NETWORK_PRESETS[0];
    $('#custom-edges').value = serializeEdges(preset.edges);
    initNetworkFromParams({
      seed: bootSeed,
      n: preset.n,
      m: preset.edges.length,
      impulse: 1,
      customEdges: { n: preset.n, edges: preset.edges },
    });
    syncControlsToMode();
  }

  applyModeUI();
  updatePlayButton();
  renderAll();
}

/* ================================================================== */
/* Simulation loop                                                     */
/* ================================================================== */

function startSimulationLoop() {
  let last = performance.now();
  const tick = (now) => {
    const deltaMs = Math.min(120, Math.max(0, now - last));
    last = now;
    if (state.running) {
      state.accumulator = (state.accumulator ?? 0) + (deltaMs * state.speed) / 1000;
      let guard = 0;
      while (state.accumulator >= 1 && guard < 24) {
        doStep();
        state.accumulator -= 1;
        guard++;
      }
      if (state.accumulator > 4) state.accumulator = 0;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function setupOrderLab() {
  const root = $('#order-lab');
  if (root) orderLab = createOrderLab({ root });
}

function setupPrimitiveLab() {
  const root = $('#primitive-lab');
  if (root) primitiveLab = createPrimitiveLab({ root, onToast: showToast });
}

/* ================================================================== */
/* Boot                                                                */
/* ================================================================== */

function boot() {
  i18n.init();
  setupNavigation();
  setupEmerge();
  setupHero();
  setupLab();
  setupOrderLab();
  setupPrimitiveLab();
  setupAtlas();
  setupDiscussion();
  setupReveal();
  i18n.onChange(handleLanguageChange);
  startSimulationLoop();
  // A shared #lab?... link should open the laboratory itself, not the top.
  if (parseHashParams()) {
    requestAnimationFrame(() => {
      document.getElementById('lab')?.scrollIntoView({ block: 'start' });
    });
  }
}

boot();
