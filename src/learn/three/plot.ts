/** Мини-график на canvas: оси, сетка, несколько кривых, вертикальный маркер. Без зависимостей. */
export interface PlotSeries {
  points: ArrayLike<number>; // x0, y0, x1, y1, …
  color: string;
  width?: number;
  dashed?: boolean;
}

export interface PlotOptions {
  xRange: [number, number];
  yRange: [number, number];
  series: PlotSeries[];
  xLabel?: string;
  yLabel?: string;
  markerX?: number;
  markerColor?: string;
  dots?: { x: number; y: number; color: string }[];
  /** Подписи на оси X: [значение, текст]. */
  xTicks?: [number, string][];
}

export function drawPlot(canvas: HTMLCanvasElement, o: PlotOptions) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = canvas.clientWidth;
  const cssH = canvas.clientHeight;
  if (cssW === 0 || cssH === 0) return;
  if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
  }
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);

  const padL = 34, padR = 10, padT = 10, padB = o.xLabel || o.xTicks ? 24 : 10;
  const W = cssW - padL - padR;
  const H = cssH - padT - padB;
  const [x0, x1] = o.xRange;
  const [y0, y1] = o.yRange;
  const X = (x: number) => padL + ((x - x0) / (x1 - x0)) * W;
  const Y = (y: number) => padT + (1 - (y - y0) / (y1 - y0)) * H;

  ctx.strokeStyle = '#2c3850';
  ctx.lineWidth = 1;
  ctx.strokeRect(padL, padT, W, H);
  if (y0 < 0 && y1 > 0) {
    ctx.beginPath();
    ctx.moveTo(padL, Y(0));
    ctx.lineTo(padL + W, Y(0));
    ctx.stroke();
  }

  ctx.fillStyle = '#8c97ad';
  ctx.font = '11px system-ui, sans-serif';
  if (o.yLabel) ctx.fillText(o.yLabel, 4, padT + 10);
  if (o.xLabel) ctx.fillText(o.xLabel, padL + W - ctx.measureText(o.xLabel).width, cssH - 6);
  for (const [x, label] of o.xTicks ?? []) {
    if (x < x0 || x > x1) continue;
    ctx.fillText(label, X(x) - ctx.measureText(label).width / 2, cssH - 6);
    ctx.strokeStyle = '#222c40';
    ctx.beginPath();
    ctx.moveTo(X(x), padT);
    ctx.lineTo(X(x), padT + H);
    ctx.stroke();
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(padL, padT, W, H);
  ctx.clip();
  for (const s of o.series) {
    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.width ?? 2;
    ctx.setLineDash(s.dashed ? [5, 4] : []);
    ctx.beginPath();
    for (let i = 0; i + 1 < s.points.length; i += 2) {
      const px = X(s.points[i]);
      const py = Y(s.points[i + 1]);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);
  if (o.markerX !== undefined) {
    ctx.strokeStyle = o.markerColor ?? '#f5b942';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(X(o.markerX), padT);
    ctx.lineTo(X(o.markerX), padT + H);
    ctx.stroke();
  }
  for (const d of o.dots ?? []) {
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.arc(X(d.x), Y(d.y), 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Кольцевой буфер точек (t, y) для «живого» графика. */
export class Trace {
  private data: number[] = [];
  constructor(private window: number) {}
  push(t: number, y: number) {
    this.data.push(t, y);
    while (this.data.length > 2 && this.data[0] < t - this.window) this.data.splice(0, 2);
  }
  clear() { this.data = []; }
  get points(): number[] { return this.data; }
  range(now: number): [number, number] { return [Math.max(0, now - this.window), Math.max(this.window, now)]; }
}

/** Точки функции на отрезке. */
export function sample(f: (x: number) => number, a: number, b: number, n = 300): number[] {
  const out: number[] = [];
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    out.push(x, f(x));
  }
  return out;
}
