"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type Tile = { name: string; detail: string; value: string; sx: number; sy: number; r: number; tag?: boolean };

const tiles: Tile[] = [
  { name: "Accounting", detail: "Cash on hand", value: "$84,300", sx: 40, sy: 18, r: -6 },
  { name: "Invoices", detail: "Revenue this month", value: "$48,210", sx: 70, sy: 30, r: 5, tag: true },
  { name: "Point of sale", detail: "Orders today", value: "38", sx: 86, sy: 40, r: 4 },
  { name: "Customer list", detail: "Active customers", value: "1,204", sx: 64, sy: 70, r: -4 },
  { name: "Spreadsheet", detail: "Revenue (updated Sunday)", value: "$51,900", sx: 46, sy: 62, r: -3, tag: true },
  { name: "Payroll", detail: "Next run", value: "Fri · $22,600", sx: 18, sy: 86, r: 7 },
  { name: "Scheduling", detail: "Jobs this week", value: "57", sx: 26, sy: 44, r: -5 },
  { name: "Email", detail: "Unread from clients", value: "19", sx: 10, sy: 14, r: 3 },
];

// Phone version: how far each tile starts out of place (px) and its starting tilt
const mobileOffsets = [
  { dx: -14, dy: 10, r: -6 },
  { dx: 16, dy: -8, r: 5 },
  { dx: -10, dy: 14, r: 4 },
  { dx: 12, dy: 6, r: -4 },
  { dx: -16, dy: -6, r: -3 },
  { dx: 10, dy: 12, r: 7 },
  { dx: -8, dy: -10, r: -5 },
  { dx: 14, dy: 8, r: 3 },
];

const ring = tiles.map((_, i) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / tiles.length;
  return { x: 50 + 38 * Math.cos(a), y: 50 + 40 * Math.sin(a) };
});

const ANSWER = "The $3,690 gap is card sales that never got an invoice.";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => x * x * (3 - 2 * x);

// Think for a moment, then type the answer once everything is connected
function useTyping(connected: boolean, reduce: boolean) {
  const [typed, setTyped] = useState(0);
  useEffect(() => {
    if (!connected) {
      const t = setTimeout(() => setTyped(0), 0);
      return () => clearTimeout(t);
    }
    if (reduce) {
      const t = setTimeout(() => setTyped(ANSWER.length), 0);
      return () => clearTimeout(t);
    }
    let id: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      let i = 0;
      id = setInterval(() => {
        i += 1;
        setTyped(i);
        if (i >= ANSWER.length && id) clearInterval(id);
      }, 22);
    }, 900);
    return () => {
      clearTimeout(start);
      if (id) clearInterval(id);
    };
  }, [connected, reduce]);
  return typed;
}

// Scroll progress for an element: 0 when it enters, 1 when it's well into view
function useScrollProgress(
  ref: React.RefObject<HTMLDivElement | null>,
  span: number,
  onProgress: (p: number) => void,
  deps: unknown[] = []
) {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => setReduce(true), 0);
      onProgress(1);
      return () => clearTimeout(t);
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      onProgress(clamp((vh * 0.85 - r.top) / (vh * span)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return reduce;
}

function TileBody({ t }: { t: Tile }) {
  return (
    <>
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{t.name}</p>
      <p className="mt-0.5 text-[12px] leading-snug text-muted">{t.detail}</p>
      <p className="mt-1 text-[18px] font-medium tracking-tight text-foreground">{t.value}</p>
    </>
  );
}

function Tags() {
  return (
    <span className="relative mt-2 block h-5 w-[108px]">
      <span
        className="absolute inset-0 whitespace-nowrap rounded bg-sand px-1.5 font-mono text-[10px] uppercase leading-5 tracking-wider text-[#7a5a1e]"
        style={{ opacity: "clamp(0, calc(1 - (var(--p, 0) - 0.45) * 8), 1)" }}
      >
        Doesn&apos;t match
      </span>
      <span
        className="absolute inset-0 whitespace-nowrap rounded bg-accent-tint px-1.5 font-mono text-[10px] uppercase leading-5 tracking-wider text-accent"
        style={{ opacity: "clamp(0, calc((var(--p, 0) - 0.55) * 8), 1)" }}
      >
        Matched
      </span>
    </span>
  );
}

function ReadMarks({ th }: { th: number }) {
  const readStyle = { opacity: `clamp(0, calc((var(--p, 0) - ${th}) * 12), 1)` };
  return (
    <>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[10px] ring-1 ring-live" style={readStyle} />
      <span aria-hidden="true" className="absolute right-2.5 top-2 font-mono text-[11px] text-accent" style={readStyle}>
        ✓
      </span>
    </>
  );
}

function OneView({ typed }: { typed: number }) {
  const reading = typed === 0;
  return (
    <>
      <p className="eyebrow flex items-center gap-2">
        <span className="live-dot h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
        One view
      </p>
      <p className="mt-2 text-[13px] text-muted">Revenue this month</p>
      <p className="mt-1 text-[32px] font-light tracking-tight text-foreground">$51,900</p>
      <div className="mt-3 min-h-[56px] border-t border-line pt-3 text-[13px] leading-snug">
        {reading ? (
          <span className="flex items-center gap-2 text-muted">
            <span className="flex gap-1" aria-hidden="true">
              <span className="thinking-dot inline-block" />
              <span className="thinking-dot inline-block" />
              <span className="thinking-dot inline-block" />
            </span>
            Reading 8 sources
          </span>
        ) : (
          <>
            <span className="text-foreground">{ANSWER.slice(0, typed)}</span>
            {typed >= ANSWER.length && <span className="text-muted"> Checked across 8 sources.</span>}
          </>
        )}
      </div>
    </>
  );
}

// ---------- Phone version ----------
function MobileScene() {
  const ref = useRef<HTMLDivElement>(null);
  const connRef = useRef(false);
  const [connected, setConnected] = useState(false);

  const reduce = useScrollProgress(ref, 0.75, (p) => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--p", ease(p).toFixed(4));
    el.style.setProperty("--q", ease(clamp((p - 0.55) / 0.35)).toFixed(4));
    if (!connRef.current && p >= 0.92) {
      connRef.current = true;
      setConnected(true);
    } else if (connRef.current && p < 0.6) {
      connRef.current = false;
      setConnected(false);
    }
  });
  const typed = useTyping(connected, reduce);

  return (
    <div ref={ref} className="mt-10 sm:hidden">
      <div className="relative mb-4 h-7">
        <span
          className="absolute left-0 top-0 whitespace-nowrap rounded-full bg-sand px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#7a5a1e]"
          style={{ opacity: "clamp(0, calc(1 - (var(--p, 0) - 0.4) * 6), 1)" }}
        >
          ≠ Two revenue totals don&apos;t match
        </span>
        <span
          className="absolute left-0 top-0 whitespace-nowrap rounded-full bg-accent-tint px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-accent"
          style={{ opacity: "clamp(0, calc((var(--p, 0) - 0.6) * 6), 1)" }}
        >
          ✓ Matched automatically
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {tiles.map((t, i) => {
          const o = mobileOffsets[i];
          return (
            <div
              key={t.name}
              className="glass-card relative px-3.5 py-3"
              style={
                {
                  "--dx": `${o.dx}px`,
                  "--dy": `${o.dy}px`,
                  "--r": `${o.r}deg`,
                  transform:
                    "translate(calc(var(--dx) * (1 - var(--p, 0))), calc(var(--dy) * (1 - var(--p, 0)))) rotate(calc(var(--r) * (1 - var(--p, 0))))",
                } as CSSProperties
              }
            >
              <ReadMarks th={0.45 + i * 0.045} />
              <TileBody t={t} />
              {t.tag && <Tags />}
            </div>
          );
        })}
      </div>

      <div className="relative mx-auto h-12 w-px" aria-hidden="true">
        <span className="absolute inset-0 origin-top bg-live" style={{ transform: "scaleY(var(--q, 0))" }} />
        {connected && !reduce && <span className="drop-packet absolute -left-[2.5px] top-0 h-1.5 w-1.5 rounded-full bg-live" />}
      </div>

      <div
        className="glass-card p-5"
        style={{ opacity: "calc(0.35 + 0.65 * var(--q, 0))", transform: "scale(calc(0.97 + 0.03 * var(--q, 0)))" }}
      >
        <OneView typed={typed} />
      </div>
    </div>
  );
}

// ---------- Desktop version ----------
function DesktopScene() {
  const stageRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const connRef = useRef(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [connected, setConnected] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const ro = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(stage);
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    io.observe(stage);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const reduce = useScrollProgress(
    stageRef,
    0.6,
    (p) => {
      const stage = stageRef.current;
      if (!stage) return;
      const q = clamp((p - 0.45) / 0.4);
      const c = clamp((p - 0.6) / 0.35);
      stage.style.setProperty("--p", ease(p).toFixed(4));
      stage.style.setProperty("--c", ease(c).toFixed(4));
      lineRefs.current.forEach((l) => {
        if (l) l.style.strokeDashoffset = (1 - ease(q)).toFixed(4);
      });
      if (!connRef.current && p >= 0.92) {
        connRef.current = true;
        setConnected(true);
      } else if (connRef.current && p < 0.6) {
        connRef.current = false;
        setConnected(false);
      }
    },
    [size.w]
  );
  const typed = useTyping(connected, reduce);

  const mid = { x: (70 + 46) / 2, y: (30 + 62) / 2 };
  const fadeEarly = { opacity: "clamp(0, calc(1 - var(--p, 0) * 3), 1)" };

  return (
    <div ref={stageRef} className="relative mt-14 hidden h-[460px] sm:block">
      {size.w > 0 && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden="true">
          <line
            x1={0.7 * size.w}
            y1={0.3 * size.h}
            x2={0.46 * size.w}
            y2={0.62 * size.h}
            stroke="#c9a46a"
            strokeWidth={1.2}
            strokeDasharray="4 5"
            style={fadeEarly}
          />
          {ring.map((pt, i) => (
            <line
              key={i}
              ref={(el) => {
                lineRefs.current[i] = el;
              }}
              x1={(pt.x / 100) * size.w}
              y1={(pt.y / 100) * size.h}
              x2={size.w / 2}
              y2={size.h / 2}
              pathLength={1}
              stroke="var(--live)"
              strokeOpacity={0.55}
              strokeWidth={1.2}
              strokeDasharray="1"
              strokeDashoffset="1"
            />
          ))}
          {connected &&
            inView &&
            !reduce &&
            ring.map((pt, i) => {
              const x1 = (pt.x / 100) * size.w;
              const y1 = (pt.y / 100) * size.h;
              return (
                <circle key={`pk-${i}`} r={2.6} fill="var(--live)" opacity={0}>
                  <animateMotion
                    dur="4.8s"
                    begin={`${i * 0.6}s`}
                    repeatCount="indefinite"
                    keyPoints="0;1;1"
                    keyTimes="0;0.25;1"
                    calcMode="linear"
                    path={`M ${x1} ${y1} L ${size.w / 2} ${size.h / 2}`}
                  />
                  <animate attributeName="opacity" dur="4.8s" begin={`${i * 0.6}s`} repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;0.04;0.21;0.25;1" />
                </circle>
              );
            })}
        </svg>
      )}

      <span
        aria-hidden="true"
        className="absolute rounded-full bg-sand px-2 py-0.5 font-mono text-[12px] text-[#7a5a1e]"
        style={{ left: `${mid.x}%`, top: `${mid.y}%`, transform: "translate(-50%, -50%)", ...fadeEarly }}
      >
        ≠
      </span>

      {tiles.map((t, i) => (
        <div
          key={t.name}
          className="glass-card absolute w-[160px] px-3.5 py-3"
          style={
            {
              "--sx": `${t.sx}%`,
              "--sy": `${t.sy}%`,
              "--rx": `${ring[i].x}%`,
              "--ry": `${ring[i].y}%`,
              "--r": `${t.r}deg`,
              left: "calc(var(--sx) * (1 - var(--p, 0)) + var(--rx) * var(--p, 0))",
              top: "calc(var(--sy) * (1 - var(--p, 0)) + var(--ry) * var(--p, 0))",
              transform: "translate(-50%, -50%) rotate(calc(var(--r) * (1 - var(--p, 0))))",
            } as CSSProperties
          }
        >
          <ReadMarks th={0.5 + i * 0.045} />
          <TileBody t={t} />
          {t.tag && <Tags />}
        </div>
      ))}

      <div
        className="glass-card absolute left-1/2 top-1/2 w-[280px] p-5"
        style={{ opacity: "var(--c, 0)", transform: "translate(-50%, -50%) scale(calc(0.92 + 0.08 * var(--c, 0)))" }}
      >
        <OneView typed={typed} />
      </div>
    </div>
  );
}

export function BusinessToday() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <div className="max-w-2xl">
        <p className="eyebrow">Your business today</p>
        <h2 className="mt-4 text-[34px] font-light leading-[1.1] tracking-tight text-foreground sm:text-[46px]">
          Your numbers live in a pile of apps. <span className="text-accent">We pull them into one view.</span>
        </h2>
        <p className="mt-5 text-[17px] leading-relaxed text-muted">
          Your accounting software says one thing, your invoices say another, and the spreadsheet you update on Sundays says a third. We
          pull them together, check them against each other and tell you which number to trust, and why.
        </p>
      </div>

      <DesktopScene />
      <MobileScene />

      <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Sample numbers</p>
    </section>
  );
}

export default BusinessToday;
