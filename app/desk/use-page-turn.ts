import { useLayoutEffect, useRef } from "react";

function drawTurn(ctx: CanvasRenderingContext2D, paper: HTMLElement, w: number, h: number, t: number) {
  const lift = Math.sin(Math.PI * t);
  const bottom = w * (1 - t);
  const tilt = Math.min(w * 0.42, h * 0.44) * (1 - t) ** 2;
  const bow = lift * w * 0.045;
  const spread = Math.cos(t * Math.PI / 2);
  const slope = tilt / h;
  const strips = 48;
  const start = tilt ? Math.max(0, 1 - (w - bottom) / tilt) : 0;
  const rows = Array.from({ length: strips + 1 }, (_, i) => {
    const v = start + (1 - start) * i / strips;
    const y = h * v;
    const x = bottom + tilt * (1 - v) + bow * (v - start) * (1 - v) * 4;
    const depth = Math.max(0, w - x);
    const reach = depth * spread;
    // Reflect the corner across the diagonal fold, then narrow the projection
    // as the free edge swings behind the spiral.
    const edge = x - reach * (1 - slope ** 2) / (1 + slope ** 2);
    const rise = reach * (2 * slope / (1 + slope ** 2) + 0.10 * lift);
    const bend = reach * lift * (v - 0.5) * 0.28;
    return { x, y, edge, tip: y - rise + bend, bend };
  });
  const first = rows[0];
  const last = rows[strips];
  const boundary = rows.map(({ x, y }) => `${x}px ${y}px`).join(",");
  paper.style.clipPath = `polygon(0 0,100% 0,${boundary},0 100%)`;
  ctx.clearRect(-w * 0.5, -h * 0.25, w * 2, h * 1.5);
  if (!lift || t === 1) return;

  const shape = new Path2D();
  shape.moveTo(first.x, first.y);
  for (const row of rows) shape.lineTo(row.x, row.y);
  shape.quadraticCurveTo(last.x, last.y + last.bend, last.edge, last.tip);
  for (let i = strips - 1; i >= 0; i--) shape.lineTo(rows[i].edge, rows[i].tip);
  shape.quadraticCurveTo(first.x, first.y + first.bend, first.x, first.y);
  shape.closePath();

  ctx.save();
  ctx.shadowColor = "rgba(57,43,22,0.34)";
  ctx.shadowBlur = (3 + 18 * lift) * ctx.getTransform().a;
  ctx.shadowOffsetX = 12 * lift * ctx.getTransform().a;
  ctx.shadowOffsetY = 7 * lift * ctx.getTransform().a;
  ctx.fillStyle = "#fffbed";
  ctx.fill(shape);
  ctx.restore();

  ctx.save();
  ctx.clip(shape);
  ctx.strokeStyle = "#87a5bc45";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = 26; y < h; y += 27) {
    if (y <= first.y) continue;
    const row = rows[Math.round((y - first.y) / (h - first.y) * strips)];
    ctx.moveTo(row.x, y);
    ctx.quadraticCurveTo(row.x, y + row.bend, row.edge, y + row.tip - row.y);
  }
  ctx.stroke();

  const radius = Math.max(1, w * lift * 0.24);
  const light = ctx.createLinearGradient(bottom, h, bottom - radius, h - slope * radius);
  light.addColorStop(0, "#794d2444");
  light.addColorStop(0.28, "#fffef4bb");
  light.addColorStop(0.67, "#97754d18");
  light.addColorStop(1, "#71532c33");
  ctx.fillStyle = light;
  ctx.fill(shape);
  ctx.restore();
  ctx.strokeStyle = "#80624255";
  ctx.lineWidth = 0.8;
  ctx.stroke(shape);
}

export function usePageTurn(pageKey: string) {
  const sheet = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const fold = useRef<HTMLCanvasElement>(null);

  function prepareTurn(backward: boolean) {
    const current = sheet.current;
    const layer = overlay.current;
    if (!current || !layer || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const copy = current.cloneNode(true) as HTMLDivElement;
    copy.style.removeProperty("clip-path");
    const canvases = current.querySelectorAll("canvas");
    copy.querySelectorAll("canvas").forEach((canvas, i) => {
      const source = canvases[i];
      if (source.width && source.height) canvas.getContext("2d")?.drawImage(source, 0, 0);
    });
    layer.dataset.direction = backward ? "back" : "forward";
    layer.replaceChildren(copy);
    const inside = copy.querySelector(".inside");
    if (inside) inside.scrollTop = current.querySelector(".inside")?.scrollTop ?? 0;
  }

  useLayoutEffect(() => {
    const layer = overlay.current;
    const live = sheet.current;
    const copy = layer?.firstElementChild;
    const curl = fold.current;
    if (!layer || !copy || !live || !curl) return;
    const backward = layer.dataset.direction === "back";
    const paper = backward ? live : (copy as HTMLElement);
    const w = live.offsetWidth;
    const h = live.offsetHeight;
    const ctx = curl.getContext("2d");
    if (!ctx || !w || !h) {
      copy.remove();
      return;
    }
    const scale = Math.min(2, window.devicePixelRatio);
    curl.width = Math.round(w * 1.75 * scale);
    curl.height = Math.round(h * 1.3 * scale);
    ctx.setTransform(scale, 0, 0, scale, w * scale * 0.5, h * scale * 0.25);
    const duration = paper.classList.contains("cover-page") ? 1050 : 700;
    const start = performance.now();
    let frame = 0;
    const clear = () => {
      cancelAnimationFrame(frame);
      paper.style.removeProperty("clip-path");
      curl.width = 0;
      copy.remove();
    };
    const tick = (now: number) => {
      const elapsed = Math.max(0, (now - start) / duration);
      if (elapsed >= 1) return clear();
      const t = backward ? 1 - elapsed : elapsed;
      drawTurn(ctx, paper, w, h, t * t * (3 - 2 * t));
      frame = requestAnimationFrame(tick);
    };
    tick(start);
    return clear;
  }, [pageKey]);

  return { sheet, overlay, fold, prepareTurn };
}
