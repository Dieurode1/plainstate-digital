"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";

type AgentId = "desk" | "estimator" | "scheduler" | "sitelog" | "changes" | "billing" | "compliance";
type SourceId = "inbox" | "pastjobs" | "calendar" | "forecast" | "pricebook" | "books" | "contracts";
type NodeId = AgentId | SourceId | "job";
type Pt = { x: number; y: number };

type Agent = { id: AgentId; name: string; role: string; icon: string };
type Source = { id: SourceId; label: string };
type WhyOption = { label: string; note: string; chosen?: boolean };
type Why = { q: string; options: WhyOption[]; conclusion?: string };
type Step = {
  agent: AgentId;
  time: string;
  text: string;
  from?: AgentId | "job";
  reads?: SourceId[];
  tag?: string;
  gate?: boolean;
  why?: Why;
};
type Stat = { value: number; label: string; prefix?: string; suffix?: string };
type BarId = "pour" | "framing" | "rough" | "drywall";
type Bar = { start: number; len: number; state?: "moved" | "added" | "flag"; note?: string };
type Mark = { at: number; state?: "moved" | "done" | "new"; note?: string; side?: "left" | "right" };
type Sched = { bars: Record<BarId, Bar>; draw: Mark; visit: Mark | null; weather: number | null };
type Patch = { after: number; apply: (s: Sched) => void };
type Tally = { messages: number; minutes: number; billed: number; needed: number };
type ChainEvent = {
  label: string;
  trigger: string;
  steps: Step[];
  stats: Stat[];
  needs: string;
  needsYou: boolean;
  tally: Tally;
  patches: Patch[];
};

const AGENTS: Agent[] = [
  { id: "desk", name: "Front desk", role: "Answers new leads and keeps clients updated.", icon: "M4 5h16v11H10l-5 4v-4H4z" },
  { id: "estimator", name: "Estimator", role: "Drafts ballparks from photos and your past jobs.", icon: "M6 3h12v18H6z M9 7h6 M9 11h1 M14 11h1 M9 15h1 M14 15h1" },
  { id: "scheduler", name: "Scheduler", role: "Keeps crews, deliveries and inspections in step.", icon: "M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5" },
  { id: "sitelog", name: "Site log", role: "Turns notes, photos and voice memos into the daily record.", icon: "M7 5h10v16H7z M10 3h4v4h-4z M10 11h4 M10 15h4" },
  { id: "changes", name: "Change orders", role: "Prices extra work and gets it signed before it starts.", icon: "M5 19l1-4L16 5l3 3L9 18z M14 7l3 3" },
  { id: "billing", name: "Billing", role: "Builds draws and invoices and follows up until they're paid.", icon: "M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6 M9 16h3" },
  { id: "compliance", name: "Compliance", role: "Tracks insurance, licenses and lien waivers.", icon: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z M9 12l2 2 4-4" },
];

const SOURCES: Source[] = [
  { id: "inbox", label: "Email & texts" },
  { id: "pastjobs", label: "Past jobs" },
  { id: "calendar", label: "Crew calendar" },
  { id: "forecast", label: "Forecast" },
  { id: "pricebook", label: "Price book" },
  { id: "books", label: "Accounting" },
  { id: "contracts", label: "Contracts" },
];
const SRC = Object.fromEntries(SOURCES.map((s) => [s.id, s.label])) as Record<SourceId, string>;

const BASE: Sched = {
  bars: {
    pour: { start: 3, len: 1 },
    framing: { start: 5, len: 4 },
    rough: { start: 9, len: 2 },
    drywall: { start: 12, len: 3 },
  },
  draw: { at: 4 },
  visit: null,
  weather: null,
};

const EVENTS: ChainEvent[] = [
  {
    label: "Rain on Thursday",
    trigger: "Forecast: heavy rain Thursday. That's the day the foundation gets poured.",
    steps: [
      { agent: "scheduler", from: "job", time: "5:40 AM", reads: ["forecast", "calendar"], tag: "rain Thu", text: "Saw heavy rain coming Thursday, the day of the foundation pour. Looking for the next dry day." },
      { agent: "scheduler", time: "5:41 AM", reads: ["calendar"], text: "Monday is clear, and the crew and pump truck are both free. Moved the pour.", why: {"q": "Why Monday?", "options": [{"label": "Friday", "note": "ground still wet from the rain", "chosen": false}, {"label": "Saturday", "note": "crew is off, about $1,100 in overtime", "chosen": false}, {"label": "Monday", "note": "crew and pump truck free, finish date holds", "chosen": true}]} },
      { agent: "scheduler", time: "5:42 AM", reads: ["inbox"], text: "Texted the pump company, the concrete supplier and the framing crew with the new dates." },
      { agent: "desk", time: "5:43 AM", reads: ["inbox"], tag: "new date", text: "Let the Riveras know the pour moved to Monday because of rain. Their finish date doesn't change." },
      { agent: "billing", from: "scheduler", time: "5:44 AM", reads: ["contracts", "books"], tag: "new date", text: "Moved the foundation draw request from Friday to next Wednesday." },
      { agent: "sitelog", from: "scheduler", time: "5:44 AM", reads: ["forecast"], tag: "rain day", text: "Logged Thursday as a weather day with the forecast attached, in case the schedule ever gets questioned." },
    ],
    stats: [
      { value: 4, label: "messages sent" },
      { value: 1, label: "draw moved" },
      { value: 0, label: "calls for you" },
    ],
    needs: "Nothing. You'll see it in tonight's summary.",
    needsYou: false,
    tally: { messages: 4, minutes: 60, billed: 0, needed: 0 },
    patches: [
      {
        after: 1,
        apply: (s) => {
          s.bars.pour = { start: 5, len: 1, state: "moved", note: "Moved to Mon" };
          s.bars.framing = { start: 6, len: 4, state: "moved" };
          s.bars.rough = { start: 10, len: 2, state: "moved" };
          s.bars.drywall = { ...s.bars.drywall, note: "Finish date holds" };
        },
      },
      { after: 4, apply: (s) => { s.draw = { at: 7, state: "moved", note: "Draw moved", side: "right" }; } },
      { after: 5, apply: (s) => { s.weather = 3; } },
    ],
  },
  {
    label: "Client adds outlets",
    trigger: "On the walkthrough, the Riveras ask for 4 more outlets and a ceiling fan.",
    steps: [
      { agent: "sitelog", from: "job", time: "3:15 PM", reads: ["inbox"], tag: "voice note", text: "Caught it in the super's voice note from the walkthrough: 4 outlets and a fan box in the new room." },
      { agent: "changes", time: "3:16 PM", reads: ["pricebook", "pastjobs"], tag: "4 outlets + fan", text: "Priced it from your price book: $840 and half a day for the electrician." },
      { agent: "changes", time: "3:17 PM", reads: ["contracts"], text: "Sent the change to the Riveras to sign before any work starts." },
      { agent: "desk", time: "7:12 PM", reads: ["inbox"], tag: "signed", text: "The Riveras signed. Sent them a copy for their records." },
      { agent: "scheduler", from: "changes", time: "7:13 PM", reads: ["calendar"], tag: "+½ day", text: "Added half a day to the electrician's rough-in. Nothing else moves.", why: {"q": "Why only half a day?", "options": [{"label": "Push drywall back a day", "note": "would cost the drywall crew's slot", "chosen": false}, {"label": "Add half a day to electrical", "note": "fits in the free afternoon before drywall", "chosen": true}]} },
      { agent: "billing", from: "changes", time: "7:13 PM", reads: ["books"], tag: "$840", text: "Added $840 to the next draw request." },
    ],
    stats: [
      { value: 840, prefix: "$", label: "billed, not lost" },
      { value: 1, label: "signature before the work" },
      { value: 0, label: "hours of paperwork" },
    ],
    needs: "Nothing. It was under your $2,500 limit.",
    needsYou: false,
    tally: { messages: 3, minutes: 45, billed: 840, needed: 0 },
    patches: [
      { after: 4, apply: (s) => { s.bars.rough = { start: 9, len: 2.5, state: "added", note: "+½ day" }; } },
    ],
  },
  {
    label: "Insurance expiring",
    trigger: "The drywall crew's liability insurance runs out in 14 days. They're due on site before then.",
    steps: [
      { agent: "compliance", from: "job", time: "Mon 8:00 AM", reads: ["contracts"], tag: "COI ends", text: "The drywall crew's liability coverage ends in 14 days, and they're due on site before then." },
      { agent: "compliance", time: "Mon 8:01 AM", reads: ["inbox"], text: "Asked their office for the renewed certificate." },
      { agent: "compliance", time: "Thu 8:00 AM", reads: ["inbox"], text: "No reply yet. Asked again and flagged it in your summary." },
      { agent: "scheduler", time: "Thu 8:02 AM", reads: ["calendar", "pastjobs"], tag: "hold", text: "Checked the backup drywall crew. They can take the same dates if needed.", why: {"q": "Why line up a backup?", "options": [{"label": "Wait for the renewal", "note": "could cost 3 days if it comes in late", "chosen": false}, {"label": "Hold their start, ready the backup crew", "note": "same dates, no delay either way", "chosen": true}]} },
      { agent: "billing", from: "compliance", time: "Thu 8:02 AM", reads: ["books"], tag: "hold pay", text: "Holding the crew's next payment until coverage is on file." },
    ],
    stats: [
      { value: 14, label: "days of warning" },
      { value: 0, label: "uninsured crews on site" },
      { value: 1, label: "payment on hold" },
    ],
    needs: "Pick the backup crew if nothing arrives by Friday.",
    needsYou: true,
    tally: { messages: 3, minutes: 40, billed: 0, needed: 1 },
    patches: [
      { after: 0, apply: (s) => { s.bars.drywall = { ...s.bars.drywall, state: "flag", note: "Coverage ends mid-job" }; } },
      { after: 3, apply: (s) => { s.bars.drywall = { ...s.bars.drywall, state: "flag", note: "Backup crew ready" }; } },
    ],
  },
  {
    label: "Lead at 10:47 PM",
    trigger: "A homeowner fills out your website form at 10:47 PM, asking about a screened porch.",
    steps: [
      { agent: "desk", from: "job", time: "10:47 PM", reads: ["inbox"], tag: "new lead", text: "New inquiry for a screened porch. Replied in 2 minutes." },
      { agent: "desk", time: "10:52 PM", reads: ["inbox"], text: "Asked about size, timing and budget. They sent four photos of the back of the house." },
      { agent: "estimator", time: "10:55 PM", reads: ["pastjobs", "pricebook"], tag: "4 photos", text: "Compared the photos with three porches you've built. Ballpark: $38,000 to $46,000. Saved for you, not sent.", why: {"q": "Why $38,000 to $46,000?", "options": [{"label": "Porch, 12×14 ft", "note": "$36,500"}, {"label": "Porch, 14×16 ft", "note": "$41,200"}, {"label": "Porch, 16×18 ft, vaulted", "note": "$47,800"}], "conclusion": "Theirs looks about 14×18 ft from the photos, so it lands between the last two."} },
      { agent: "scheduler", from: "desk", time: "10:56 PM", reads: ["calendar"], tag: "visit", text: "Booked a site visit for Thursday at 9 AM. It's on your calendar." },
      { agent: "desk", time: "10:57 PM", reads: ["inbox"], tag: "Thu 9 AM", text: "Sent the homeowner a confirmation and what to expect at the visit." },
    ],
    stats: [
      { value: 2, suffix: " min", label: "to the first reply" },
      { value: 3, label: "past jobs compared" },
      { value: 1, label: "site visit booked" },
    ],
    needs: "Show up Thursday at 9. The ballpark is waiting for you.",
    needsYou: true,
    tally: { messages: 3, minutes: 30, billed: 0, needed: 0 },
    patches: [
      { after: 3, apply: (s) => { s.visit = { at: 3, state: "new", note: "Porch visit", side: "left" }; } },
    ],
  },
  {
    label: "Draw due Friday",
    trigger: "The next draw request is due to the lender on Friday.",
    steps: [
      { agent: "billing", from: "sitelog", time: "Tue 9:00 AM", reads: ["books", "contracts"], tag: "logs", text: "Pulled this month's site logs and approved changes. Draw total: $62,400." },
      { agent: "billing", time: "Tue 9:04 AM", reads: ["contracts"], text: "Checked it against the contract. One change is missing its signed copy.", why: {"q": "Why not send it now?", "options": [{"label": "Send it Tuesday as is", "note": "a missing signature is a common reason draws get sent back", "chosen": false}, {"label": "Fix it, send Thursday", "note": "still a day early, and right the first time", "chosen": true}]} },
      { agent: "changes", time: "Tue 9:05 AM", reads: ["contracts"], tag: "missing copy", text: "Found the signed copy and attached it." },
      { agent: "compliance", from: "billing", time: "Tue 9:06 AM", reads: ["inbox"], tag: "waivers", text: "Attached lien waivers from three subs. Asked the plumber for the one that's missing." },
      { agent: "compliance", time: "Wed 2:20 PM", reads: ["inbox"], text: "The plumber's waiver came in. Attached." },
      { agent: "billing", time: "Thu 10:00 AM", reads: ["books"], tag: "all set", text: "Sent the draw a day early, complete. Will check on it Monday if it isn't funded." },
    ],
    stats: [
      { value: 62400, prefix: "$", label: "billed" },
      { value: 1, label: "error caught" },
      { value: 1, suffix: " day", label: "early" },
    ],
    needs: "Nothing. You'll see the lender's reply when it lands.",
    needsYou: false,
    tally: { messages: 4, minutes: 150, billed: 62400, needed: 0 },
    patches: [
      { after: 5, apply: (s) => { s.draw = { at: 3, state: "done", note: "Sent a day early", side: "right" }; } },
    ],
  },
];

const GATE_EVENT = 1;
const GATE_AFTER = 1;
const CHANGE_AMOUNT = 840;

const STEP_MS = 2100;
const WHY_EXTRA_MS = 2600;
const FIRST_MS = 700;
const GATE_MS = 5000;
const SETTLE_MS = 1300;
const HOLD_MS = 6500;
const MANUAL_HOLD_MS = 9000;

const W = 760;
const H = 520;
const CX = 380;
const CY = 255;
const DAYS = 15;

const r2 = (n: number) => Math.round(n * 100) / 100;

const POS = (() => {
  const p = { job: { x: CX, y: CY } } as Record<NodeId, Pt>;
  const step = 360 / AGENTS.length;
  AGENTS.forEach((a, i) => {
    const t = ((-90 + i * step) * Math.PI) / 180;
    p[a.id] = { x: r2(CX + 205 * Math.cos(t)), y: r2(CY + 148 * Math.sin(t)) };
  });
  SOURCES.forEach((s, i) => {
    const t = ((-90 + step / 2 + i * step) * Math.PI) / 180;
    p[s.id] = { x: r2(CX + 318 * Math.cos(t)), y: r2(CY + 222 * Math.sin(t)) };
  });
  return p;
})();

const isAgent = (n: NodeId): n is AgentId => AGENTS.some((a) => a.id === n);

function control(a: NodeId, b: NodeId): Pt {
  const A = POS[a];
  const B = POS[b];
  const mx = (A.x + B.x) / 2;
  const my = (A.y + B.y) / 2;
  if (!isAgent(a) || !isAgent(b)) return { x: mx, y: my };
  return { x: mx + (CX - mx) * 0.55, y: my + (CY - my) * 0.55 };
}

function pathD(a: NodeId, b: NodeId) {
  const A = POS[a];
  const B = POS[b];
  const C = control(a, b);
  return `M${A.x} ${A.y} Q${C.x} ${C.y} ${B.x} ${B.y}`;
}

function quad(a: Pt, c: Pt, b: Pt, t: number): Pt {
  const u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
}

function fromOf(steps: Step[], i: number): AgentId | "job" {
  return steps[i].from ?? (i === 0 ? "job" : steps[i - 1].agent);
}

function nameOf(id: AgentId) {
  return AGENTS.find((a) => a.id === id)?.name ?? id;
}

const pillW = (s: string) => s.length * 7.2 + 22;
const pct = (n: number) => `${(n / DAYS) * 100}%`;

function buildRun(i: number, limit: number) {
  const e = EVENTS[i];
  const gated = i === GATE_EVENT && limit < CHANGE_AMOUNT;
  if (!gated) {
    return { steps: e.steps, orig: e.steps.map((_, k) => k), needs: e.needs, needsYou: e.needsYou, extra: 0 };
  }
  const steps: Step[] = [];
  const orig: number[] = [];
  e.steps.forEach((s, k) => {
    steps.push(k === GATE_AFTER + 1 ? { ...s, time: "3:21 PM" } : s);
    orig.push(k);
    if (k === GATE_AFTER) {
      steps.push({
        agent: "changes",
        time: "3:16 PM",
        gate: true,
        text: "$840 is over your $500 limit, so it went to you before anything else.",
      });
      orig.push(-1);
    }
  });
  return {
    steps,
    orig,
    needs: "One tap, because it was over your $500 limit.",
    needsYou: true,
    extra: 1,
  };
}

function schedFor(e: ChainEvent, origShown: number, done: boolean): Sched {
  const s: Sched = JSON.parse(JSON.stringify(BASE));
  e.patches.forEach((p) => {
    if (done || origShown > p.after) p.apply(s);
  });
  return s;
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
      {v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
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

function Packet({
  a,
  b,
  c,
  delay = 0,
  dur = 750,
  tag,
  small = false,
}: {
  a: Pt;
  b: Pt;
  c: Pt;
  delay?: number;
  dur?: number;
  tag?: string;
  small?: boolean;
}) {
  const ref = useRef<SVGGElement>(null);
  useEffect(() => {
    let raf = 0;
    const start = performance.now() + delay;
    const tick = (now: number) => {
      const raw = (now - start) / dur;
      const el = ref.current;
      if (el) {
        if (raw < 0) {
          el.setAttribute("opacity", "0");
        } else {
          const t = Math.min(1, raw);
          const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const p = quad(a, c, b, e);
          el.setAttribute("transform", `translate(${p.x} ${p.y})`);
          el.setAttribute("opacity", t < 1 ? "1" : "0");
        }
      }
      if (raw < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const w = tag ? tag.length * 6.6 + 16 : 0;
  return (
    <g ref={ref} opacity={0} transform={`translate(${a.x} ${a.y})`}>
      <circle r={small ? 7 : 11} fill="var(--live)" opacity={0.22} />
      <circle r={small ? 3 : 5} fill="var(--live)" />
      {tag && (
        <g transform="translate(0 -22)">
          <rect x={-w / 2} y={-10} width={w} height={20} rx={10} fill="#0c2b2d" stroke="var(--live)" strokeOpacity={0.7} />
          <text y={4} textAnchor="middle" className="font-mono" fontSize={10.5} fill="var(--live)">
            {tag}
          </text>
        </g>
      )}
    </g>
  );
}

const ROWS: { id: BarId; label: string }[] = [
  { id: "pour", label: "Foundation pour" },
  { id: "framing", label: "Framing" },
  { id: "rough", label: "Electrical" },
  { id: "drywall", label: "Drywall" },
];

const GRID = {
  backgroundImage: "linear-gradient(to right, rgba(255,255,255,0.07) 1px, transparent 1px)",
  backgroundSize: `${100 / DAYS}% 100%`,
};
const EASE = "left .8s cubic-bezier(.3,.7,.3,1), width .8s cubic-bezier(.3,.7,.3,1), right .8s cubic-bezier(.3,.7,.3,1)";

function Diamond({ m, base }: { m: Mark; base?: boolean }) {
  const on = !!m.state;
  const left = `calc(${pct(m.at + 0.5)} - 5px)`;
  return (
    <>
      <span
        className="absolute top-1/2 h-[10px] w-[10px] -translate-y-1/2 rotate-45 border"
        style={{
          left,
          transition: EASE,
          background: m.state === "done" || m.state === "new" ? "var(--live)" : on ? "rgba(25,194,181,0.35)" : "rgba(255,255,255,0.25)",
          borderColor: on ? "var(--live)" : "rgba(255,255,255,0.4)",
          boxShadow: on ? "0 0 10px rgba(25,194,181,0.5)" : undefined,
        }}
        title={base ? "Draw request" : m.note}
      />
      {m.note && (
        <span
          className="absolute top-1/2 hidden -translate-y-1/2 whitespace-nowrap font-mono text-[10.5px] text-live sm:block"
          style={
            m.side === "left"
              ? { right: `calc(${100 - ((m.at + 0.5) / DAYS) * 100}% + 12px)`, transition: EASE }
              : { left: `calc(${pct(m.at + 0.5)} + 12px)`, transition: EASE }
          }
        >
          {m.note}
        </span>
      )}
    </>
  );
}

function Schedule({ s }: { s: Sched }) {
  const days = ["M", "T", "W", "T", "F", "M", "T", "W", "T", "F", "M", "T", "W", "T", "F"];
  return (
    <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          Rivera addition · next 3 weeks
        </span>
        <span className="hidden font-mono text-[11px] text-muted sm:inline">Updates as the assistants work</span>
      </div>
      <div className="mt-3 grid grid-cols-[5.5rem_1fr] gap-x-3 gap-y-1.5 sm:grid-cols-[7.5rem_1fr]">
        <span />
        <div className="grid" style={{ gridTemplateColumns: `repeat(${DAYS}, 1fr)` }}>
          {days.map((d, i) => (
            <span
              key={i}
              className={`py-0.5 text-center font-mono text-[9px] sm:text-[10px] ${i % 5 === 0 ? "border-l border-white/15" : ""}`}
              style={
                s.weather === i
                  ? { background: "rgba(201,164,106,0.25)", color: "#E3C48E", transition: "background .5s" }
                  : { color: "var(--muted)", transition: "background .5s" }
              }
            >
              {s.weather === i ? "rain" : d}
            </span>
          ))}
        </div>
        {ROWS.map((r) => {
          const b = s.bars[r.id];
          const end = b.start + b.len;
          const cls =
            b.state === "flag"
              ? "border-dashed border-[#C9A46A] bg-[#C9A46A]/20"
              : b.state
              ? "border-live bg-live/30 shadow-[0_0_14px_rgba(25,194,181,0.35)]"
              : "border-white/20 bg-white/15";
          return (
            <Fragment key={r.id}>
              <span className="truncate pt-1 text-[12px] text-foreground/80 sm:text-[13px]">{r.label}</span>
              <div className="relative h-7 rounded-md" style={GRID}>
                <div
                  className={`absolute bottom-1 top-1 rounded-md border ${cls}`}
                  style={{ left: pct(b.start), width: pct(b.len), transition: `${EASE}, background-color .5s, border-color .5s` }}
                />
                {b.note && (
                  <span
                    className="absolute top-1/2 hidden -translate-y-1/2 whitespace-nowrap font-mono text-[10.5px] sm:block"
                    style={{
                      ...(end <= 11
                        ? { left: `calc(${pct(end)} + 8px)` }
                        : { right: `calc(${100 - (b.start / DAYS) * 100}% + 8px)` }),
                      color: b.state === "flag" ? "#E3C48E" : "var(--live)",
                      transition: EASE,
                    }}
                  >
                    {b.note}
                  </span>
                )}
              </div>
            </Fragment>
          );
        })}
        <span className="truncate pt-1 text-[12px] text-foreground/80 sm:text-[13px]">Draws & visits</span>
        <div className="relative h-7 rounded-md" style={GRID}>
          <Diamond m={s.draw} base />
          {s.visit && <Diamond m={s.visit} />}
        </div>
      </div>
    </div>
  );
}

function WhyPanel({
  why,
  open,
  auto,
  onToggle,
}: {
  why: Why;
  open: boolean;
  auto: boolean;
  onToggle: (open: boolean) => void;
}) {
  const evidence = why.options.every((o) => o.chosen === undefined);
  return (
    <div className="mt-1.5">
      <button
        type="button"
        onClick={() => onToggle(open)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-accent transition hover:opacity-80"
      >
        {why.q}
        <span className={`inline-block transition-transform duration-300 ${open ? "rotate-180" : ""}`}>▾</span>
      </button>
      <div
        className="grid transition-[grid-template-rows,opacity] duration-500 ease-out"
        style={{
          gridTemplateRows: open ? "1fr" : "0fr",
          opacity: open ? 1 : 0,
          transitionDelay: open && auto ? "900ms" : "0ms",
        }}
      >
        <div className="overflow-hidden">
          <div className="mt-2 rounded-lg border border-[color:var(--line)] bg-white/80 px-3 py-2.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {evidence ? "What it compared" : "Options it weighed"}
            </p>
            <ul className="mt-1.5 space-y-1.5">
              {why.options.map((o) => (
                <li key={o.label + o.note} className="flex gap-2 text-[13px] leading-snug">
                  <span
                    className={`mt-[2px] inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] ${
                      o.chosen === true
                        ? "bg-accent text-white"
                        : o.chosen === false
                        ? "bg-[#e7ecea] text-muted"
                        : "bg-accent-tint text-accent"
                    }`}
                  >
                    {o.chosen === true ? "✓" : o.chosen === false ? "✕" : "•"}
                  </span>
                  <span>
                    <span
                      className={
                        o.chosen === true
                          ? "font-medium text-foreground"
                          : o.chosen === false
                          ? "text-muted line-through decoration-[#9aa3a0]"
                          : "text-foreground"
                      }
                    >
                      {o.label}
                    </span>
                    <span className="text-muted"> · {o.note}</span>
                  </span>
                </li>
              ))}
            </ul>
            {why.conclusion && (
              <p className="mt-2 border-t border-[color:var(--line)] pt-2 text-[13px] leading-snug text-foreground">
                {why.conclusion}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const PW = 340;
const PH = 300;
const PCX = 170;
const PCY = 150;

const MPOS = (() => {
  const p = { job: { x: PCX, y: PCY } } as Record<AgentId | "job", Pt>;
  const step = 360 / AGENTS.length;
  AGENTS.forEach((a, i) => {
    const t = ((-90 + i * step) * Math.PI) / 180;
    p[a.id] = { x: r2(PCX + 128 * Math.cos(t)), y: r2(PCY + 106 * Math.sin(t)) };
  });
  return p;
})();

function mControl(a: AgentId | "job", b: AgentId): Pt {
  const A = MPOS[a];
  const B = MPOS[b];
  const mx = (A.x + B.x) / 2;
  const my = (A.y + B.y) / 2;
  if (a === "job") return { x: mx, y: my };
  return { x: r2(mx + (PCX - mx) * 0.55), y: r2(my + (PCY - my) * 0.55) };
}

function PhoneRing({
  active,
  involved,
  edges,
  curStep,
  curFrom,
  gating,
  hubActive,
  done,
  reduce,
  pkKey,
}: {
  active: AgentId | null;
  involved: Set<AgentId>;
  edges: { key: string; a: AgentId | "job"; b: AgentId; latest: boolean }[];
  curStep: Step | null;
  curFrom: AgentId | "job" | null;
  gating: boolean;
  hubActive: boolean;
  done: boolean;
  reduce: boolean;
  pkKey: string;
}) {
  const handoff = curStep && curFrom && curFrom !== curStep.agent;
  const line = done
    ? "Handled. The summary is in the activity below."
    : gating
    ? "Waiting on you: one tap to send the change."
    : curStep && handoff
    ? `${curFrom === "job" ? "The job" : nameOf(curFrom as AgentId)} → ${nameOf(curStep.agent)}`
    : curStep
    ? `${nameOf(curStep.agent)} is working`
    : "Starting…";
  return (
    <div className="sm:hidden">
      <svg
        viewBox={`0 0 ${PW} ${PH}`}
        className="h-auto w-full"
        role="img"
        aria-label="Seven AI assistants around one job, passing work to each other"
      >
        {AGENTS.map((a) => (
          <line
            key={`ms-${a.id}`}
            x1={PCX}
            y1={PCY}
            x2={MPOS[a.id].x}
            y2={MPOS[a.id].y}
            stroke="white"
            strokeOpacity={0.06}
          />
        ))}
        {edges.map((x) => {
          const A = MPOS[x.a];
          const B = MPOS[x.b];
          const C = mControl(x.a, x.b);
          return (
            <path
              key={`me-${x.key}`}
              d={`M${A.x} ${A.y} Q${C.x} ${C.y} ${B.x} ${B.y}`}
              fill="none"
              stroke="var(--live)"
              strokeOpacity={x.latest ? 0.9 : 0.3}
              strokeWidth={x.latest ? 2 : 1.25}
              strokeDasharray={x.latest ? "5 6" : undefined}
            >
              {x.latest && !reduce && (
                <animate attributeName="stroke-dashoffset" from="22" to="0" dur="0.8s" repeatCount="indefinite" />
              )}
            </path>
          );
        })}

        {(hubActive || gating) && !reduce && (
          <rect
            x={PCX - 72}
            y={PCY - 29}
            width={144}
            height={58}
            rx={16}
            fill="none"
            stroke={gating ? "#C9A46A" : "var(--live)"}
            strokeWidth={1.5}
          >
            <animate attributeName="opacity" values="0.8;0" dur="1.3s" repeatCount="indefinite" />
          </rect>
        )}
        <rect
          x={PCX - 66}
          y={PCY - 23}
          width={132}
          height={46}
          rx={13}
          fill={gating ? "rgba(201,164,106,0.14)" : "rgba(255,255,255,0.06)"}
          stroke={gating ? "#C9A46A" : hubActive ? "var(--live)" : "rgba(255,255,255,0.2)"}
          strokeWidth={1.25}
        />
        <text
          x={PCX}
          y={PCY - 5}
          textAnchor="middle"
          className="font-mono"
          fontSize={8.5}
          letterSpacing={1.4}
          fill={gating ? "#E3C48E" : "var(--muted)"}
        >
          {gating ? "WITH YOU" : "THE JOB"}
        </text>
        <text x={PCX} y={PCY + 12} textAnchor="middle" fontSize={12} fill="var(--foreground)">
          {gating ? "Waiting on one tap" : "Rivera addition"}
        </text>

        {AGENTS.map((a) => {
          const p = MPOS[a.id];
          const isActive = active === a.id;
          const isOn = isActive || involved.has(a.id);
          const above = p.y < PCY - 10;
          return (
            <g key={`ma-${a.id}`}>
              {isActive && !reduce && (
                <circle cx={p.x} cy={p.y} r={19} fill="none" stroke="var(--live)" strokeWidth={2}>
                  <animate attributeName="r" values="19;30" dur="1.4s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.7;0" dur="1.4s" repeatCount="indefinite" />
                </circle>
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={19}
                fill={isActive ? "var(--live)" : isOn ? "rgba(25,194,181,0.16)" : "#10343a"}
                stroke={isOn ? "var(--live)" : "rgba(255,255,255,0.22)"}
                strokeWidth={1.5}
                style={{ transition: "fill .4s, stroke .4s" }}
              />
              <g transform={`translate(${r2(p.x - 9.6)} ${r2(p.y - 9.6)}) scale(0.8)`}>
                <path
                  d={a.icon}
                  fill="none"
                  stroke={isActive ? "#0c2b2d" : "var(--foreground)"}
                  strokeOpacity={isOn ? 1 : 0.7}
                  strokeWidth={1.9}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
              <text
                x={p.x}
                y={above ? p.y - 27 : p.y + 35}
                textAnchor="middle"
                fontSize={11.5}
                fill="var(--foreground)"
                opacity={isOn ? 1 : 0.6}
                style={{ transition: "opacity .4s" }}
              >
                {a.name}
              </text>
            </g>
          );
        })}

        {!reduce && curStep && curFrom && curFrom !== curStep.agent && (
          <g key={`mpk-${pkKey}`}>
            <Packet a={MPOS[curFrom]} c={mControl(curFrom, curStep.agent)} b={MPOS[curStep.agent]} tag={curStep.tag} />
          </g>
        )}
      </svg>

      <div className="mt-1 min-h-[2.75rem] text-center" aria-live="polite">
        <p className="text-[14px] text-foreground">{line}</p>
        {!done && curStep?.reads && curStep.reads.length > 0 && (
          <p className="mt-0.5 font-mono text-[11px] text-muted">
            Checking: {curStep.reads.map((r) => SRC[r]).join(" · ")}
          </p>
        )}
      </div>
    </div>
  );
}

export default function AgentChain() {
  const rootRef = useRef<HTMLElement>(null);
  const manualRef = useRef(false);
  const [ev, setEv] = useState(0);
  const [shown, setShown] = useState(0);
  const [done, setDone] = useState(false);
  const [completed, setCompleted] = useState<Record<number, number>>({});
  const [visible, setVisible] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [hover, setHover] = useState<AgentId | null>(null);
  const [limit, setLimit] = useState(2500);
  const [pinned, setPinned] = useState<Record<string, boolean>>({});
  const pickerRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLOListElement>(null);
  const stickRef = useRef(true);

  useEffect(() => {
    setPinned({});
  }, [ev]);

  const run = useMemo(() => buildRun(ev, limit), [ev, limit]);
  const steps = run.steps;

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const finish = () => {
      setDone(true);
      setCompleted((c) => ({ ...c, [ev]: run.extra }));
    };
    if (reduce) {
      if (!done) {
        setShown(steps.length);
        finish();
      }
      return;
    }
    let t = 0;
    if (!done) {
      if (shown < steps.length) {
        const cur = shown - 1;
        const wait = shown === 0 ? FIRST_MS : steps[cur]?.gate ? GATE_MS : steps[cur]?.why ? STEP_MS + WHY_EXTRA_MS : STEP_MS;
        t = window.setTimeout(() => setShown((s) => s + 1), wait);
      } else {
        t = window.setTimeout(finish, SETTLE_MS);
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
  }, [visible, ev, shown, done, reduce, run, steps]);

  useEffect(() => {
    const box = pickerRef.current;
    if (!box || box.scrollWidth <= box.clientWidth + 1) return;
    const btn = box.children[ev] as HTMLElement | undefined;
    if (!btn) return;
    const left = box.scrollLeft + btn.getBoundingClientRect().left - box.getBoundingClientRect().left - 16;
    box.scrollTo({ left: Math.max(0, left), behavior: reduce ? "auto" : "smooth" });
  }, [ev, reduce]);

  useEffect(() => {
    stickRef.current = true;
    if (logRef.current) logRef.current.scrollTop = 0;
  }, [ev, limit]);

  useEffect(() => {
    stickRef.current = true;
  }, [shown]);

  useEffect(() => {
    if (!visible) return;
    const id = window.setInterval(() => {
      const el = logRef.current;
      if (!el || !stickRef.current || el.scrollHeight <= el.clientHeight) return;
      const last = el.lastElementChild as HTMLElement | null;
      const maxTop = el.scrollHeight - el.clientHeight;
      const target = last ? Math.min(maxTop, Math.max(0, last.offsetTop - 4)) : maxTop;
      if (Math.abs(el.scrollTop - target) > 2) el.scrollTop = target;
    }, 250);
    return () => window.clearInterval(id);
  }, [visible]);

  const pick = (i: number) => {
    manualRef.current = true;
    setEv(i);
    setShown(0);
    setDone(false);
  };

  const chooseLimit = (v: number) => {
    setLimit(v);
    pick(GATE_EVENT);
  };

  const e = EVENTS[ev];
  const cur = shown - 1;
  const curStep = !done && cur >= 0 ? steps[cur] : null;
  const active = curStep?.agent ?? null;
  const curFrom = cur >= 0 ? fromOf(steps, cur) : null;
  const gating = !!curStep?.gate;
  const hubActive = !done && curFrom === "job";

  const sendIt = () => {
    if (curStep?.gate) setShown((s) => s + 1);
  };

  const activeSources = new Set<SourceId>(curStep?.reads ?? []);
  const usedSources = new Set<SourceId>();
  const involved = new Set<AgentId>();
  const edges: { key: string; a: AgentId | "job"; b: AgentId; latest: boolean }[] = [];
  for (let i = 0; i < shown; i++) {
    const a = fromOf(steps, i);
    const b = steps[i].agent;
    steps[i].reads?.forEach((r) => usedSources.add(r));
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

  const origShown = run.orig.slice(0, shown).filter((k) => k >= 0).length;
  const sched = useMemo(() => schedFor(EVENTS[ev], origShown, done), [ev, origShown, done]);

  const totals = Object.keys(completed)
    .map(Number)
    .reduce(
      (t, i) => {
        const x = EVENTS[i].tally;
        return {
          messages: t.messages + x.messages,
          minutes: t.minutes + x.minutes,
          billed: t.billed + x.billed,
          needed: t.needed + x.needed + (completed[i] ?? 0),
        };
      },
      { messages: 0, minutes: 0, billed: 0, needed: 0 }
    );

  const hovered = hover ? AGENTS.find((a) => a.id === hover) : null;

  return (
    <section ref={rootRef} className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-3xl">
          <p className="eyebrow">The chain reaction</p>
          <h2 className="mt-3 text-3xl font-light tracking-tight text-foreground sm:text-5xl">
            One job. Seven AI assistants. <span className="text-accent">Watch them work together.</span>
          </h2>
          <p className="mt-4 text-lg text-muted">
            Something changes on a job. Pick an event and watch the assistants pass the work along.
          </p>
          <p className="mt-2 text-[15px] text-muted">Not a builder? Swap in your own business. The names change, the chain reactions don&apos;t.</p>
          <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            Sample builder · Home addition · Sample data
          </p>
        </div>

        <div className="deep-card relative mt-10 overflow-hidden rounded-[28px] p-4 sm:p-6 lg:p-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Pick what happens</p>
          <div className="relative mt-3">
          <div
            ref={pickerRef}
            className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          >
            {EVENTS.map((x, i) => {
              const on = i === ev;
              const p = done ? 100 : (shown / steps.length) * 100;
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
                  {i in completed && !on && <span className="ml-2 text-live">✓</span>}
                  {on && (
                    <span
                      className="absolute bottom-0 left-0 h-[2px] bg-live transition-[width] duration-700"
                      style={{ width: `${p}%` }}
                    />
                  )}
                </button>
              );
            })}
          </div>
          <div className="pointer-events-none absolute -right-4 bottom-1 top-0 w-14 bg-gradient-to-l from-[var(--deep)] to-transparent sm:hidden" />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
              Changes that come to you first
            </span>
            <div className="inline-flex rounded-full border border-white/15 p-1">
              {[500, 2500].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => chooseLimit(v)}
                  aria-pressed={limit === v}
                  className={`rounded-full px-3 py-1 text-[13px] transition ${
                    limit === v ? "bg-live text-[#0c2b2d]" : "text-foreground/75 hover:text-foreground"
                  }`}
                >
                  Over ${v.toLocaleString("en-US")}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-stretch">
            <div>
              <div className="relative hidden sm:block">
                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  className="h-auto w-full"
                  role="img"
                  aria-label="Seven AI assistants around one job, reading the builder's information and passing work to each other"
                >
                  {AGENTS.map((a) => (
                    <line
                      key={`spoke-${a.id}`}
                      x1={CX}
                      y1={CY}
                      x2={POS[a.id].x}
                      y2={POS[a.id].y}
                      stroke="white"
                      strokeOpacity={0.06}
                      strokeWidth={1}
                    />
                  ))}

                  {active &&
                    Array.from(activeSources).map((sid) => (
                      <line
                        key={`sl-${sid}`}
                        x1={POS[sid].x}
                        y1={POS[sid].y}
                        x2={POS[active].x}
                        y2={POS[active].y}
                        stroke="var(--live)"
                        strokeOpacity={0.45}
                        strokeWidth={1}
                        strokeDasharray="2 5"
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
                        <animate attributeName="stroke-dashoffset" from="22" to="0" dur="0.8s" repeatCount="indefinite" />
                      )}
                    </path>
                  ))}

                  {SOURCES.map((s) => {
                    const p = POS[s.id];
                    const w = pillW(s.label);
                    const on = activeSources.has(s.id);
                    const used = usedSources.has(s.id);
                    return (
                      <g key={s.id}>
                        <rect
                          x={p.x - w / 2}
                          y={p.y - 12}
                          width={w}
                          height={24}
                          rx={12}
                          fill={on ? "rgba(25,194,181,0.18)" : "rgba(255,255,255,0.03)"}
                          stroke={on ? "var(--live)" : used ? "rgba(25,194,181,0.45)" : "rgba(255,255,255,0.14)"}
                          strokeWidth={1}
                          style={{ transition: "fill .4s, stroke .4s" }}
                        />
                        <text
                          x={p.x}
                          y={p.y + 3.5}
                          textAnchor="middle"
                          className="font-mono"
                          fontSize={10}
                          letterSpacing={0.8}
                          fill="var(--foreground)"
                          opacity={on ? 1 : used ? 0.75 : 0.45}
                          style={{ transition: "opacity .4s" }}
                        >
                          {s.label.toUpperCase()}
                        </text>
                      </g>
                    );
                  })}

                  <g>
                    {(hubActive || gating) && !reduce && (
                      <rect
                        x={CX - 92}
                        y={CY - 38}
                        width={184}
                        height={76}
                        rx={20}
                        fill="none"
                        stroke={gating ? "#C9A46A" : "var(--live)"}
                        strokeWidth={1.5}
                      >
                        <animate attributeName="opacity" values="0.8;0" dur="1.3s" repeatCount="indefinite" />
                      </rect>
                    )}
                    <rect
                      x={CX - 84}
                      y={CY - 31}
                      width={168}
                      height={62}
                      rx={16}
                      fill={gating ? "rgba(201,164,106,0.14)" : "rgba(255,255,255,0.06)"}
                      stroke={gating ? "#C9A46A" : hubActive ? "var(--live)" : "rgba(255,255,255,0.2)"}
                      strokeWidth={1.25}
                      style={{ transition: "stroke .4s, fill .4s" }}
                    />
                    <text
                      x={CX}
                      y={CY - 6}
                      textAnchor="middle"
                      className="font-mono"
                      fontSize={10}
                      letterSpacing={1.6}
                      fill={gating ? "#E3C48E" : "var(--muted)"}
                    >
                      {gating ? "WITH YOU" : "THE JOB"}
                    </text>
                    <text x={CX} y={CY + 15} textAnchor="middle" fontSize={15} fill="var(--foreground)">
                      {gating ? "Waiting on one tap" : "Rivera addition"}
                    </text>
                  </g>

                  {AGENTS.map((a) => {
                    const p = POS[a.id];
                    const isActive = active === a.id;
                    const isOn = isActive || involved.has(a.id);
                    const above = p.y < CY - 10;
                    return (
                      <g key={a.id} onMouseEnter={() => setHover(a.id)} onMouseLeave={() => setHover(null)}>
                        {isActive && !reduce && (
                          <circle cx={p.x} cy={p.y} r={30} fill="none" stroke="var(--live)" strokeWidth={2}>
                            <animate attributeName="r" values="30;46" dur="1.4s" repeatCount="indefinite" />
                            <animate attributeName="opacity" values="0.7;0" dur="1.4s" repeatCount="indefinite" />
                          </circle>
                        )}
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={30}
                          fill={isActive ? "var(--live)" : isOn ? "rgba(25,194,181,0.16)" : "#10343a"}
                          stroke={isOn ? "var(--live)" : "rgba(255,255,255,0.22)"}
                          strokeWidth={1.5}
                          style={{ transition: "fill .4s, stroke .4s" }}
                        />
                        <g transform={`translate(${p.x - 12} ${p.y - 12})`}>
                          <path
                            d={a.icon}
                            fill="none"
                            stroke={isActive ? "#0c2b2d" : "var(--foreground)"}
                            strokeOpacity={isOn ? 1 : 0.7}
                            strokeWidth={1.6}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </g>
                        <text
                          x={p.x}
                          y={above ? p.y - 42 : p.y + 52}
                          textAnchor="middle"
                          fontSize={15}
                          fill="var(--foreground)"
                          opacity={isOn ? 1 : 0.6}
                          style={{ transition: "opacity .4s" }}
                        >
                          {a.name}
                        </text>
                      </g>
                    );
                  })}

                  {!reduce && curStep && curFrom && (
                    <g key={`pk-${ev}-${limit}-${cur}`}>
                      {curFrom !== curStep.agent && (
                        <Packet
                          a={POS[curFrom]}
                          c={control(curFrom, curStep.agent)}
                          b={POS[curStep.agent]}
                          tag={curStep.tag}
                        />
                      )}
                      {(curStep.reads ?? []).map((r, k) => {
                        const A = POS[r];
                        const B = POS[curStep.agent];
                        return (
                          <Packet
                            key={r}
                            a={A}
                            c={{ x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 }}
                            b={B}
                            delay={(curFrom !== curStep.agent ? 650 : 0) + k * 140}
                            dur={600}
                            small
                          />
                        );
                      })}
                    </g>
                  )}
                </svg>

                {hovered && (
                  <div
                    className="pointer-events-none absolute z-10 w-60 rounded-xl border border-white/15 bg-[#0c2b2d]/95 px-3 py-2 text-[13px] leading-snug text-foreground shadow-lg"
                    style={{
                      left: `${(POS[hovered.id].x / W) * 100}%`,
                      top: `${(POS[hovered.id].y / H) * 100}%`,
                      transform: `translate(-50%, ${POS[hovered.id].y < CY ? "44px" : "calc(-100% - 44px)"})`,
                    }}
                  >
                    <span className="block font-medium">{hovered.name}</span>
                    <span className="text-muted">{hovered.role}</span>
                  </div>
                )}
              </div>

              <PhoneRing
                active={active}
                involved={involved}
                edges={edges}
                curStep={curStep}
                curFrom={curFrom}
                gating={gating}
                hubActive={hubActive}
                done={done}
                reduce={reduce}
                pkKey={`${ev}-${limit}-${cur}`}
              />

              <Schedule s={sched} />
            </div>

            <div className="glass-card flex h-[36rem] flex-col rounded-2xl p-5 sm:h-auto sm:p-6 lg:min-h-[36rem]">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Activity</span>
                <span className="flex items-center gap-2 font-mono text-[11px] text-muted">
                  <span className={`h-2 w-2 rounded-full ${gating ? "bg-[#C9A46A]" : "bg-live"} ${done ? "" : "animate-pulse"}`} />
                  {done ? "Handled" : gating ? "With you" : "Working"}
                </span>
              </div>

              <div
                className="mt-4 rounded-xl border border-dashed px-4 py-3"
                style={{ background: "var(--sand)", borderColor: "#C9A46A", color: "#7A5A1E" }}
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.14em]">What changed</span>
                <p className="mt-1 text-[14px] leading-snug">{e.trigger}</p>
              </div>

              <ol
                ref={logRef}
                onTouchStart={() => {
                  stickRef.current = false;
                }}
                onWheel={() => {
                  stickRef.current = false;
                }}
                aria-live="polite"
                className="relative -mr-2 mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain pr-2 sm:mr-0 sm:flex-none sm:overflow-visible sm:pr-0"
              >
                {steps.slice(0, shown).map((s, i) => {
                  const passed = i < cur || done;
                  return (
                    <li key={`${ev}-${limit}-${i}`} className="grid grid-cols-[4.25rem_1fr] gap-3 sm:grid-cols-[5.5rem_1fr]">
                      <span className="pt-[3px] font-mono text-[11px] text-muted">{s.time}</span>
                      <div>
                        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
                          {nameOf(s.agent)}
                        </span>
                        {s.gate ? (
                          <div
                            className="mt-1 rounded-xl border px-3 py-2.5"
                            style={{ background: "var(--sand)", borderColor: "#C9A46A", color: "#7A5A1E" }}
                          >
                            <p className="text-[14px] leading-snug">{s.text}</p>
                            <p className="mt-1.5 text-[13px] leading-snug">
                              On your phone: “$840 change for the Riveras: 4 outlets and a ceiling fan. Send it to them?”
                            </p>
                            {passed ? (
                              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em]">You tapped Send it</p>
                            ) : (
                              <button
                                type="button"
                                onClick={sendIt}
                                className="mt-2 rounded-full bg-accent px-4 py-1.5 text-[13px] text-white transition hover:opacity-90"
                              >
                                Send it
                              </button>
                            )}
                          </div>
                        ) : (
                          <>
                            <p className="mt-0.5 text-[15px] leading-snug text-foreground">
                              <Typed text={s.text} run={!reduce && i === cur && !done} />
                            </p>
                            {s.reads && s.reads.length > 0 && (
                              <p className="mt-1 font-mono text-[10.5px] tracking-[0.04em] text-muted">
                                Checked: {s.reads.map((r) => SRC[r]).join(" · ")}
                              </p>
                            )}
                            {s.why && (
                              <WhyPanel
                                why={s.why}
                                open={pinned[`${ev}-${limit}-${i}`] ?? (!reduce && i === cur && !done)}
                                auto={pinned[`${ev}-${limit}-${i}`] === undefined}
                                onToggle={(o) => setPinned((p) => ({ ...p, [`${ev}-${limit}-${i}`]: !o }))}
                              />
                            )}
                          </>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>

              <div
                className={`mt-auto pt-5 transition-all duration-500 ${
                  done ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0 max-sm:hidden"
                }`}
              >
                <div className="rounded-xl border border-[color:var(--line)] bg-white/70 p-4">
                  <div className="grid grid-cols-3 gap-3">
                    {e.stats.map((st) => (
                      <div key={st.label}>
                        <div className="text-2xl font-light text-foreground">
                          {done ? (
                            <Count
                              key={`${ev}-${limit}-${st.label}`}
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
                    <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">Needs you:</span>
                    <span
                      className={run.needsYou ? "" : "text-foreground"}
                      style={run.needsYou ? { color: "#7A5A1E" } : undefined}
                    >
                      {run.needs}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">This week so far</span>
              <span className="font-mono text-[11px] text-muted">
                {Object.keys(completed).length} of {EVENTS.length} events · sample data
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
      </div>
    </section>
  );
}
