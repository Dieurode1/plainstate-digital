"use client";

import { useEffect, useRef, useState } from "react";

const sources = ["Bank", "Invoices", "Sales", "Customers"];
const tags = ["Risk", "Opportunity", "Needs your OK"];

const briefings = [
  {
    time: "7:02 AM",
    lines: [
      "Cash dips below payroll in about 3 weeks if the overdue invoices stay unpaid.",
      "Tuesday's website lead from Boca still hasn't had a callback.",
      "Friendly reminders drafted for 4 overdue invoices, $18,400 total.",
    ],
  },
  {
    time: "10:15 AM",
    lines: [
      "Delivery costs are up 14% this month, mostly from Friday rush orders.",
      "Repeat customers are ordering more often than last quarter.",
      "Thank-you notes drafted for 12 repeat customers, with a reorder link.",
    ],
  },
  {
    time: "1:40 PM",
    lines: [
      "Three regular customers haven't placed an order in 45 days.",
      "Website leads are up 31% since the new service page went live.",
      "Check-in emails drafted for the 3 quiet customers.",
    ],
  },
];

const CYCLE_MS = 9000;

export function HeroVisual() {
  const rootRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(true);
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useState(0);
  const [updating, setUpdating] = useState(true);
  const [time, setTime] = useState<string | null>(null);
  const [lineSet, setLineSet] = useState([0, 0, 0]);
  const [lineOn, setLineOn] = useState([false, false, false]);

  // Pause when scrolled off screen or the tab is hidden
  useEffect(() => {
    const el = rootRef.current;
    let onScreen = true;
    const update = () => {
      const active = onScreen && document.visibilityState === "visible";
      activeRef.current = active;
      setPaused(!active);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        update();
      },
      { threshold: 0.1 }
    );
    if (el) io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, fn: () => void) => {
      timers.push(setTimeout(fn, ms));
    };
    const setOne = (i: number, value: boolean) =>
      setLineOn((on) => on.map((v, j) => (j === i ? value : v)));

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      at(0, () => {
        setStep(2);
        setUpdating(false);
        setTime(briefings[0].time);
        setLineOn([true, true, true]);
      });
      return () => timers.forEach(clearTimeout);
    }

    // Opening: sources appear, lines draw, first briefing lands
    at(150, () => setStep(1));
    at(700, () => setStep(2));
    at(2600, () => {
      setUpdating(false);
      setTime(briefings[0].time);
    });
    [2600, 3300, 4000].forEach((ms, i) => at(ms, () => setOne(i, true)));

    // Then keep refreshing, one line at a time (only while visible)
    let current = 0;
    const cycle = (delay: number) => {
      at(delay, () => {
        if (!activeRef.current) {
          cycle(1000);
          return;
        }
        const next = (current + 1) % briefings.length;
        current = next;
        setUpdating(true);
        window.dispatchEvent(new Event("briefing:update"));
        at(1200, () => {
          setUpdating(false);
          setTime(briefings[next].time);
        });
        [0, 1, 2].forEach((i) => {
          at(1200 + i * 700, () => setOne(i, false));
          at(1650 + i * 700, () => {
            setLineSet((s) => s.map((v, j) => (j === i ? next : v)));
            setOne(i, true);
          });
        });
        cycle(CYCLE_MS);
      });
    };
    cycle(4000 + CYCLE_MS);

    return () => timers.forEach(clearTimeout);
  }, []);

  // 2.5D: tilt the arch contents toward the mouse, with a soft light (desktop only)
  useEffect(() => {
    const root = rootRef.current;
    const layer = tiltRef.current;
    const glare = glareRef.current;
    if (!root || !layer) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;

    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      layer.style.transform = `rotateX(${(-cy * 5).toFixed(2)}deg) rotateY(${(cx * 6).toFixed(2)}deg)`;
      raf = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      tx = Math.max(-1, Math.min(1, (x - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, (y - 0.5) * 2));
      const inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
      if (glare) {
        glare.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
        glare.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
        glare.style.opacity = inside ? "1" : "0";
      }
      kick();
    };
    const leave = () => {
      tx = 0;
      ty = 0;
      if (glare) glare.style.opacity = "0";
      kick();
    };

    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  // Scroll exit: the arch tilts back while the briefing card lifts toward you and fades
  useEffect(() => {
    const root = rootRef.current;
    const card = cardRef.current;
    if (!root || !card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.style.transformOrigin = "50% 100%";
    let raf = 0;

    const update = () => {
      raf = 0;
      const r = root.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, -r.top / (r.height * 0.9)));
      if (p === 0) {
        root.style.transform = "";
        card.style.translate = "";
        card.style.opacity = "";
        return;
      }
      const e = p * p * (3 - 2 * p);
      root.style.transform = `perspective(1100px) rotateX(${(e * 10).toFixed(2)}deg) translateY(${(e * 24).toFixed(1)}px) scale(${(1 - e * 0.05).toFixed(3)})`;
      card.style.translate = `0 ${(-e * 40).toFixed(1)}px ${(45 + e * 90).toFixed(1)}px`;
      card.style.opacity = (1 - e * 0.85).toFixed(3);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const streaming = step >= 2;

  return (
    <div
      ref={rootRef}
      className={`relative min-h-[460px] overflow-hidden [perspective:900px] rounded-t-[200px] rounded-b-xl bg-accent-tint/50 ring-1 ring-white/60 backdrop-blur-[5px] shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_30px_60px_-30px_rgba(11,122,118,0.35)] ${
        paused ? "is-paused" : ""
      }`}
    >
      <div
        ref={glareRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500"
        style={{ background: "radial-gradient(420px circle at var(--gx, 50%) var(--gy, 30%), rgba(255,255,255,0.5), transparent 60%)" }}
      />
      <div ref={tiltRef} className="relative flex min-h-[460px] flex-col px-5 pb-5 pt-24 transform-3d will-change-transform sm:px-8 sm:pb-8">
        <div className="grid grid-cols-4 gap-2 translate-z-[30px]">
          {sources.map((name, i) => (
            <div
              key={name}
              className={`src-pill flex items-center justify-center gap-1.5 rounded-md border bg-white/80 px-1.5 py-2 font-mono text-[11px] ${
                step >= 1 ? "is-on" : ""
              } ${streaming && updating ? "border-accent text-accent" : "border-white text-foreground"}`}
              style={{ transitionDelay: `${i * 90}ms` }}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${time ? "bg-live" : "bg-line"}`} />
              {name}
            </div>
          ))}
        </div>

        <svg viewBox="0 0 400 80" preserveAspectRatio="none" className="h-14 w-full translate-z-[15px]" aria-hidden="true">
          {sources.map((name, i) => {
            const x = 50 + i * 100;
            const d = `M ${x} 0 C ${x} 45, 200 35, 200 80`;
            return (
              <g key={name}>
                <path
                  d={d}
                  pathLength={1}
                  fill="none"
                  stroke="var(--accent)"
                  strokeOpacity={0.35}
                  strokeWidth={1.2}
                  className={`wire ${streaming ? "is-on" : ""}`}
                  style={{ transitionDelay: `${i * 120}ms` }}
                />
                <path
                  d={d}
                  pathLength={1}
                  fill="none"
                  stroke="var(--live)"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  className={`wire-flow ${streaming ? "is-on" : ""} ${updating ? "is-busy" : ""}`}
                  style={{ animationDelay: `${i * -0.45}s` }}
                />
              </g>
            );
          })}
        </svg>

        <div ref={cardRef} className={`glass-card brief-card p-5 translate-z-[45px] ${streaming ? "is-on" : ""}`}>
          <div className="flex items-center justify-between gap-3">
            <span className="eyebrow">Live briefing</span>
            <span className="flex items-center gap-2 font-mono text-[11px] text-muted">
              {updating ? (
                <>
                  <span className="flex gap-1" aria-hidden="true">
                    <span className="thinking-dot inline-block" />
                    <span className="thinking-dot inline-block" />
                    <span className="thinking-dot inline-block" />
                  </span>
                  {time ? "New data coming in" : "Reading 4 sources"}
                </>
              ) : (
                <>
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
                  Updated {time}
                </>
              )}
            </span>
          </div>

          <ul className="mt-4 space-y-3">
            {tags.map((tag, i) => (
              <li
                key={tag}
                className={`brief-line flex gap-3 border-t border-line pt-3 ${lineOn[i] ? "is-on" : ""}`}
              >
                <span
                  className={`mt-0.5 flex w-[6.5rem] shrink-0 self-start justify-center whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                    tag === "Needs your OK" ? "bg-accent text-white" : "bg-accent-tint/60 text-accent"
                  }`}
                >
                  {tag}
                </span>
                <p className="text-[14px] leading-snug text-foreground">
                  {briefings[lineSet[i]].lines[i]}
                </p>
              </li>
            ))}
          </ul>

          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            Sample briefing
          </p>
        </div>
      </div>
    </div>
  );
}

export default HeroVisual;
