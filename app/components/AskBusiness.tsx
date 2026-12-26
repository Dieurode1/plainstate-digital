"use client";

import { useEffect, useRef, useState } from "react";

type Chart =
  | { kind: "month" }
  | { kind: "weekdays" }
  | { kind: "forecast" }
  | { kind: "customers" };

type Question = {
  tag: string;
  q: string;
  steps: string[];
  answer: string;
  sources: string[];
  follow: string;
  done: string;
  chart: Chart;
};

const questions: Question[] = [
  {
    tag: "What happened",
    q: "How did last month actually go?",
    steps: ["Read sales, invoices and expenses", "Compared to September and last October", "Set aside one-time items"],
    answer:
      "Revenue was $51,900, up 6% from September. Profit margin slipped from 22% to 19%, mostly from higher shipping costs. Worth a look before it becomes a habit.",
    sources: ["Point of sale", "Invoices", "Accounting"],
    follow: "Add this to my Monday report",
    done: "Added. You'll get this every Monday at 7 AM.",
    chart: { kind: "month" },
  },
  {
    tag: "Why",
    q: "Why are costs up?",
    steps: ["Pulled shipping and supplier bills", "Grouped them by day and delivery speed", "Compared to last quarter"],
    answer:
      "Shipping is up 14%, almost all from rush orders placed on Fridays. Moving the Friday order cutoff to noon would avoid most of them.",
    sources: ["Invoices", "Accounting", "Point of sale"],
    follow: "Alert me if shipping jumps again",
    done: "Done. I'll flag it the day it happens.",
    chart: { kind: "weekdays" },
  },
  {
    tag: "What's next",
    q: "Will we have enough cash for payroll?",
    steps: ["Read 8 weeks of money in and out", "Matched open invoices to how fast each client pays", "Projected the next 7 weeks"],
    answer:
      "Probably not without action. Cash dips about $3,600 below payroll in 3 weeks. Four slow-paying clients owe $18,400, which would cover it.",
    sources: ["Accounting", "Invoices", "Payroll"],
    follow: "Draft reminders for these 4",
    done: "Drafted. They're waiting for your OK before anything goes out.",
    chart: { kind: "forecast" },
  },
  {
    tag: "What to do",
    q: "Which customers should I call this week?",
    steps: ["Pulled 14 months of orders", "Compared each customer's usual ordering gap", "Ranked them by revenue at risk"],
    answer:
      "Start with these 3. They've gone twice their usual gap without ordering, and together they were about 9% of last year's revenue.",
    sources: ["Point of sale", "Customer list", "Invoices"],
    follow: "Remind me Friday if they haven't ordered",
    done: "Set. If they haven't ordered by Friday, you'll hear from me.",
    chart: { kind: "customers" },
  },
];

const STEP_MS = 700;
const TYPE_MS = 16;

function Bars({ values, labels, highlight, fmt, on }: { values: number[]; labels: string[]; highlight: number; fmt: (v: number) => string; on: boolean }) {
  const max = Math.max(...values);
  return (
    <div className="flex h-32 items-end gap-3">
      {values.map((v, i) => (
        <div key={labels[i]} className="flex flex-1 flex-col items-center gap-1.5">
          <span className="font-mono text-[10px] text-muted">{fmt(v)}</span>
          <div
            className="w-full origin-bottom rounded-t-md transition-transform duration-700 ease-out"
            style={{
              height: `${(v / max) * 76}px`,
              transform: on ? "scaleY(1)" : "scaleY(0)",
              transitionDelay: `${i * 80}ms`,
              background: i === highlight ? "var(--accent)" : "var(--accent-tint)",
            }}
          />
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

function HBars({ rows, on }: { rows: { label: string; v: number }[]; on: boolean }) {
  const max = Math.max(...rows.map((r) => r.v));
  return (
    <div className="space-y-3">
      {rows.map((r, i) => (
        <div key={r.label}>
          <div className="flex justify-between text-[12px]">
            <span className="text-foreground">{r.label}</span>
            <span className="font-mono text-muted">${r.v.toLocaleString("en-US")} / yr</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-line">
            <div
              className="h-2 rounded-full bg-accent transition-all duration-700 ease-out"
              style={{ width: on ? `${(r.v / max) * 100}%` : "0%", transitionDelay: `${i * 100}ms` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function ForecastMini({ on }: { on: boolean }) {
  const vals = [39, 36, 30, 21, 19, 24, 31];
  const W = 320;
  const H = 120;
  const x = (i: number) => 14 + (i * (W - 28)) / (vals.length - 1);
  const y = (v: number) => 104 - ((v - 12) / (44 - 12)) * 88;
  const d = vals.map((v, i) => `${i ? "L" : "M"} ${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const pay = y(22.6);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" aria-hidden="true">
      <line x1={14} x2={W - 14} y1={pay} y2={pay} stroke="#c9a46a" strokeWidth={1.2} strokeDasharray="5 5" />
      <text x={16} y={pay - 6} className="font-mono" fontSize="9" fill="#7a5a1e">PAYROLL</text>
      <rect x={x(2.8)} y={pay} width={x(4.6) - x(2.8)} height={y(19) - pay + 2} fill="#f4ebdd" style={{ opacity: on ? 1 : 0, transition: "opacity .6s ease .5s" }} />
      <path
        d={d}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={2}
        strokeDasharray="1"
        pathLength={1}
        style={{ strokeDashoffset: on ? 0 : 1, transition: "stroke-dashoffset 1s ease" }}
      />
      <text x={x(0)} y={H - 2} className="font-mono" fontSize="9" fill="var(--muted)">TODAY</text>
      <text x={x(4)} y={H - 2} textAnchor="middle" className="font-mono" fontSize="9" fill="var(--muted)">+4 WKS</text>
    </svg>
  );
}

function ChartFor({ chart, on }: { chart: Chart; on: boolean }) {
  if (chart.kind === "month")
    return (
      <div className="flex items-end gap-6">
        <div className="w-40">
          <Bars values={[49, 51.9]} labels={["Sep", "Oct"]} highlight={1} fmt={(v) => `$${v.toFixed(1)}k`} on={on} />
        </div>
        <div className="pb-6">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Profit margin</p>
          <p className="mt-1 text-[22px] font-light tracking-tight text-foreground">
            22% <span className="text-muted">→</span> <span className="text-[#7a5a1e]">19%</span>
          </p>
        </div>
      </div>
    );
  if (chart.kind === "weekdays")
    return <Bars values={[620, 580, 640, 600, 1480]} labels={["Mon", "Tue", "Wed", "Thu", "Fri"]} highlight={4} fmt={(v) => `$${v}`} on={on} />;
  if (chart.kind === "forecast") return <ForecastMini on={on} />;
  return (
    <HBars
      on={on}
      rows={[
        { label: "Dental office · Boca", v: 14200 },
        { label: "Café · Delray", v: 9800 },
        { label: "Gym · Boynton", v: 7600 },
      ]}
    />
  );
}

export function AskBusiness() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState(0);
  const [typed, setTyped] = useState(0);
  const [rest, setRest] = useState(false);
  const [followDone, setFollowDone] = useState(false);

  const item = questions[active];

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let typer: ReturnType<typeof setInterval> | undefined;
    const at = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms));
    const total = questions[active].answer.length;
    const steps = questions[active].steps.length;

    at(0, () => {
      setPhase(0);
      setTyped(0);
      setRest(false);
      setFollowDone(false);
    });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      at(10, () => {
        setPhase(steps);
        setTyped(total);
        setRest(true);
      });
    } else {
      for (let i = 1; i <= steps; i++) at(STEP_MS * i, () => setPhase(i));
      at(STEP_MS * (steps + 1), () => {
        let n = 0;
        typer = setInterval(() => {
          n += 2;
          setTyped(Math.min(n, total));
          if (n >= total) {
            if (typer) clearInterval(typer);
            setRest(true);
          }
        }, TYPE_MS);
      });
    }

    return () => {
      timers.forEach(clearTimeout);
      if (typer) clearInterval(typer);
    };
  }, [active, started]);

  const answering = phase >= item.steps.length;

  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-6 py-20 lg:grid-cols-[4fr_8fr]">
      <div>
        <p className="eyebrow">Ask your business</p>
        <h2 className="mt-4 text-[34px] font-light leading-[1.1] tracking-tight sm:text-[44px]">
          Ask your business anything. <span className="text-accent">In plain English.</span>
        </h2>
        <p className="mt-5 text-[17px] leading-relaxed text-muted">
          Get the number, the reason behind it, and what to do next. Every answer shows where it came from.
        </p>

        <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Sample questions</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {questions.map((qq, i) => (
            <button
              key={qq.q}
              type="button"
              aria-pressed={i === active}
              onClick={() => {
                setStarted(true);
                setActive(i);
              }}
              className={`rounded-lg border px-4 py-3 text-left transition ${
                i === active
                  ? "border-transparent bg-[#3fd8c8] text-[#0c2b2d]"
                  : "border-white/15 bg-white/5 text-foreground hover:bg-white/10"
              }`}
            >
              <span className={`block font-mono text-[10px] uppercase tracking-[0.16em] ${i === active ? "text-[#0c2b2d]/70" : "text-muted"}`}>
                {qq.tag}
              </span>
              <span className="mt-1 block text-[15px] leading-snug">{qq.q}</span>
            </button>
          ))}
        </div>
      </div>

      <div ref={cardRef} className="glass-card flex min-h-[520px] flex-col p-5 sm:p-7">
        <div className="flex items-center justify-between">
          <p className="eyebrow flex items-center gap-2">
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
            Ask your business
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Sample</p>
        </div>

        <div className="mt-5 flex justify-end">
          <p className="max-w-[80%] rounded-2xl rounded-br-md bg-accent-tint px-4 py-2.5 text-[15px] text-foreground">{item.q}</p>
        </div>

        <ul className="mt-5 space-y-2" aria-label="How the answer was worked out">
          {item.steps.map((s, i) => {
            const done = phase > i;
            const working = phase === i && started;
            return (
              <li
                key={s}
                className={`flex items-center gap-2.5 text-[13px] transition-opacity duration-300 ${done || working ? "opacity-100" : "opacity-0"}`}
              >
                {done ? (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-accent-tint font-mono text-[10px] text-accent">✓</span>
                ) : (
                  <span className="flex h-4 w-4 items-center justify-center" aria-hidden="true">
                    <span className="thinking-dot inline-block" />
                  </span>
                )}
                <span className={done ? "text-muted" : "text-foreground"}>{s}</span>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 border-t border-line pt-5" aria-live="polite">
          {answering && (
            <p className="text-[16px] leading-relaxed text-foreground">
              {item.answer.slice(0, typed)}
              {typed < item.answer.length && <span className="typing-caret">|</span>}
            </p>
          )}

          <div className={`mt-5 transition-opacity duration-500 ${rest ? "opacity-100" : "opacity-0"}`}>
            <ChartFor chart={item.chart} on={rest} />

            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              Sources: {item.sources.join(" · ")}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {followDone ? (
                <p className="flex items-center gap-2 text-[14px] text-accent">
                  <span aria-hidden="true">✓</span>
                  {item.done}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => setFollowDone(true)}
                  disabled={!rest}
                  className="rounded-full border border-accent px-4 py-2 text-[13px] font-medium text-accent transition hover:bg-accent hover:text-white"
                >
                  {item.follow} →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AskBusiness;
