export class Camera2D {
  constructor() {
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.width = 1;
    this.height = 1;
    this.minScale = 0.12;
    this.maxScale = 5;
  }

  setViewport(width, height) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
  }

  worldToScreen(point) {
    return {
      x: point.x * this.scale + this.offsetX,
      y: point.y * this.scale + this.offsetY,
    };
  }

  screenToWorld(point) {
    return {
      x: (point.x - this.offsetX) / this.scale,
      y: (point.y - this.offsetY) / this.scale,
    };
  }

  fit(bounds, padding = 56) {
    const minX = bounds?.minX ?? 0;
    const minY = bounds?.minY ?? 0;
    const maxX = bounds?.maxX ?? this.width;
    const maxY = bounds?.maxY ?? this.height;
    const bx = maxX - minX || 1;
    const by = maxY - minY || 1;
    const fitScale = Math.min(
      (this.width - padding * 2) / bx,
      (this.height - padding * 2) / by,
    );
    this.scale = Math.min(this.maxScale, Math.max(this.minScale, fitScale || 1));
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    this.offsetX = this.width / 2 - cx * this.scale;
    this.offsetY = this.height / 2 - cy * this.scale;
  }

  zoomAt(screenX, screenY, factor) {
    const before = this.screenToWorld({ x: screenX, y: screenY });
    this.scale = Math.min(this.maxScale, Math.max(this.minScale, this.scale * factor));
    this.offsetX = screenX - before.x * this.scale;
    this.offsetY = screenY - before.y * this.scale;
  }

  pan(dx, dy) {
    this.offsetX += dx;
    this.offsetY += dy;
  }

  zoomCenter(factor) {
    this.zoomAt(this.width / 2, this.height / 2, factor);
  }
}
