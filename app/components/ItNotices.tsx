"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

// Sample cash on hand, in $ thousands: 4 weeks back, today, 7 weeks ahead
const BASE = [46, 44, 47, 42, 39, 36, 30, 21, 19, 24, 31, 35];
const TODAY = 4;
const CHECK = 8;
const PAY = 22.6;

const W = 640;
const H = 284;
const X0 = 52;
const X1 = 616;
const Y0 = 236;
const Y1 = 46;
const VMIN = 10;
const VMAX = 62;

const x = (i: number) => X0 + (i * (X1 - X0)) / (BASE.length - 1);
const y = (v: number) => Y0 - ((v - VMIN) / (VMAX - VMIN)) * (Y0 - Y1);
const yPay = y(PAY);
const fmt = (k: number) => "$" + Math.round(k * 1000).toLocaleString("en-US");

function forecastFor(paid: boolean, delay: boolean) {
  return BASE.map((v, i) => {
    let out = v;
    if (paid && i >= 6) out += 18.4;
    if (delay && i >= 7 && i <= 10) out += 8;
    return out;
  });
}

// On phones, chart text is drawn larger so it stays readable when the chart shrinks to fit the screen
function usePhoneScale(k: number) {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const on = () => setScale(mq.matches ? k : 1);
    const t = setTimeout(on, 0);
    mq.addEventListener("change", on);
    return () => {
      clearTimeout(t);
      mq.removeEventListener("change", on);
    };
  }, [k]);
  return scale;
}

function linePath(vals: number[], from: number, to: number) {
  const pts: string[] = [];
  for (let i = from; i <= to; i++) pts.push(`${i === from ? "M" : "L"} ${x(i).toFixed(1)} ${y(vals[i]).toFixed(1)}`);
  return pts.join(" ");
}

function dipPath(vals: number[]) {
  const shapes: string[] = [];
  let pts: [number, number][] = [];
  const close = (p: [number, number][]) => "M " + p.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(" L ") + " Z";
  for (let i = TODAY; i < vals.length; i++) {
    const below = vals[i] < PAY;
    if (i > TODAY) {
      const prevBelow = vals[i - 1] < PAY;
      if (prevBelow !== below) {
        const t = (vals[i - 1] - PAY) / (vals[i - 1] - vals[i]);
        pts.push([x(i - 1) + t * (x(i) - x(i - 1)), yPay]);
        if (!below) {
          shapes.push(close(pts));
          pts = [];
        }
      }
    }
    if (below) {
      if (!pts.length) pts.push([x(i), yPay]);
      pts.push([x(i), y(vals[i])]);
    }
  }
  if (pts.length) {
    pts.push([x(vals.length - 1), yPay]);
    shapes.push(close(pts));
  }
  return shapes.join(" ");
}

function weekLabel(i: number) {
  const d = i - TODAY;
  if (d === 0) return "Today";
  return d < 0 ? `${-d} week${d === -1 ? "" : "s"} ago` : `In ${d} week${d === 1 ? "" : "s"} · forecast`;
}

function noteFor(i: number, paid: boolean, delay: boolean) {
  const notes: Record<number, string> = {
    2: "Spring promo week. Sales ran 12% above normal.",
    4: "4 invoices just passed 45 days.",
    6: paid ? "The overdue invoices come in." : "Rent and supplier payments go out.",
    7: delay ? "Equipment buy moved out a month." : "The $8,000 equipment buy is scheduled.",
    8: "The low point. Usually when you'd look.",
    10: "Seasonal orders pick back up.",
  };
  return notes[i];
}

const fadeAt = (start: number) => ({ opacity: `clamp(0, calc((var(--p, 0) - ${start}) * 10), 1)` });

export function ItNotices() {
  const cardRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<SVGRectElement>(null);
  const shownRef = useRef(false);
  const valsRef = useRef(BASE);
  const [alerted, setAlerted] = useState(false);
  const ts = usePhoneScale(1.7);
  const phone = ts > 1;
  const [paid, setPaid] = useState(false);
  const [delay, setDelay] = useState(false);
  const [vals, setVals] = useState(BASE);
  const [hover, setHover] = useState<number | null>(null);

  // Scroll-linked reveal
  useEffect(() => {
    const card = cardRef.current;
    const clip = clipRef.current;
    if (!card || !clip) return;
    const clamp = (v: number) => Math.max(0, Math.min(1, v));
    const ease = (v: number) => v * v * (3 - 2 * v);
    let raf = 0;

    const apply = (p: number) => {
      const e = ease(p);
      card.style.setProperty("--p", e.toFixed(4));
      clip.setAttribute("width", (X0 + e * (W - X0)).toFixed(1));
      if (!shownRef.current && p >= 0.95) {
        shownRef.current = true;
        setAlerted(true);
      } else if (shownRef.current && p < 0.5) {
        shownRef.current = false;
        setAlerted(false);
      }
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply(1);
      return;
    }
    const update = () => {
      raf = 0;
      const r = card.getBoundingClientRect();
      const vh = window.innerHeight;
      apply(clamp((vh * 0.85 - r.top) / (vh * 0.55)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Smoothly reshape the forecast when a what-if changes
  useEffect(() => {
    const target = forecastFor(paid, delay);
    const from = valsRef.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      valsRef.current = target;
      const t = setTimeout(() => setVals(target), 0);
      return () => clearTimeout(t);
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 600);
      const e = 1 - Math.pow(1 - k, 3);
      const next = from.map((v, i) => v + (target[i] - v) * e);
      valsRef.current = next;
      setVals(next);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paid, delay]);

  const target = forecastFor(paid, delay);
  let minI = TODAY;
  for (let i = TODAY; i < target.length; i++) if (target[i] < target[minI]) minI = i;
  const lowest = target[minI];
  const firstBelow = target.findIndex((v, i) => i >= TODAY && v < PAY);

  let title: string;
  let detail: string;
  if (lowest < PAY) {
    title = `Heads up: cash dips below payroll in about ${firstBelow - TODAY} weeks.`;
    detail = "4 invoices are past 45 days, $18,400 total. Want me to draft reminders?";
  } else if (lowest - PAY < 6) {
    title = "You'd cover payroll, but only just.";
    detail = `Lowest point: ${fmt(lowest)} in week ${minI - TODAY}. Collecting the overdue invoices would give you more room.`;
  } else {
    title = "You'd stay comfortably above payroll.";
    detail = `Lowest point: ${fmt(lowest)} in week ${minI - TODAY}.${paid ? " I can draft the reminders now so those invoices actually come in." : ""}`;
  }

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const vx = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((vx - X0) / (X1 - X0)) * (BASE.length - 1));
    setHover(Math.max(0, Math.min(BASE.length - 1, i)));
  };

  const dip = dipPath(vals);
  const dipping = vals.some((v, i) => i >= TODAY && v < PAY);

  const toggles = [
    { key: "paid", label: "The 4 overdue invoices get paid", on: paid, set: setPaid },
    { key: "delay", label: "The $8,000 equipment buy waits", on: delay, set: setDelay },
  ];

  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-6 py-24 lg:grid-cols-[5fr_7fr] lg:items-center">
      <div>
        <p className="eyebrow">It notices</p>
        <h2 className="mt-4 text-[34px] font-light leading-[1.1] tracking-tight text-foreground sm:text-[46px]">
          It notices <span className="text-accent">before you do.</span>
        </h2>
        <p className="mt-5 text-[17px] leading-relaxed text-muted">
          AI watches your numbers every day, not once a month. When something starts to drift, you
          hear about it while there&apos;s still time to fix it, not after it&apos;s already hit your bank
          account.
        </p>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
          Explore the chart, then try a what-if →
        </p>
      </div>

      <div ref={cardRef} className="glass-card p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Cash on hand · next 8 weeks</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Sample</p>
        </div>

        <div className="relative mt-3">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full cursor-crosshair"
            style={{ touchAction: "pan-y" }}
            role="img"
            aria-label="Sample chart of cash on hand with an AI forecast for the next seven weeks"
            onPointerMove={onMove}
            onPointerDown={onMove}
            onPointerLeave={() => setHover(null)}
          >
            <defs>
              <clipPath id="notice-reveal">
                <rect ref={clipRef} x="0" y="0" width={X0} height={H} />
              </clipPath>
            </defs>

            {[50, 30].map((v) => (
              <g key={v}>
                <line x1={X0} x2={X1} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth={1} />
                <text x={X0 - (phone ? 6 : 10)} y={y(v) + 3} textAnchor="end" className="font-mono" fontSize={10 * ts} fill="var(--muted)">
                  ${v}k
                </text>
              </g>
            ))}

            <line x1={X0} x2={X1} y1={yPay} y2={yPay} stroke="#c9a46a" strokeWidth={1.2} strokeDasharray="5 5" />
            <text x={X0 + 2} y={yPay - 7} className="font-mono" fontSize={10 * ts} fill="#7a5a1e">
              PAYROLL · $22,600
            </text>

            <g clipPath="url(#notice-reveal)">
              {dip && <path d={dip} fill="#f4ebdd" style={fadeAt(0.62)} />}
              <path d={linePath(vals, 0, TODAY)} fill="none" stroke="var(--accent)" strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
              <path d={linePath(vals, TODAY, vals.length - 1)} fill="none" stroke="var(--accent)" strokeWidth={2} strokeDasharray="6 6" strokeLinejoin="round" opacity={0.75} />
            </g>

            <g style={fadeAt(0.34)}>
              <line x1={x(TODAY)} x2={x(TODAY)} y1={Y1 - 10} y2={Y0} stroke="var(--live)" strokeWidth={1} strokeDasharray="3 4" />
              <circle cx={x(TODAY)} cy={y(vals[TODAY])} r={4.5} fill="var(--live)" />
              <text x={x(TODAY)} y={Y1 - 18} textAnchor="middle" className="font-mono" fontSize={10 * ts} fill="var(--accent)">
                {phone ? "AI NOTICED" : "AI NOTICED · TODAY"}
              </text>
            </g>

            <g style={fadeAt(0.72)}>
              <line x1={x(CHECK)} x2={x(CHECK)} y1={Y1 - 10} y2={Y0} stroke="var(--muted)" strokeOpacity={0.5} strokeWidth={1} strokeDasharray="3 4" />
              <text x={x(CHECK)} y={Y1 - 18} textAnchor="middle" className="font-mono" fontSize={10 * ts} fill="var(--muted)">
                {phone ? "YOU\u2019D CHECK" : "WHEN YOU\u2019D USUALLY CHECK"}
              </text>
              {dipping && (
                <>
                  <circle cx={x(CHECK)} cy={y(vals[CHECK])} r={5} fill="#c9a46a" />
                  <circle cx={x(CHECK)} cy={y(vals[CHECK])} r={10} fill="none" stroke="#c9a46a" strokeOpacity={0.5} />
                </>
              )}
            </g>

            {hover !== null && (
              <g pointerEvents="none">
                <line x1={x(hover)} x2={x(hover)} y1={Y1 - 4} y2={Y0} stroke="var(--foreground)" strokeOpacity={0.25} strokeWidth={1} />
                <circle cx={x(hover)} cy={y(vals[hover])} r={5} fill="white" stroke="var(--accent)" strokeWidth={2} />
              </g>
            )}

            {[
              { i: 0, t: "−4 WKS" },
              { i: TODAY, t: "TODAY" },
              { i: CHECK, t: "+4 WKS" },
              { i: BASE.length - 1, t: "+7 WKS" },
            ].map((l) => (
              <text key={l.t} x={phone ? Math.min(x(l.i), W - 32) : x(l.i)} y={H - 18} textAnchor="middle" className="font-mono" fontSize={10 * ts} fill="var(--muted)">
                {l.t}
              </text>
            ))}
          </svg>

          {hover !== null && (
            <div
              className="pointer-events-none absolute z-10 w-[210px] -translate-x-1/2 -translate-y-full rounded-lg border border-line bg-white px-3 py-2 shadow-[0_8px_24px_-12px_rgba(15,19,22,0.25)]"
              style={{
                left: `${Math.max(18, Math.min(82, (x(hover) / W) * 100))}%`,
                top: `calc(${((y(vals[hover]) / H) * 100).toFixed(1)}% - 10px)`,
              }}
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{weekLabel(hover)}</p>
              <p className="mt-0.5 text-[16px] font-medium text-foreground">{fmt(vals[hover])}</p>
              {noteFor(hover, paid, delay) && (
                <p className="mt-1 text-[12px] leading-snug text-muted">{noteFor(hover, paid, delay)}</p>
              )}
            </div>
          )}
        </div>

        <div className="mt-4">
          <p className="eyebrow">What if…</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {toggles.map((t) => (
              <button
                key={t.key}
                type="button"
                aria-pressed={t.on}
                onClick={() => t.set(!t.on)}
                className={`rounded-full border px-3.5 py-2 text-[13px] transition ${
                  t.on ? "border-accent bg-accent text-white" : "border-line bg-white text-foreground hover:border-accent"
                }`}
              >
                {t.on ? "✓ " : "+ "}
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`mt-4 rounded-lg border border-line bg-white p-4 transition-all duration-500 ${
            alerted ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
          }`}
          aria-live="polite"
        >
          <p className="eyebrow flex items-center gap-2">
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
            AI alert
          </p>
          <p className="mt-2 text-[15px] font-medium leading-snug text-foreground">{title}</p>
          <p className="mt-1.5 text-[14px] leading-snug text-muted">{detail}</p>
        </div>
      </div>
    </section>
  );
}

export default ItNotices;
