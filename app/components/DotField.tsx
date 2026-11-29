"use client";

import { useEffect, useRef } from "react";

const GAP = 22;

const blobs = [
  { ax: 0.72, ay: 0.45, rx: 0.1, ry: 0.16, sx: 0.00011, sy: 0.00017, r: 230, p: 0 },
  { ax: 0.3, ay: 0.55, rx: 0.18, ry: 0.15, sx: 0.00008, sy: 0.00013, r: 180, p: 2 },
  { ax: 0.85, ay: 0.25, rx: 0.08, ry: 0.12, sx: 0.00014, sy: 0.0001, r: 140, p: 4 },
];

export function DotField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let onScreen = true;

    function draw(t: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      const centers = blobs.map((b) => ({
        x: (b.ax + Math.sin(t * b.sx + b.p) * b.rx) * w,
        y: (b.ay + Math.cos(t * b.sy + b.p) * b.ry) * h,
        r: b.r,
      }));
      for (let y = GAP / 2; y < h; y += GAP) {
        for (let x = GAP / 2; x < w; x += GAP) {
          let glow = 0;
          for (const c of centers) {
            const dx = x - c.x;
            const dy = y - c.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < c.r * c.r) glow = Math.max(glow, 1 - Math.sqrt(d2) / c.r);
          }
          if (glow > 0.02) {
            ctx.fillStyle = `rgba(25,194,181,${(0.12 + glow * 0.55).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, y, 1 + glow * 0.9, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = "rgba(15,19,22,0.09)";
            ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
          }
        }
      }
    }

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(reduce ? 4000 : performance.now());
    }

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (!onScreen || document.visibilityState !== "visible" || t - last < 33) return;
      last = t;
      draw(t);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    io.observe(canvas);
    resize();
    if (!reduce) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 [mask-image:radial-gradient(ellipse_85%_75%_at_60%_40%,black_50%,transparent_100%)]"
    >
      <canvas ref={ref} className="h-full w-full" />
    </div>
  );
}

export default DotField;
