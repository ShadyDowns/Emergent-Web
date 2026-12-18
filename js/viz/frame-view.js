const CHAIN_COLOURS = [
  '#5fe1ff',
  '#7b8cff',
  '#c46bff',
  '#37f2c9',
  '#ffb347',
  '#ff6fae',
];

const SIGN_POSITIVE = '#5fe1ff';
const SIGN_NEGATIVE = '#ff9b45';

export class FrameView {
  constructor({ canvas, engine, interactive = true, onSelect = null, onHover = null }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.engine = engine;
    this.interactive = interactive;
    this.onSelect = onSelect;
    this.onHover = onHover;
    this.selected = null;
    this.snapshot = null;
    this.hoverKey = null;
    this.yaw = 0.66;
    this.pitch = -0.38;
    this.scale = 20;
    this.panX = 0;
    this.panY = 0;
    this.width = 1;
    this.height = 1;
    this.dpr = Math.min(2.5, window.devicePixelRatio || 1);
    this.pointers = new Map();
    this.drag = null;
    this.pinch = null;
    this.moved = false;
    this.raf = null;
    this.lastStepAt = 0;

    this._frame = this._frame.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onWheel = this._onWheel.bind(this);
    this._onLeave = this._onLeave.bind(this);
    this._onDoubleClick = this._onDoubleClick.bind(this);
    this._resize = this._resize.bind(this);

    this.resizeObserver = new ResizeObserver(() => this._resize());
    this.resizeObserver.observe(canvas);
    this._resize();
    if (engine) this.setEngine(engine);
    if (interactive) this._bind();
    this.start();
  }

  _bind() {
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerup', this._onPointerUp);
    this.canvas.addEventListener('pointercancel', this._onPointerUp);
    this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
    this.canvas.addEventListener('pointerleave', this._onLeave);
    this.canvas.addEventListener('dblclick', this._onDoubleClick);
  }

  setEngine(engine) {
    this.engine = engine;
    this.selected = null;
    this.snapshot = null;
    this.resetView();
  }

  setSnapshot(snapshot) {
    this.snapshot = snapshot;
    this.lastStepAt = 0;
  }

  setSelected(selection) {
    this.selected = selection;
  }

  onStep() {
    this.lastStepAt = performance.now();
  }

  resetView() {
    this.yaw = 0.66;
    this.pitch = -0.38;
    this.panX = 0;
    this.panY = 0;
    this.fit();
  }

  fit() {
    if (!this.engine) return;
    const state = this.snapshot ?? this.engine.last;
    const { positions } = state;
    if (!positions?.length) return;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const chain of positions) {
      for (const point of chain) {
        const p = this._rotate(point);
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        minY = Math.min(minY, p.y);
        maxY = Math.max(maxY, p.y);
      }
    }
    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);
    this.scale = Math.min((this.width - 130) / spanX, (this.height - 110) / spanY);
    this.scale = Math.max(6, Math.min(90, this.scale));
    this.centerX = (minX + maxX) / 2;
    this.centerY = (minY + maxY) / 2;
  }

  zoomBy(factor) {
    this.scale = Math.max(5, Math.min(160, this.scale * factor));
  }

  resizeNow() {
    this._resize();
  }

  _resize() {
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    this.width = width;
    this.height = height;
    this.dpr = Math.min(2.5, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(width * this.dpr);
    this.canvas.height = Math.round(height * this.dpr);
    if (this.engine) {
      const first = !this._hasSize;
      this._hasSize = true;
      if (first) {
        setTimeout(() => this.fit(), 0);
      }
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
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerup', this._onPointerUp);
    this.canvas.removeEventListener('pointercancel', this._onPointerUp);
    this.canvas.removeEventListener('wheel', this._onWheel);
    this.canvas.removeEventListener('pointerleave', this._onLeave);
    this.canvas.removeEventListener('dblclick', this._onDoubleClick);
  }

  _frame(now) {
    this._render(now);
    this.raf = requestAnimationFrame(this._frame);
  }

  _rotate(point) {
    const [x, y, z] = point;
    const cy = Math.cos(this.yaw);
    const sy = Math.sin(this.yaw);
    const cp = Math.cos(this.pitch);
    const sp = Math.sin(this.pitch);
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const y1 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    return { x: x1, y: y1, z: z2 };
  }

  _project(point) {
    const rotated = this._rotate(point);
    const scale = this.scale;
    return {
      x: this.width / 2 + (rotated.x - (this.centerX ?? 0)) * scale + this.panX,
      y: this.height / 2 - (rotated.y - (this.centerY ?? 0)) * scale + this.panY,
      z: rotated.z,
    };
  }

  _render(now) {
    const ctx = this.ctx;
    const { width, height } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (!this.engine) return;
    const state = this.snapshot ?? this.engine.last;
    const { positions, signs } = state;
    if (!positions) return;
    const active = new Set(
      (state.activeSegments ?? []).map(({ chain, segment }) => `${chain}-${segment}`),
    );
    const glow = state.step === this.engine.last.step
      ? Math.max(0, 1 - (now - this.lastStepAt) / 900)
      : 0;

    this._drawGrid(ctx, width, height);
    this._drawAxes(ctx);

    // Build depth-sorted segment list.
    const segments = [];
    for (let c = 0; c < positions.length; c++) {
      for (let i = 0; i < positions[c].length - 1; i++) {
        const a = this._project(positions[c][i]);
        const b = this._project(positions[c][i + 1]);
        segments.push({
          chain: c,
          segment: i,
          sign: signs[c][i],
          a,
          b,
          depth: (a.z + b.z) / 2,
          key: `${c}-${i}`,
        });
      }
    }
    segments.sort((s1, s2) => s1.depth - s2.depth);

    for (const segment of segments) {
      const selected =
        this.selected?.chain === segment.chain && this.selected?.segment === segment.segment;
      const focused = this.hoverKey === segment.key || selected;
      const isActive = active.has(segment.key);
      const colour = segment.sign > 0 ? SIGN_POSITIVE : SIGN_NEGATIVE;
      const alpha = 0.55 + Math.min(0.4, Math.max(-0.3, segment.depth / 40));
      ctx.save();
      ctx.strokeStyle = colour;
      ctx.globalAlpha = focused ? 1 : Math.min(1, alpha);
      ctx.lineWidth = focused ? 3.6 : isActive ? 2.8 : 1.9;
      ctx.shadowColor = isActive ? colour : 'transparent';
      ctx.shadowBlur = isActive ? 12 + glow * 10 : focused ? 8 : 0;
      ctx.beginPath();
      ctx.moveTo(segment.a.x, segment.a.y);
      ctx.lineTo(segment.b.x, segment.b.y);
      ctx.stroke();
      ctx.restore();

      if (focused) {
        ctx.save();
        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(segment.a.x, segment.a.y);
        ctx.lineTo(segment.b.x, segment.b.y);
        ctx.stroke();
        ctx.restore();
      }
      // Sign dot at the segment midpoint.
      const mx = (segment.a.x + segment.b.x) / 2;
      const my = (segment.a.y + segment.b.y) / 2;
      ctx.save();
      ctx.fillStyle = colour;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(mx, my, focused ? 3 : 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Chain roots and identity labels.
    positions.forEach((chain, c) => {
      const root = this._project(chain[0]);
      const colour = CHAIN_COLOURS[c % CHAIN_COLOURS.length];
      ctx.save();
      ctx.fillStyle = colour;
      ctx.shadowColor = colour;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(root.x, root.y, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.font = '600 9px "IBM Plex Mono", monospace';
      ctx.fillText(`C${c}`, root.x + 8, root.y - 6);
      ctx.restore();
    });

    // Intersections, depth-sorted.
    const intersections = (state.intersectionPoints ?? [])
      .map((entry) => ({
        ...entry,
        projected: this._project(entry.position),
      }))
      .sort((a, b) => a.projected.z - b.projected.z);

    for (const entry of intersections) {
      const point = entry.projected;
      const pulse = 0.5 + 0.5 * Math.sin(now / 380 + point.x * 0.1);
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.strokeStyle = '#c46bff';
      ctx.fillStyle = `rgba(196, 107, 255, ${0.16 + pulse * 0.2})`;
      ctx.lineWidth = 1.4;
      ctx.shadowColor = '#c46bff';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(0, 0, 6 + pulse * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (entry.chains.length > 1) {
        ctx.fillStyle = '#e7d7ff';
        ctx.font = '600 8px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(entry.chains.map((c) => `C${c}`).join('·'), 0, -11);
      }
      ctx.restore();
    }
  }

  _drawGrid(ctx, width, height) {
    ctx.save();
    ctx.fillStyle = 'rgba(95, 225, 255, 0.09)';
    for (let x = 0; x < width; x += 46) {
      for (let y = 0; y < height; y += 46) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
    const glow = ctx.createRadialGradient(
      width / 2,
      height / 2,
      20,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.7,
    );
    glow.addColorStop(0, 'rgba(55, 242, 201, 0.05)');
    glow.addColorStop(1, 'rgba(3, 8, 15, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  _drawAxes(ctx) {
    const origin = this._project([0, 0, 0]);
    const axes = [
      { point: [14, 0, 0], label: 'X', colour: 'rgba(95, 225, 255, 0.35)' },
      { point: [0, 14, 0], label: 'Y', colour: 'rgba(55, 242, 201, 0.35)' },
      { point: [0, 0, 14], label: 'Z', colour: 'rgba(196, 107, 255, 0.3)' },
    ];
    ctx.save();
    ctx.lineWidth = 1;
    ctx.font = '500 8px "IBM Plex Mono", monospace';
    axes.forEach((axis) => {
      const end = this._project(axis.point);
      ctx.strokeStyle = axis.colour;
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
      ctx.fillStyle = axis.colour;
      ctx.fillText(axis.label, end.x + 4, end.y);
    });
    ctx.restore();
  }

  _hitTest(x, y) {
    if (!this.engine) return null;
    const state = this.snapshot ?? this.engine.last;
    const { positions } = state;
    let best = null;
    for (let c = 0; c < positions.length; c++) {
      for (let i = 0; i < positions[c].length - 1; i++) {
        const a = this._project(positions[c][i]);
        const b = this._project(positions[c][i + 1]);
        const distance = pointSegmentDistance(x, y, a, b);
        if (distance < 11 && (!best || distance < best.distance)) {
          best = {
            type: 'segment',
            chain: c,
            segment: i,
            distance,
            screen: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
          };
        }
      }
    }
    return best;
  }

  _info(hit) {
    const state = this.snapshot ?? this.engine.last;
    const sign = state.signs[hit.chain][hit.segment];
    const orientation = state.orientations[hit.chain][hit.segment];
    return {
      type: 'segment',
      chain: hit.chain,
      segment: hit.segment,
      sign,
      orientation,
      position: state.positions[hit.chain][hit.segment],
      next: state.positions[hit.chain][hit.segment + 1],
      screen: hit.screen,
    };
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
      this.drag = { x: point.x, y: point.y, pan: event.shiftKey };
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
        if (this.drag.pan) {
          this.panX += dx;
          this.panY += dy;
        } else {
          this.yaw += dx * 0.008;
          this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch - dy * 0.006));
        }
        this.drag = { x: point.x, y: point.y, pan: this.drag.pan };
      } else if (this.pointers.size === 2 && this.pinch) {
        const [a, b] = [...this.pointers.values()];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (this.pinch.distance > 0) this.scale *= distance / this.pinch.distance;
        this.scale = Math.max(5, Math.min(160, this.scale));
        this.pinch.distance = distance;
        this.moved = true;
      }
      return;
    }
    const hit = this._hitTest(point.x, point.y);
    const key = hit ? `${hit.chain}-${hit.segment}` : null;
    if (key !== this.hoverKey) {
      this.hoverKey = key;
      this.canvas.style.cursor = hit ? 'pointer' : 'grab';
      this.onHover?.(hit ? this._info(hit) : null);
    }
  }

  _onPointerUp(event) {
    const point = this._localPoint(event);
    this.pointers.delete(event.pointerId);
    this.pinch = null;
    if (this.pointers.size === 0) {
      this.drag = null;
      if (!this.moved) {
        const hit = this._hitTest(point.x, point.y);
        this.onSelect?.(hit ? this._info(hit) : null);
      }
    }
  }

  _onWheel(event) {
    event.preventDefault();
    const factor = Math.exp(-event.deltaY * 0.0014);
    this.scale = Math.max(5, Math.min(160, this.scale * Math.max(0.75, Math.min(1.33, factor))));
  }

  _onLeave() {
    if (this.pointers.size === 0) {
      this.hoverKey = null;
      this.onHover?.(null);
    }
  }

  _onDoubleClick(event) {
    event.preventDefault();
    this.resetView();
  }
}

function pointSegmentDistance(x, y, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSq = dx * dx + dy * dy || 1;
  let t = ((x - a.x) * dx + (y - a.y) * dy) / lengthSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(x - (a.x + t * dx), y - (a.y + t * dy));
}

export { CHAIN_COLOURS };
