"use client";

import { useEffect, useRef, useState } from "react";

type AgentId =
  | "desk"
  | "estimator"
  | "scheduler"
  | "sitelog"
  | "changes"
  | "billing"
  | "compliance";
type NodeId = AgentId | "job";

type Agent = { id: AgentId; name: string; short: string; role: string };
type Step = { agent: AgentId; time: string; text: string; from?: NodeId };
type Stat = { value: number; label: string; prefix?: string; suffix?: string };
type ChainEvent = {
  label: string;
  trigger: string;
  steps: Step[];
  stats: Stat[];
  needs: string;
  needsYou: boolean;
  tally: { messages: number; minutes: number; billed: number; needed: number };
};

const AGENTS: Agent[] = [
  { id: "desk", name: "Front desk", short: "FD", role: "Answers new leads and keeps clients updated." },
  { id: "estimator", name: "Estimator", short: "ES", role: "Drafts ballparks from photos and your past jobs." },
  { id: "scheduler", name: "Scheduler", short: "SC", role: "Keeps crews, deliveries and inspections in step." },
  { id: "sitelog", name: "Site log", short: "SL", role: "Turns notes, photos and voice memos into the daily record." },
  { id: "changes", name: "Change orders", short: "CO", role: "Prices extra work and gets it signed before it starts." },
  { id: "billing", name: "Billing", short: "BI", role: "Builds draws and invoices and follows up until they're paid." },
  { id: "compliance", name: "Compliance", short: "CP", role: "Tracks insurance, licenses and lien waivers." },
];

const EVENTS: ChainEvent[] = [
  {
    label: "Rain on Thursday",
    trigger: "Forecast: heavy rain Thursday. That's the day the foundation gets poured.",
    steps: [
      { agent: "scheduler", from: "job", time: "5:40 AM", text: "Saw heavy rain coming Thursday, the day of the foundation pour. Looking for the next dry day." },
      { agent: "scheduler", time: "5:41 AM", text: "Monday is clear, and the crew and pump truck are both free. Moved the pour." },
      { agent: "scheduler", time: "5:42 AM", text: "Texted the pump company, the concrete supplier and the framing crew with the new dates." },
      { agent: "desk", time: "5:43 AM", text: "Let the Riveras know the pour moved to Monday because of rain. Their finish date doesn't change." },
      { agent: "billing", from: "scheduler", time: "5:44 AM", text: "Moved the foundation draw request from Friday to next Wednesday." },
      { agent: "sitelog", from: "scheduler", time: "5:44 AM", text: "Logged Thursday as a weather day with the forecast attached, in case the schedule ever gets questioned." },
    ],
    stats: [
      { value: 4, label: "messages sent" },
      { value: 1, label: "draw moved" },
      { value: 0, label: "calls for you" },
    ],
    needs: "Nothing. You'll see it in tonight's summary.",
    needsYou: false,
    tally: { messages: 4, minutes: 60, billed: 0, needed: 0 },
  },
  {
    label: "Client adds outlets",
    trigger: "On the walkthrough, the Riveras ask for 4 more outlets and a ceiling fan.",
    steps: [
      { agent: "sitelog", from: "job", time: "3:15 PM", text: "Caught it in the super's voice note from the walkthrough: 4 outlets and a fan box in the new room." },
      { agent: "changes", time: "3:16 PM", text: "Priced it from your price book: $840 and half a day for the electrician." },
      { agent: "changes", time: "3:17 PM", text: "Sent the change to the Riveras to sign before any work starts." },
      { agent: "desk", time: "7:12 PM", text: "The Riveras signed. Sent them a copy for their records." },
      { agent: "scheduler", from: "changes", time: "7:13 PM", text: "Added half a day to the electrician's rough-in. Nothing else moves." },
      { agent: "billing", from: "changes", time: "7:13 PM", text: "Added $840 to the next draw request." },
    ],
    stats: [
      { value: 840, prefix: "$", label: "billed, not lost" },
      { value: 1, label: "signature before the work" },
      { value: 0, label: "hours of paperwork" },
    ],
    needs: "Nothing. Changes over $2,500 come to you first.",
    needsYou: false,
    tally: { messages: 3, minutes: 45, billed: 840, needed: 0 },
  },
  {
    label: "Insurance expiring",
    trigger: "The drywall crew's liability insurance runs out in 14 days. They're due on site before then.",
    steps: [
      { agent: "compliance", from: "job", time: "Mon 8:00 AM", text: "The drywall crew's liability coverage ends in 14 days, and they're due on site before then." },
      { agent: "compliance", time: "Mon 8:01 AM", text: "Asked their office for the renewed certificate." },
      { agent: "compliance", time: "Thu 8:00 AM", text: "No reply yet. Asked again and flagged it in your summary." },
      { agent: "scheduler", time: "Thu 8:02 AM", text: "Checked the backup drywall crew. They can take the same dates if needed." },
      { agent: "billing", from: "compliance", time: "Thu 8:02 AM", text: "Holding the crew's next payment until coverage is on file." },
    ],
    stats: [
      { value: 14, label: "days of warning" },
      { value: 0, label: "uninsured crews on site" },
      { value: 1, label: "payment on hold" },
    ],
    needs: "Pick the backup crew if nothing arrives by Friday.",
    needsYou: true,
    tally: { messages: 3, minutes: 40, billed: 0, needed: 1 },
  },
  {
    label: "Lead at 10:47 PM",
    trigger: "A homeowner fills out your website form at 10:47 PM, asking about a screened porch.",
    steps: [
      { agent: "desk", from: "job", time: "10:47 PM", text: "New inquiry for a screened porch. Replied in 2 minutes." },
      { agent: "desk", time: "10:52 PM", text: "Asked about size, timing and budget. They sent four photos of the back of the house." },
      { agent: "estimator", time: "10:55 PM", text: "Compared the photos with three porches you've built. Ballpark: $38,000 to $46,000. Saved for you, not sent." },
      { agent: "scheduler", from: "desk", time: "10:56 PM", text: "Booked a site visit for Thursday at 9 AM. It's on your calendar." },
      { agent: "desk", time: "10:57 PM", text: "Sent the homeowner a confirmation and what to expect at the visit." },
    ],
    stats: [
      { value: 2, suffix: " min", label: "to the first reply" },
      { value: 3, label: "past jobs compared" },
      { value: 1, label: "site visit booked" },
    ],
    needs: "Show up Thursday at 9. The ballpark is waiting for you.",
    needsYou: true,
    tally: { messages: 3, minutes: 30, billed: 0, needed: 0 },
  },
  {
    label: "Draw due Friday",
    trigger: "The next draw request is due to the bank on Friday.",
    steps: [
      { agent: "billing", from: "sitelog", time: "Tue 9:00 AM", text: "Pulled this month's site logs and approved changes. Draw total: $62,400." },
      { agent: "billing", time: "Tue 9:04 AM", text: "Checked it against the contract. One change is missing its signed copy." },
      { agent: "changes", time: "Tue 9:05 AM", text: "Found the signed copy and attached it." },
      { agent: "compliance", from: "billing", time: "Tue 9:06 AM", text: "Attached lien waivers from three subs. Asked the plumber for the one that's missing." },
      { agent: "compliance", time: "Wed 2:20 PM", text: "The plumber's waiver came in. Attached." },
      { agent: "billing", time: "Thu 10:00 AM", text: "Sent the draw a day early, complete. Will check on it Monday if it isn't funded." },
    ],
    stats: [
      { value: 62400, prefix: "$", label: "billed" },
      { value: 1, label: "error caught" },
      { value: 1, suffix: " day", label: "early" },
    ],
    needs: "Nothing. You'll see the bank's reply when it lands.",
    needsYou: false,
    tally: { messages: 4, minutes: 150, billed: 62400, needed: 0 },
  },
];

const STEP_MS = 1900;
const FIRST_MS = 700;
const SETTLE_MS = 1300;
const HOLD_MS = 6000;
const MANUAL_HOLD_MS = 9000;

const W = 640;
const H = 440;
const CX = 320;
const CY = 220;
const RX = 228;
const RY = 158;

const POS = (() => {
  const p = { job: { x: CX, y: CY } } as Record<NodeId, { x: number; y: number }>;
  AGENTS.forEach((a, i) => {
    const t = ((-90 + (i * 360) / AGENTS.length) * Math.PI) / 180;
    p[a.id] = {
      x: Math.round((CX + RX * Math.cos(t)) * 100) / 100,
      y: Math.round((CY + RY * Math.sin(t)) * 100) / 100,
    };
  });
  return p;
})();

function control(a: NodeId, b: NodeId) {
  const A = POS[a];
  const B = POS[b];
  const mx = (A.x + B.x) / 2;
  const my = (A.y + B.y) / 2;
  if (a === "job" || b === "job") return { x: mx, y: my };
  return { x: mx + (CX - mx) * 0.55, y: my + (CY - my) * 0.55 };
}

function pathD(a: NodeId, b: NodeId) {
  const A = POS[a];
  const B = POS[b];
  const C = control(a, b);
  return `M${A.x} ${A.y} Q${C.x} ${C.y} ${B.x} ${B.y}`;
}

function pointAt(a: NodeId, b: NodeId, t: number) {
  const A = POS[a];
  const B = POS[b];
  const C = control(a, b);
  const u = 1 - t;
  return {
    x: u * u * A.x + 2 * u * t * C.x + t * t * B.x,
    y: u * u * A.y + 2 * u * t * C.y + t * t * B.y,
  };
}

function fromOf(steps: Step[], i: number): NodeId {
  return steps[i].from ?? (i === 0 ? "job" : steps[i - 1].agent);
}

function nameOf(id: AgentId) {
  return AGENTS.find((a) => a.id === id)?.name ?? id;
}

function useCountUp(target: number, reduce: boolean, dur = 900) {
  const [v, setV] = useState(reduce ? target : 0);
  const fromRef = useRef(0);
  useEffect(() => {
    if (reduce) {
      setV(target);
      fromRef.current = target;
      return;
    }
    const from = fromRef.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      setV(from + (target - from) * e);
      if (t < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      fromRef.current = target;
    };
  }, [target, reduce, dur]);
  return v;
}

function Count({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  reduce,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  reduce: boolean;
}) {
  const v = useCountUp(value, reduce);
  return (
    <>
      {prefix}
      {v.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </>
  );
}

function Typed({ text, run }: { text: string; run: boolean }) {
  const [n, setN] = useState(run ? 0 : text.length);
  useEffect(() => {
    if (!run) {
      setN(text.length);
      return;
    }
    setN(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 2;
      setN(Math.min(i, text.length));
      if (i >= text.length) window.clearInterval(id);
    }, 18);
    return () => window.clearInterval(id);
  }, [text, run]);
  return (
    <>
      {text.slice(0, n)}
      {n < text.length && (
        <span className="ml-px inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-live" />
      )}
    </>
  );
}

function Packet({ from, to }: { from: NodeId; to: NodeId }) {
  const ref = useRef<SVGGElement>(null);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const D = 750;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / D);
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const p = pointAt(from, to, e);
      if (ref.current) {
        ref.current.setAttribute("transform", `translate(${p.x} ${p.y})`);
        ref.current.setAttribute("opacity", t < 1 ? "1" : "0");
      }
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [from, to]);
  const s = POS[from];
  return (
    <g ref={ref} transform={`translate(${s.x} ${s.y})`}>
      <circle r={11} fill="var(--live)" opacity={0.25} />
      <circle r={5} fill="var(--live)" />
    </g>
  );
}

export default function AgentChain() {
  const rootRef = useRef<HTMLElement>(null);
  const manualRef = useRef(false);
  const [ev, setEv] = useState(0);
  const [shown, setShown] = useState(0);
  const [done, setDone] = useState(false);
  const [completed, setCompleted] = useState<number[]>([]);
  const [visible, setVisible] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [hover, setHover] = useState<AgentId | null>(null);

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.2,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const steps = EVENTS[ev].steps;
    const markDone = () => {
      setDone(true);
      setCompleted((c) => (c.includes(ev) ? c : [...c, ev]));
    };
    if (reduce) {
      if (!done) {
        setShown(steps.length);
        markDone();
      }
      return;
    }
    let t = 0;
    if (!done) {
      if (shown < steps.length) {
        t = window.setTimeout(() => setShown((s) => s + 1), shown === 0 ? FIRST_MS : STEP_MS);
      } else {
        t = window.setTimeout(markDone, SETTLE_MS);
      }
    } else {
      t = window.setTimeout(
        () => {
          manualRef.current = false;
          setEv((e) => (e + 1) % EVENTS.length);
          setShown(0);
          setDone(false);
        },
        manualRef.current ? MANUAL_HOLD_MS : HOLD_MS
      );
    }
    return () => window.clearTimeout(t);
  }, [visible, ev, shown, done, reduce]);

  const pick = (i: number) => {
    manualRef.current = true;
    setEv(i);
    setShown(0);
    setDone(false);
  };

  const e = EVENTS[ev];
  const cur = shown - 1;
  const active = !done && cur >= 0 ? e.steps[cur].agent : null;
  const curFrom = cur >= 0 ? fromOf(e.steps, cur) : null;

  const involved = new Set<NodeId>();
  const edges: { key: string; a: NodeId; b: NodeId; latest: boolean }[] = [];
  for (let i = 0; i < shown; i++) {
    const a = fromOf(e.steps, i);
    const b = e.steps[i].agent;
    involved.add(b);
    if (a !== "job") involved.add(a);
    if (a !== b) {
      const key = `${a}-${b}`;
      const latest = i === cur && !done;
      const existing = edges.find((x) => x.key === key);
      if (existing) existing.latest = existing.latest || latest;
      else edges.push({ key, a, b, latest });
    }
  }
  const hubActive = !done && curFrom === "job";

  const totals = completed.reduce(
    (t, i) => {
      const x = EVENTS[i].tally;
      return {
        messages: t.messages + x.messages,
        minutes: t.minutes + x.minutes,
        billed: t.billed + x.billed,
        needed: t.needed + x.needed,
      };
    },
    { messages: 0, minutes: 0, billed: 0, needed: 0 }
  );

  const hovered = hover ? AGENTS.find((a) => a.id === hover) : null;

  return (
    <section ref={rootRef} className="py-16 sm:py-24">
      <div className="max-w-3xl">
        <p className="eyebrow">The chain reaction</p>
        <h2 className="mt-3 text-3xl font-light tracking-tight text-foreground sm:text-5xl">
          One job. Seven agents. <span className="text-accent">Watch them work together.</span>
        </h2>
        <p className="mt-4 text-lg text-muted">
          Something changes on a job. Pick an event and watch the agents pass the work along.
        </p>
        <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          Sample builder · Home addition · Sample data
        </p>
      </div>

      <div className="deep-card relative mt-10 overflow-hidden rounded-[28px] p-4 sm:p-6 lg:p-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          Pick what happens
        </p>
        <div className="-mx-4 mt-3 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {EVENTS.map((x, i) => {
            const on = i === ev;
            const pct = done ? 100 : (shown / x.steps.length) * 100;
            return (
              <button
                key={x.label}
                type="button"
                onClick={() => pick(i)}
                aria-pressed={on}
                className={`relative shrink-0 snap-start overflow-hidden rounded-full border px-4 py-2 text-[14px] transition ${
                  on
                    ? "border-live bg-live/15 text-foreground"
                    : "border-white/15 text-foreground/75 hover:border-live/50 hover:text-foreground"
                }`}
              >
                <span className="mr-2 font-mono text-[11px] text-muted">0{i + 1}</span>
                {x.label}
                {completed.includes(i) && !on && <span className="ml-2 text-live">✓</span>}
                {on && (
                  <span
                    className="absolute bottom-0 left-0 h-[2px] bg-live transition-[width] duration-700"
                    style={{ width: `${pct}%` }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-stretch">
          <div>
            <div className="relative hidden sm:block">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="h-auto w-full"
                role="img"
                aria-label="Seven AI agents around one job, passing work to each other"
              >
                {AGENTS.map((a) => (
                  <line
                    key={`spoke-${a.id}`}
                    x1={CX}
                    y1={CY}
                    x2={POS[a.id].x}
                    y2={POS[a.id].y}
                    stroke="white"
                    strokeOpacity={0.07}
                    strokeWidth={1}
                  />
                ))}

                {edges.map((x) => (
                  <path
                    key={x.key}
                    d={pathD(x.a, x.b)}
                    fill="none"
                    stroke="var(--live)"
                    strokeOpacity={x.latest ? 0.9 : 0.3}
                    strokeWidth={x.latest ? 2 : 1.25}
                    strokeDasharray={x.latest ? "5 6" : undefined}
                    style={{ transition: "stroke-opacity .5s" }}
                  >
                    {x.latest && !reduce && (
                      <animate
                        attributeName="stroke-dashoffset"
                        from="22"
                        to="0"
                        dur="0.8s"
                        repeatCount="indefinite"
                      />
                    )}
                  </path>
                ))}

                <g>
                  <rect
                    x={CX - 82}
                    y={CY - 31}
                    width={164}
                    height={62}
                    rx={16}
                    fill="rgba(255,255,255,0.06)"
                    stroke={hubActive ? "var(--live)" : "rgba(255,255,255,0.2)"}
                    strokeWidth={1.25}
                    style={{ transition: "stroke .4s" }}
                  />
                  <text
                    x={CX}
                    y={CY - 6}
                    textAnchor="middle"
                    className="font-mono"
                    fontSize={10}
                    letterSpacing={1.6}
                    fill="var(--muted)"
                  >
                    THE JOB
                  </text>
                  <text x={CX} y={CY + 15} textAnchor="middle" fontSize={15} fill="var(--foreground)">
                    Rivera addition
                  </text>
                </g>

                {AGENTS.map((a) => {
                  const p = POS[a.id];
                  const isActive = active === a.id;
                  const isOn = isActive || involved.has(a.id);
                  const above = p.y < CY - 10;
                  return (
                    <g
                      key={a.id}
                      onMouseEnter={() => setHover(a.id)}
                      onMouseLeave={() => setHover(null)}
                    >
                      {isActive && !reduce && (
                        <circle cx={p.x} cy={p.y} r={28} fill="none" stroke="var(--live)" strokeWidth={2}>
                          <animate attributeName="r" values="28;44" dur="1.4s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0.7;0" dur="1.4s" repeatCount="indefinite" />
                        </circle>
                      )}
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={28}
                        fill={
                          isActive
                            ? "var(--live)"
                            : isOn
                            ? "rgba(25,194,181,0.16)"
                            : "rgba(255,255,255,0.04)"
                        }
                        stroke={isOn ? "var(--live)" : "rgba(255,255,255,0.22)"}
                        strokeWidth={1.5}
                        style={{ transition: "fill .4s, stroke .4s" }}
                      />
                      <text
                        x={p.x}
                        y={p.y + 4}
                        textAnchor="middle"
                        className="font-mono"
                        fontSize={12}
                        fill={isActive ? "#0c2b2d" : "var(--foreground)"}
                        opacity={isOn ? 1 : 0.7}
                      >
                        {a.short}
                      </text>
                      <text
                        x={p.x}
                        y={above ? p.y - 40 : p.y + 50}
                        textAnchor="middle"
                        fontSize={14}
                        fill="var(--foreground)"
                        opacity={isOn ? 1 : 0.6}
                        style={{ transition: "opacity .4s" }}
                      >
                        {a.name}
                      </text>
                    </g>
                  );
                })}

                {!reduce && cur >= 0 && !done && curFrom && curFrom !== e.steps[cur].agent && (
                  <Packet key={`${ev}-${cur}`} from={curFrom} to={e.steps[cur].agent} />
                )}
              </svg>

              {hovered && (
                <div
                  className="pointer-events-none absolute z-10 w-60 rounded-xl border border-white/15 bg-[#0c2b2d]/95 px-3 py-2 text-[13px] leading-snug text-foreground shadow-lg"
                  style={{
                    left: `${(POS[hovered.id].x / W) * 100}%`,
                    top: `${(POS[hovered.id].y / H) * 100}%`,
                    transform: `translate(-50%, ${
                      POS[hovered.id].y < CY ? "44px" : "calc(-100% - 44px)"
                    })`,
                  }}
                >
                  <span className="block font-medium">{hovered.name}</span>
                  <span className="text-muted">{hovered.role}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 sm:hidden">
              {AGENTS.map((a) => {
                const isActive = active === a.id;
                const isOn = involved.has(a.id);
                return (
                  <span
                    key={a.id}
                    className={`rounded-full border px-3 py-1.5 text-[13px] transition ${
                      isActive
                        ? "border-live bg-live text-[#0c2b2d]"
                        : isOn
                        ? "border-live/70 text-foreground"
                        : "border-white/15 text-foreground/60"
                    }`}
                  >
                    {a.name}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="glass-card flex flex-col rounded-2xl p-5 sm:p-6 lg:min-h-[32rem]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                Activity
              </span>
              <span className="flex items-center gap-2 font-mono text-[11px] text-muted">
                <span className={`h-2 w-2 rounded-full bg-live ${done ? "" : "animate-pulse"}`} />
                {done ? "Handled" : "Working"}
              </span>
            </div>

            <div
              className="mt-4 rounded-xl border border-dashed px-4 py-3"
              style={{ background: "var(--sand)", borderColor: "#C9A46A", color: "#7A5A1E" }}
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.14em]">What changed</span>
              <p className="mt-1 text-[14px] leading-snug">{e.trigger}</p>
            </div>

            <ol aria-live="polite" className="mt-4 space-y-3">
              {e.steps.slice(0, shown).map((s, i) => (
                <li key={`${ev}-${i}`} className="grid grid-cols-[5.5rem_1fr] gap-3">
                  <span className="pt-[3px] font-mono text-[11px] text-muted">{s.time}</span>
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
                      {nameOf(s.agent)}
                    </span>
                    <p className="mt-0.5 text-[15px] leading-snug text-foreground">
                      <Typed text={s.text} run={!reduce && i === cur && !done} />
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div
              className={`mt-auto pt-5 transition-all duration-500 ${
                done ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
              }`}
            >
              <div className="rounded-xl border border-[color:var(--line)] bg-white/70 p-4">
                <div className="grid grid-cols-3 gap-3">
                  {e.stats.map((st) => (
                    <div key={st.label}>
                      <div className="text-2xl font-light text-foreground">
                        {done ? (
                          <Count
                            key={`${ev}-${st.label}`}
                            value={st.value}
                            prefix={st.prefix}
                            suffix={st.suffix}
                            reduce={reduce}
                          />
                        ) : (
                          <>&nbsp;</>
                        )}
                      </div>
                      <div className="mt-1 text-[12px] leading-tight text-muted">{st.label}</div>
                    </div>
                  ))}
                </div>
                <p className="mt-3 border-t border-[color:var(--line)] pt-3 text-[14px] leading-snug">
                  <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                    Needs you:
                  </span>
                  <span className={e.needsYou ? "" : "text-foreground"} style={e.needsYou ? { color: "#7A5A1E" } : undefined}>
                    {e.needs}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
              This week so far
            </span>
            <span className="font-mono text-[11px] text-muted">
              {completed.length} of {EVENTS.length} events · sample data
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: "Messages handled", value: totals.messages, decimals: 0, prefix: "" },
              { label: "Hours back", value: totals.minutes / 60, decimals: 1, prefix: "" },
              { label: "Billed on time", value: totals.billed, decimals: 0, prefix: "$" },
              { label: "Needed you", value: totals.needed, decimals: 0, prefix: "" },
            ].map((t) => (
              <div key={t.label}>
                <div className="text-2xl font-light text-foreground sm:text-3xl">
                  <Count value={t.value} decimals={t.decimals} prefix={t.prefix} reduce={reduce} />
                </div>
                <div className="mt-1 text-[12px] text-muted">{t.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
