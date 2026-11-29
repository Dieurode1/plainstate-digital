"use client";

import { useEffect, useRef } from "react";

type Node = { x: number; y: number; z: number; vx: number; vy: number; live: boolean };
type Packet = { a: number; b: number; t: number; dur: number };

type Props = {
  tone?: "light" | "deep";
  contained?: boolean;
};

const LINK = 150;
const MAX_AMBIENT = 2;
const FOCUS = 0.55;

const palettes = {
  light: { line: "15,19,22", lineMax: 0.1, live: "25,194,181", liveLine: 0.35, dot: "15,19,22", dotMax: 0.22 },
  deep: { line: "238,248,246", lineMax: 0.12, live: "63,216,200", liveLine: 0.45, dot: "238,248,246", dotMax: 0.35 },
};

export function NetworkField({ tone = "light", contained = false }: Props) {
  const farRef = useRef<HTMLCanvasElement>(null);
  const nearRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const farCanvas = farRef.current;
    const nearCanvas = nearRef.current;
    const fctx = farCanvas?.getContext("2d");
    const nctx = nearCanvas?.getContext("2d");
    if (!farCanvas || !nearCanvas || !fctx || !nctx) return;

    const c = palettes[tone];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let onScreen = true;
    let nodes: Node[] = [];
    let packets: Packet[] = [];
    let surge = 0;
    let untilNext = 1500;
    let px = 0;
    let py = 0;
    let mx = 0;
    let my = 0;

    function seed() {
      const count = Math.max(18, Math.min(80, Math.round((w * h) / 21000)));
      nodes = Array.from({ length: count }, (_, i) => {
        const live = i % 5 === 0;
        const z = live ? 0.7 + Math.random() * 0.3 : 0.3 + Math.random() * 0.7;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          z,
          vx: (Math.random() - 0.5) * 12 * z,
          vy: (Math.random() - 0.5) * 12 * z,
          live,
        };
      });
      packets = [];
    }

    function pos(n: Node) {
      const scroll = contained || reduce ? 0 : window.scrollY * 0.3 * (1 - n.z);
      return { x: n.x + mx * 24 * n.z, y: n.y + my * 16 * n.z + scroll };
    }

    function spawnPacket() {
      const live = nodes.map((n, i) => (n.live ? i : -1)).filter((i) => i >= 0);
      for (let tries = 0; tries < 12; tries++) {
        const a = live[Math.floor(Math.random() * live.length)];
        if (a === undefined) return false;
        const near: number[] = [];
        nodes.forEach((n, j) => {
          if (j !== a && Math.hypot(n.x - nodes[a].x, n.y - nodes[a].y) < LINK) near.push(j);
        });
        if (near.length) {
          const b = near[Math.floor(Math.random() * near.length)];
          packets.push({ a, b, t: 0, dur: 1300 + Math.random() * 700 });
          return true;
        }
      }
      return false;
    }

    function draw(t: number) {
      if (!fctx || !nctx) return;
      fctx.clearRect(0, 0, w, h);
      nctx.clearRect(0, 0, w, h);
      fctx.lineWidth = 1;
      nctx.lineWidth = 1;
      const boost = 1 + surge * 0.9;
      const p = nodes.map(pos);

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const d = Math.hypot(p[i].x - p[j].x, p[i].y - p[j].y);
          if (d > LINK) continue;
          const depth = Math.min(a.z, b.z);
          const k = (1 - d / LINK) * depth;
          const ctx = depth < FOCUS ? fctx : nctx;
          ctx.strokeStyle =
            a.live || b.live
              ? `rgba(${c.live},${Math.min(1, k * c.liveLine * boost).toFixed(3)})`
              : `rgba(${c.line},${(k * c.lineMax).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(p[i].x, p[i].y);
          ctx.lineTo(p[j].x, p[j].y);
          ctx.stroke();
        }
      }

      nodes.forEach((n, i) => {
        const { x, y } = p[i];
        const ctx = n.z < FOCUS ? fctx : nctx;
        if (n.live) {
          const pulse = (0.08 + 0.08 * (1 + Math.sin(t / 900 + i)) + surge * 0.22) * n.z;
          ctx.fillStyle = `rgba(${c.live},${Math.min(1, pulse).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, (6 + surge * 3) * n.z, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${c.live},${(0.85 * n.z).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, 2.2 * n.z + 0.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${c.dot},${(c.dotMax * n.z).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, 0.6 + 1.3 * n.z, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      for (const pk of packets) {
        const a = p[pk.a];
        const b = p[pk.b];
        if (!a || !b) continue;
        const e = pk.t < 0.5 ? 2 * pk.t * pk.t : 1 - Math.pow(-2 * pk.t + 2, 2) / 2;
        const x = a.x + (b.x - a.x) * e;
        const y = a.y + (b.y - a.y) * e;
        const fade = Math.sin(Math.PI * pk.t);
        nctx.fillStyle = `rgba(${c.live},${(0.18 * fade).toFixed(3)})`;
        nctx.beginPath();
        nctx.arc(x, y, 5, 0, Math.PI * 2);
        nctx.fill();
        nctx.fillStyle = `rgba(${c.live},${(0.95 * fade).toFixed(3)})`;
        nctx.beginPath();
        nctx.arc(x, y, 1.8, 0, Math.PI * 2);
        nctx.fill();
      }
    }

    function step(dt: number) {
      for (const n of nodes) {
        n.x += (n.vx * dt) / 1000;
        n.y += (n.vy * dt) / 1000;
        if (n.x < -30 || n.x > w + 30) n.vx *= -1;
        if (n.y < -30 || n.y > h + 30) n.vy *= -1;
      }
      for (const pk of packets) pk.t += dt / pk.dur;
      packets = packets.filter((pk) => pk.t < 1);
      surge = Math.max(0, surge - dt / 1800);
      mx += (px - mx) * 0.05;
      my += (py - my) * 0.05;
      untilNext -= dt;
      if (untilNext <= 0) {
        if (packets.length < MAX_AMBIENT) spawnPacket();
        untilNext = 2500 + Math.random() * 1500;
      }
    }

    function onBriefing() {
      if (!onScreen || reduce) return;
      surge = 1;
      for (let i = 0; i < 5; i++) spawnPacket();
    }

    function onPointer(e: PointerEvent) {
      px = (e.clientX / window.innerWidth - 0.5) * 2;
      py = (e.clientY / window.innerHeight - 0.5) * 2;
    }

    function resize() {
      if (!farCanvas || !nearCanvas || !fctx || !nctx) return;
      const rect = nearCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      for (const [cv, cx] of [[farCanvas, fctx], [nearCanvas, nctx]] as const) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
        cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      seed();
      draw(performance.now());
    }

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (!onScreen || document.visibilityState !== "visible") {
        last = t;
        return;
      }
      if (t - last < 33) return;
      step(Math.min(t - last, 100));
      last = t;
      draw(t);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(nearCanvas);
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    io.observe(nearCanvas);
    window.addEventListener("briefing:update", onBriefing);
    if (finePointer && !reduce) window.addEventListener("pointermove", onPointer);
    resize();
    if (!reduce) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("briefing:update", onBriefing);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [tone, contained]);

  const position = contained
    ? "absolute inset-0 [mask-image:radial-gradient(ellipse_90%_90%_at_70%_30%,black_40%,transparent_100%)]"
    : "absolute inset-y-0 left-1/2 w-screen -translate-x-1/2 [mask-image:radial-gradient(ellipse_85%_75%_at_60%_40%,black_50%,transparent_100%)]";

  return (
    <div aria-hidden="true" className={`pointer-events-none -z-10 ${position}`}>
      <canvas ref={farRef} className="absolute inset-0 h-full w-full blur-[1.6px]" />
      <canvas ref={nearRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

export default NetworkField;
