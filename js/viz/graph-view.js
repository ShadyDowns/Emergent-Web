import { Camera2D } from './camera.js';
import { buildEdgeGeometry, generateGraph, quadraticPoint, NetworkEngine } from '../math/delta-engine.js';

const PALETTE = {
  positive: '#5fe1ff',
  positiveSoft: 'rgba(95, 225, 255, 0.62)',
  negative: '#ff9b45',
  negativeSoft: 'rgba(255, 155, 69, 0.62)',
  teal: '#37f2c9',
  blue: '#3f8cff',
  magenta: '#c46bff',
  node: '#081522',
  text: '#e7f4ff',
  muted: '#82a0ba',
  grid: 'rgba(95, 225, 255, 0.16)',
};

const AMBIENT_MIN_MS = 9000;
const AMBIENT_STEP_MS = 780;

export class GraphView {
  constructor({
    canvas,
    engine = null,
    interactive = true,
    ambient = false,
    onSelect = null,
    onHover = null,
    reducedMotion = false,
  }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.interactive = interactive;
    this.ambient = ambient;
    this.onSelect = onSelect;
    this.onHover = onHover;
    this.reducedMotion = reducedMotion;
    this.camera = new Camera2D();
    this.engine = null;
    this.geometry = [];
    this.pulses = [];
    this.selectedNode = null;
    this.snapshot = null;
    this.hoverKey = null;
    this.pointers = new Map();
    this.drag = null;
    this.pinch = null;
    this.moved = false;
    this.raf = null;
    this.dpr = Math.min(2.5, window.devicePixelRatio || 1);
    this.gridPhase = 0;
    this.ambientNextSwitch = performance.now() + AMBIENT_MIN_MS;
    this.ambientNextStep = performance.now() + AMBIENT_STEP_MS;

    this._frame = this._frame.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onWheel = this._onWheel.bind(this);
    this._onDoubleClick = this._onDoubleClick.bind(this);
    this._onLeave = this._onLeave.bind(this);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
    if (engine) this.setEngine(engine, { fit: true });

    if (this.interactive) this._bind();
    this.start();
  }

  _bind() {
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerup', this._onPointerUp);
    this.canvas.addEventListener('pointercancel', this._onPointerUp);
    this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
    this.canvas.addEventListener('dblclick', this._onDoubleClick);
    this.canvas.addEventListener('pointerleave', this._onLeave);
  }

  setEngine(engine, { fit = true } = {}) {
    this.engine = engine;
    this.snapshot = null;
    this.selectedNode = null;
    this.pulses = [];
    if (engine) {
      this.geometry = buildEdgeGeometry(engine.layout, engine.edges);
      if (fit) this.fit();
    }
  }

  setSnapshot(snapshot) {
    this.snapshot = snapshot;
    this.pulses = [];
  }

  setSelectedNode(node) {
    this.selectedNode = node;
  }

  onStep(snapshot) {
    if (!this.engine || !snapshot) return;
    const now = performance.now();
    const duration = Math.max(260, Math.min(760, 700));
    snapshot.activeEdges.forEach(({ edgeIndex, value }) => {
      this.pulses.push({ edgeIndex, value, started: now, duration });
    });
    if (this.pulses.length > 80) this.pulses.splice(0, this.pulses.length - 80);
  }

  fit() {
    if (!this.engine) return;
    this.camera.fit(this.engine.layout.bounds, 62);
  }

  zoomBy(factor) {
    this.camera.zoomCenter(factor);
  }

  resize({ fit = false } = {}) {
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    this.dpr = Math.min(2.5, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(width * this.dpr);
    this.canvas.height = Math.round(height * this.dpr);
    this.camera.setViewport(width, height);
    if (!this._hasSize && width > 2) {
      this._hasSize = true;
      if (this.engine) this.fit();
    } else if (fit && this.engine) {
      this.fit();
    }
  }

  start() {
    if (this.raf) return;
    this.raf = requestAnimationFrame(this._frame);
  }

  stop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
  }

  destroy() {
    this.stop();
    this.resizeObserver.disconnect();
    if (this.interactive) {
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
      this.canvas.removeEventListener('pointermove', this._onPointerMove);
      this.canvas.removeEventListener('pointerup', this._onPointerUp);
      this.canvas.removeEventListener('pointercancel', this._onPointerUp);
      this.canvas.removeEventListener('wheel', this._onWheel);
      this.canvas.removeEventListener('dblclick', this._onDoubleClick);
      this.canvas.removeEventListener('pointerleave', this._onLeave);
    }
  }

  _frame(now) {
    if (this.ambient) this._ambientTick(now);
    this._render(now);
    this.raf = requestAnimationFrame(this._frame);
  }

  _ambientTick(now) {
    if (this.reducedMotion) return;
    if (now > this.ambientNextSwitch || !this.engine) {
      const seed = (Math.floor(now / 977) * 2654435761) >>> 0;
      const generated = generateGraph({ seed, n: 5 + (seed % 3), m: 7 + (seed % 4) });
      this.setEngine(new NetworkEngine({ n: generated.n, edges: generated.edges, seed }), {
        fit: true,
      });
      this.ambientNextSwitch = now + AMBIENT_MIN_MS;
      this.ambientNextStep = now + 500;
    }
    if (now > this.ambientNextStep && this.engine) {
      const snapshot = this.engine.step();
      this.snapshot = null;
      this.onStep(snapshot);
      this.ambientNextStep = now + AMBIENT_STEP_MS;
    }
  }

  setAmbientFactory(factory) {
    this.engineFactory = factory;
  }

  _render(now) {
    const ctx = this.ctx;
    const { width, height } = this.camera;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    this._drawGrid(now);

    if (!this.engine) return;
    const engine = this.engine;
    const effective = this.snapshot ?? engine.lastStep;
    const delta = effective?.delta ?? Array.from(engine.current ?? []);
    const state = effective?.state ?? Array.from(engine.state ?? []);
    const active = (effective?.activeEdges ?? []).filter((x) => x.value !== 0);
    const activeSet = new Set(active.map((x) => x.edgeIndex));
    const labelScale = this.camera.scale;
    const showEdgeLabels = labelScale > 0.5 && engine.edges.length <= 16;

    // Cycle underlay
    ctx.lineCap = 'round';
    for (const curve of this.geometry) {
      if (!engine.cycleEdges?.has(curve.index)) continue;
      const a = this.camera.worldToScreen(curve.a);
      const c = this.camera.worldToScreen(curve.c);
      const b = this.camera.worldToScreen(curve.b);
      ctx.save();
      ctx.strokeStyle = 'rgba(196, 107, 255, 0.22)';
      ctx.lineWidth = 6;
      ctx.setLineDash([7, 7]);
      ctx.lineDashOffset = (-now / 45) % 14;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(c.x, c.y, b.x, b.y);
      ctx.stroke();
      ctx.restore();
    }

    // Edges
    this.geometry.forEach((curve) => {
      const [u, v, sign] = engine.edges[curve.index];
      const a = this.camera.worldToScreen(curve.a);
      const c = this.camera.worldToScreen(curve.c);
      const b = this.camera.worldToScreen(curve.b);
      const isActive = activeSet.has(curve.index);
      const hovered = this.hoverKey === `edge-${curve.index}`;
      const colour = sign > 0 ? PALETTE.positive : PALETTE.negative;
      ctx.save();
      ctx.strokeStyle = isActive
        ? colour
        : sign > 0
          ? PALETTE.positiveSoft
          : PALETTE.negativeSoft;
      ctx.lineWidth = isActive ? 2.7 : hovered ? 2.4 : 1.5;
      ctx.shadowColor = colour;
      ctx.shadowBlur = isActive ? 16 : hovered ? 8 : 0;
      ctx.globalAlpha = isActive || hovered ? 1 : 0.8;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(c.x, c.y, b.x, b.y);
      ctx.stroke();
      ctx.restore();

      // Arrow head at 72% of the curve.
      const p1 = quadraticPoint(a, c, b, 0.7);
      const p2 = quadraticPoint(a, c, b, 0.76);
      const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
      ctx.save();
      ctx.translate(p1.x, p1.y);
      ctx.rotate(angle);
      ctx.fillStyle = colour;
      ctx.globalAlpha = isActive ? 1 : 0.8;
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(-4, 4.2);
      ctx.lineTo(-4, -4.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (showEdgeLabels) {
        const mid = quadraticPoint(a, c, b, 0.52);
        ctx.save();
        ctx.fillStyle = colour;
        ctx.font = '600 9px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.globalAlpha = 0.95;
        ctx.shadowColor = '#040b13';
        ctx.shadowBlur = 5;
        ctx.fillText(sign > 0 ? '+ΔL' : '−ΔL', mid.x, mid.y - 3);
        ctx.restore();
      }

      void u;
      void v;
    });

    // Intersections (geometric crossings)
    const crossings = engine.crossings ?? [];
    crossings.forEach((crossing) => {
      const point = this.camera.worldToScreen(crossing.point);
      const pulse = 0.5 + 0.5 * Math.sin(now / 420 + crossing.point.x);
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = PALETTE.magenta;
      ctx.fillStyle = `rgba(196, 107, 255, ${0.18 + pulse * 0.18})`;
      ctx.lineWidth = 1.3;
      ctx.shadowColor = PALETTE.magenta;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.rect(-5, -5, 10, 10);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Traveling pulses
    this.pulses = this.pulses.filter((pulse) => now - pulse.started < pulse.duration);
    this.pulses.forEach((pulse) => {
      const curve = this.geometry[pulse.edgeIndex];
      if (!curve) return;
      const t = Math.min(1, (now - pulse.started) / pulse.duration);
      const eased = t * t * (3 - 2 * t);
      const a = this.camera.worldToScreen(curve.a);
      const c = this.camera.worldToScreen(curve.c);
      const b = this.camera.worldToScreen(curve.b);
      const point = quadraticPoint(a, c, b, eased);
      const sign = engine.edges[pulse.edgeIndex][2];
      const colour = (pulse.value ?? sign) > 0 ? PALETTE.positive : PALETTE.negative;
      ctx.save();
      ctx.fillStyle = colour;
      ctx.shadowColor = colour;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(point.x, point.y, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.arc(point.x, point.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Nodes
    const incomingCount = new Array(engine.n).fill(0);
    const outgoingCount = new Array(engine.n).fill(0);
    engine.edges.forEach(([u, v]) => {
      outgoingCount[u]++;
      incomingCount[v]++;
    });

    for (let node = 0; node < engine.n; node++) {
      const world = engine.layout.positions.get(node);
      if (!world) continue;
      const point = this.camera.worldToScreen(world);
      const isActive = Math.abs(delta[node] ?? 0) > 0;
      const isSelected = this.selectedNode === node;
      const isInput = node === 0;
      const isOutput = node === engine.n - 1;
      const isMerge = incomingCount[node] > 1;
      const isBranch = outgoingCount[node] > 1;
      const isCycle = engine.cycleNodes?.has(node);
      const radius = 17 + Math.min(8, Math.abs(delta[node] ?? 0) * 1.7);
      const ringColour = isOutput
        ? PALETTE.teal
        : isInput
          ? PALETTE.blue
          : isMerge
            ? PALETTE.magenta
            : 'rgba(140, 200, 235, 0.7)';

      ctx.save();
      // Cycle halo
      if (isCycle) {
        const pulse = 0.5 + 0.5 * Math.sin(now / 500 + node);
        ctx.strokeStyle = `rgba(196, 107, 255, ${0.18 + pulse * 0.22})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(point.x, point.y, radius + 9 + pulse * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (isActive) {
        ctx.shadowColor = (delta[node] ?? 0) > 0 ? PALETTE.positive : PALETTE.negative;
        ctx.shadowBlur = 22;
      }
      const gradient = ctx.createRadialGradient(
        point.x - 4,
        point.y - 5,
        1,
        point.x,
        point.y,
        radius,
      );
      gradient.addColorStop(0, '#11283b');
      gradient.addColorStop(1, PALETTE.node);
      ctx.fillStyle = gradient;
      ctx.strokeStyle = isSelected ? '#ffffff' : ringColour;
      ctx.lineWidth = isSelected ? 2.4 : 1.6;
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (isMerge) {
        ctx.save();
        ctx.strokeStyle = 'rgba(196, 107, 255, 0.75)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.arc(point.x, point.y, radius + 4.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = PALETTE.text;
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillText(isInput ? 'IN' : isOutput ? 'OUT' : `n${node}`, point.x, point.y + 0.5);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = '500 8.5px "IBM Plex Mono", monospace';
      ctx.fillText(`L ${formatNumber(state[node] ?? 0)}`, point.x, point.y + radius + 11);
      if (delta[node] !== 0) {
        ctx.fillStyle = (delta[node] ?? 0) > 0 ? PALETTE.positive : PALETTE.negative;
        ctx.font = '600 10px "IBM Plex Mono", monospace';
        ctx.fillText(
          `${delta[node] > 0 ? '+' : '−'}${formatNumber(Math.abs(delta[node]))}`,
          point.x,
          point.y - radius - 9,
        );
      }
      if (isBranch) {
        ctx.fillStyle = PALETTE.blue;
        ctx.font = '600 8px "IBM Plex Mono", monospace';
        ctx.fillText('⋔', point.x + radius - 2, point.y - radius + 2);
      }
      ctx.restore();
    }

    // Hover ring
    if (this.hoverKey?.startsWith('edge-')) {
      const index = Number(this.hoverKey.split('-')[1]);
      const curve = this.geometry[index];
      if (curve) {
        const a = this.camera.worldToScreen(curve.a);
        const c = this.camera.worldToScreen(curve.c);
        const b = this.camera.worldToScreen(curve.b);
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(c.x, c.y, b.x, b.y);
        ctx.stroke();
        ctx.restore();
      }
    }

    this.gridPhase = (this.gridPhase + 0.15) % 44;
  }

  _drawGrid(now) {
    const ctx = this.ctx;
    const { width, height } = this.camera;
    ctx.save();
    ctx.fillStyle = 'rgba(95, 225, 255, 0.10)';
    const spacing = 44;
    const offsetX = (this.camera.offsetX * 0.15) % spacing;
    const offsetY = (this.camera.offsetY * 0.15) % spacing;
    for (let x = offsetX; x < width; x += spacing) {
      for (let y = offsetY; y < height; y += spacing) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
    const glow = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      20,
      width * 0.5,
      height * 0.45,
      Math.max(width, height) * 0.7,
    );
    glow.addColorStop(0, 'rgba(63, 140, 255, 0.05)');
    glow.addColorStop(1, 'rgba(3, 8, 15, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    void now;
    ctx.restore();
  }

  _hitTest(x, y) {
    if (!this.engine) return null;
    let best = null;
    for (let node = 0; node < this.engine.n; node++) {
      const world = this.engine.layout.positions.get(node);
      if (!world) continue;
      const point = this.camera.worldToScreen(world);
      const distance = Math.hypot(point.x - x, point.y - y);
      if (distance < 25 && (!best || distance < best.distance)) {
        best = { type: 'node', node, distance, screen: point };
      }
    }
    if (best) return best;

    let edgeBest = null;
    this.geometry.forEach((curve) => {
      const a = this.camera.worldToScreen(curve.a);
      const c = this.camera.worldToScreen(curve.c);
      const b = this.camera.worldToScreen(curve.b);
      for (let i = 0; i <= 20; i++) {
        const p = quadraticPoint(a, c, b, i / 20);
        const distance = Math.hypot(p.x - x, p.y - y);
        if (distance < 9 && (!edgeBest || distance < edgeBest.distance)) {
          edgeBest = { type: 'edge', edgeIndex: curve.index, distance, screen: p };
        }
      }
    });
    return edgeBest;
  }

  _localPoint(event) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  _onPointerDown(event) {
    const point = this._localPoint(event);
    this.canvas.setPointerCapture?.(event.pointerId);
    this.pointers.set(event.pointerId, point);
    this.moved = false;
    if (this.pointers.size === 1) {
      this.drag = { x: point.x, y: point.y };
    } else if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      this.pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y) };
      this.drag = null;
    }
  }

  _onPointerMove(event) {
    const point = this._localPoint(event);
    if (this.pointers.has(event.pointerId)) {
      this.pointers.set(event.pointerId, point);
      if (this.pointers.size === 1 && this.drag) {
        const dx = point.x - this.drag.x;
        const dy = point.y - this.drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 3) this.moved = true;
        this.camera.pan(dx, dy);
        this.drag = { x: point.x, y: point.y };
      } else if (this.pointers.size === 2 && this.pinch) {
        const [a, b] = [...this.pointers.values()];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        if (this.pinch.distance > 0) {
          this.camera.zoomAt(mid.x, mid.y, distance / this.pinch.distance);
        }
        this.pinch.distance = distance;
        this.moved = true;
      }
      return;
    }
    if (this.interactive) {
      const hit = this._hitTest(point.x, point.y);
      const key = this._hitKey(hit);
      if (key !== this.hoverKey) {
        this.hoverKey = key;
        this.canvas.style.cursor = hit ? 'pointer' : 'grab';
        this.onHover?.(hit ? this._hitInfo(hit) : null);
      }
    }
  }

  _onPointerUp(event) {
    const point = this._localPoint(event);
    this.pointers.delete(event.pointerId);
    this.pinch = null;
    if (this.pointers.size === 0) {
      this.drag = null;
      if (!this.moved && this.interactive) {
        const hit = this._hitTest(point.x, point.y);
        if (hit) this.onSelect?.(this._hitInfo(hit));
        else this.onSelect?.(null);
      }
    }
  }

  _onLeave() {
    if (this.pointers.size === 0) {
      this.hoverKey = null;
      this.onHover?.(null);
    }
  }

  _onWheel(event) {
    event.preventDefault();
    const point = this._localPoint(event);
    const factor = Math.exp(-event.deltaY * 0.0014);
    this.camera.zoomAt(point.x, point.y, Math.max(0.7, Math.min(1.4, factor)));
  }

  _onDoubleClick(event) {
    event.preventDefault();
    this.fit();
  }

  _hitKey(hit) {
    if (!hit) return null;
    return hit.type === 'node' ? `node-${hit.node}` : `edge-${hit.edgeIndex}`;
  }

  _hitInfo(hit) {
    if (!this.engine) return null;
    if (hit.type === 'node') {
      return {
        type: 'node',
        node: hit.node,
        screen: hit.screen,
        role:
          hit.node === 0 ? 'input' : hit.node === this.engine.n - 1 ? 'output' : 'internal',
      };
    }
    const [u, v, s] = this.engine.edges[hit.edgeIndex];
    return {
      type: 'edge',
      edgeIndex: hit.edgeIndex,
      u,
      v,
      s,
      screen: hit.screen,
    };
  }
}

function formatNumber(value) {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) >= 10000) return value.toExponential(1);
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(1);
}

export { PALETTE };
