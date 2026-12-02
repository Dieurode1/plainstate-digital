"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Seg = "regular" | "seasonal" | "onetime" | "slipping";
type Story = { kind: "fading"; from: number; start: number } | { kind: "new"; start: number } | { kind: "maria" };
type Cust = {
  id: number;
  name: string;
  seg: Seg;
  visits: number;
  avg: number;
  months: number[];
  jx: number;
  jy: number;
  story?: Story;
};
type AskKey = "risk" | "valuable" | "convert" | "spring";

const SEGS: Record<Seg, { name: string; color: string; label: string; about: string; advice: string }> = {
  regular: {
    name: "Weekly regulars",
    color: "#0b7a76",
    label: "#0b7a76",
    about: "Small jobs, all year long.",
    advice: "Your backbone. A yearly rate lock before renewal season keeps most of them from shopping around.",
  },
  seasonal: {
    name: "Seasonal projects",
    color: "#19c2b5",
    label: "#0e9c93",
    about: "A few big jobs a year, at the same times every year.",
    advice: "Predictable if you plan for it. Reach out a month before their usual season and hold crew slots.",
  },
  onetime: {
    name: "One-time jobs",
    color: "#9aa6a4",
    label: "#6f7c7a",
    about: "One job so far, no repeat yet.",
    advice: "A follow-up offer a few weeks after each job could turn some of these into regulars.",
  },
  slipping: {
    name: "Slipping away",
    color: "#c9a46a",
    label: "#a98545",
    about: "Used to come weekly. Visits are dropping.",
    advice: "A personal call this week saves more of these than a discount next month.",
  },
};

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PLAN = [
  { label: "Jan", note: "A quiet month for projects. A good time to call the customers who are slipping away." },
  { label: "Feb", note: "Spring requests start coming in. Reach out to seasonal customers now to fill March." },
  { label: "Mar", note: "Your busiest month. Seasonal projects pile up, so plan an extra crew for the first three weeks." },
];
const YEAR_NOTES: Record<number, string> = {
  0: "January. Weekly regulars hold steady.",
  2: "March. Seasonal projects light up, right on schedule.",
  4: "May. New customers from the spring start booking regular visits.",
  6: "July. A handful of weekly customers start skipping visits. Easy to miss in a busy month.",
  9: "October. The AI flags Maria: 3 skipped visits in 5 weeks.",
  11: "December. Her yearly total still says regular. Her recent pace says she's slipping, along with 14 others. Caught early, a phone call keeps most of them.",
};
const ASKS: { key: AskKey; q: string }[] = [
  { key: "risk", q: "Who's at risk this month?" },
  { key: "valuable", q: "Who are my most valuable customers?" },
  { key: "convert", q: "Who could become a regular?" },
  { key: "spring", q: "Who books in the spring?" },
];

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function build(): Cust[] {
  const r = seeded(7);
  const between = (a: number, b: number) => a + r() * (b - a);
  const all12 = Array.from({ length: 12 }, (_, i) => i);
  const out: Cust[] = [
    { id: 0, name: "Maria", seg: "regular", visits: 52, avg: 65, months: all12, jx: 0, jy: 0, story: { kind: "maria" } },
    { id: 1, name: "James", seg: "seasonal", visits: 3, avg: 1200, months: [2, 6, 10], jx: 0, jy: 0 },
  ];
  let id = 2;
  const push = (seg: Seg, n: number, make: () => Omit<Cust, "id" | "name" | "seg" | "jx" | "jy">) => {
    for (let i = 0; i < n; i++) {
      out.push({ id, name: `Customer #${1000 + id}`, seg, ...make(), jx: (r() - 0.5) * (seg === "regular" ? 28 : 16), jy: (r() - 0.5) * 16 });
      id++;
    }
  };
  let newbies = 0;
  push("regular", 40, () => {
    const visits = r() < 0.62 ? 52 : 26;
    const story: Story | undefined = visits === 26 && newbies < 6 ? { kind: "new", start: 3 + (newbies++ % 5) } : undefined;
    return { visits, avg: Math.round(between(45, 115)), months: all12, story };
  });
  push("seasonal", 14, () => {
    const first = r() < 0.12 ? 0 : r() < 0.2 ? 1 : 2;
    const extra = r() < 0.5 ? [6] : [10];
    const months = Array.from(new Set([first, ...extra, ...(r() < 0.4 ? [8] : [])])).sort((a, b) => a - b);
    return { visits: months.length, avg: Math.round(between(600, 1800)), months };
  });
  push("onetime", 30, () => ({ visits: 1, avg: Math.round(between(80, 480)), months: [Math.floor(r() * 12)] }));
  push("slipping", 14, () => ({
    visits: Math.round(between(8, 18)),
    avg: Math.round(between(50, 105)),
    months: all12,
    story: { kind: "fading", from: r() < 0.6 ? 52 : 26, start: 5 + Math.floor(r() * 4) },
  }));
  return out;
}

const W = 640;
const H = 400;
const L = 70;
const R = 20;
const T = 20;
const B = 50;
const rd = (n: number) => Math.round(n * 100) / 100;
const xs = (v: number) => rd(L + (Math.log10(Math.max(1, v)) / Math.log10(64)) * (W - L - R));
const ys = (a: number) => rd(H - B - ((Math.log10(a) - Math.log10(40)) / (Math.log10(2600) - Math.log10(40))) * (H - T - B));
const radius = (c: Cust) => rd(2 + Math.sqrt(c.visits * c.avg) / 15);
const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const value = (c: Cust) => c.visits * c.avg;
const posOf = (c: Cust) => ({ x: xs(c.visits) + c.jx, y: ys(c.avg) + c.jy });
const GRAY = "#c3cccb";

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

function pace(c: Cust, t: number | null) {
  if (t === null || !c.story) return c.visits;
  const s = c.story;
  if (s.kind === "maria") return [52, 52, 52, 52, 52, 52, 52, 52, 52, 44, 32, 21][t];
  if (s.kind === "fading") {
    if (t < s.start) return s.from;
    return s.from + (c.visits - s.from) * ((t - s.start) / (11 - s.start));
  }
  if (t <= s.start) return 1;
  if (t === s.start + 1) return 8;
  return c.visits;
}
const visibleAt = (c: Cust, t: number | null) => t === null || c.story?.kind !== "new" || t >= c.story.start;

function expectedIn(c: Cust, m: number) {
  if (c.seg === "regular") return true;
  if (c.seg === "slipping") return false;
  return c.months.includes(m);
}

function nextJob(c: Cust) {
  if (c.name === "Maria") return "Thursday";
  if (c.seg === "regular") return "This week";
  if (c.seg === "slipping") return "Uncertain";
  if (c.seg === "onetime") return "No repeat yet";
  return MONTH_NAMES[c.months[0]];
}

function adviceFor(c: Cust) {
  if (c.name === "Maria")
    return "She's skipped 3 of her last 5 visits. That's how cancellations usually start. Call her this week and offer to lock in her rate for next year.";
  if (c.name === "James")
    return "He's booked a spring refresh three Marches in a row. Reach out mid-February and hold a crew slot before your calendar fills.";
  if (c.seg === "seasonal") return `Usually books in ${MONTH_NAMES[c.months[0]]}. Reach out a month before and hold a crew slot.`;
  if (c.seg === "slipping") return `Down to about ${c.visits} visits a year from weekly. A personal call this week is the best shot at keeping them.`;
  return SEGS[c.seg].advice;
}

function freqLabel(v: number) {
  if (v >= 52) return "Weekly";
  if (v >= 26) return "Every 2 wks";
  if (v === 1) return "Once";
  return `${v}× a year`;
}

function useCountUp(target: number) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      from.current = target;
      const t = setTimeout(() => setShown(target), 0);
      return () => clearTimeout(t);
    }
    const start = performance.now();
    const begin = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 700);
      const v = begin + (target - begin) * (1 - Math.pow(1 - k, 3));
      from.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

function Strip({ c }: { c: Cust }) {
  const SW = 360;
  const SH = 62;
  const x = (m: number) => 8 + (m / 12) * (SW - 16);
  const weekly = c.seg === "regular" || c.seg === "slipping";
  return (
    <svg viewBox={`0 0 ${SW} ${SH}`} className="h-auto w-full" aria-hidden="true">
      <line x1={8} x2={SW - 8} y1={24} y2={24} stroke="var(--line)" />
      {weekly
        ? Array.from({ length: 52 }, (_, w) => {
            if (c.visits === 26 && w % 2) return null;
            if (c.story?.kind === "new" && w < c.story.start * 4.33) return null;
            let filled = true;
            if (c.name === "Maria") filled = ![47, 49, 50].includes(w);
            else if (c.seg === "slipping") filled = w < 30 || w % 5 === 0;
            return (
              <circle
                key={w}
                cx={x(((w + 0.5) * 12) / 52)}
                cy={24}
                r={2.6}
                fill={filled ? "var(--accent)" : "white"}
                stroke={filled ? "none" : "#c9a46a"}
                strokeWidth={1.3}
              />
            );
          })
        : c.months.map((m) => (
            <circle key={m} cx={x(m + 0.5)} cy={24} r={Math.min(18, 5 + c.avg / 110)} fill="var(--live)" fillOpacity={0.25} stroke="var(--accent)" strokeWidth={1.5} />
          ))}
      {"JFMAMJJASOND".split("").map((m, i) => (
        <text key={i} x={x(i + 0.5)} y={SH - 4} textAnchor="middle" fontSize="10" className="font-mono" fill="var(--muted)">
          {m}
        </text>
      ))}
    </svg>
  );
}

function AiBox({ tone, label, children }: { tone: "warn" | "good"; label: string; children: React.ReactNode }) {
  return (
    <div className={`mt-5 rounded-lg border p-3.5 ${tone === "warn" ? "border-[#e8d6b4] bg-sand/60" : "border-accent-tint bg-accent-tint/40"}`}>
      <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
        <span className="live-dot h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
        <span className={tone === "warn" ? "text-[#7a5a1e]" : "text-accent"}>{label}</span>
      </p>
      <div className="mt-1.5 text-[14px] leading-snug text-foreground">{children}</div>
    </div>
  );
}

export function CustomerMap() {
  const customers = useMemo(build, []);
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [sorted, setSorted] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [selected, setSelected] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [focus, setFocus] = useState<Seg | null>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [ask, setAsk] = useState<AskKey | null>(null);
  const [tool, setTool] = useState<"plan" | "watch">("plan");
  const [watch, setWatch] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  // First view: dots appear gray, then the AI scan sorts them by color, once
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        setSeen(true);
        if (reduce) {
          setSorted(true);
          setIntroDone(true);
          return;
        }
        timers.push(setTimeout(() => setSorted(true), 500));
        timers.push(setTimeout(() => setIntroDone(true), 2600));
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  // Watch the year: advance one month per second while playing
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setWatch((w) => Math.min(11, (w ?? -1) + 1));
    }, 1000);
    return () => clearInterval(id);
  }, [playing]);
  useEffect(() => {
    if (playing && watch === 11) {
      const t = setTimeout(() => setPlaying(false), 0);
      return () => clearTimeout(t);
    }
  }, [playing, watch]);

  function clearModes() {
    setFocus(null);
    setMonth(null);
    setAsk(null);
    setWatch(null);
    setPlaying(false);
  }

  function startWatch() {
    setFocus(null);
    setMonth(null);
    setAsk(null);
    setSelected(0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setWatch(11);
      return;
    }
    setWatch(0);
    setPlaying(true);
  }

  const zones = useMemo(() => {
    return (Object.keys(SEGS) as Seg[]).map((s) => {
      const pts = customers.filter((c) => c.seg === s).map(posOf);
      const cx = pts.reduce((n, p) => n + p.x, 0) / pts.length;
      const cy = pts.reduce((n, p) => n + p.y, 0) / pts.length;
      const rx = Math.max(...pts.map((p) => Math.abs(p.x - cx))) + 18;
      const ry = Math.max(...pts.map((p) => Math.abs(p.y - cy))) + 18;
      return { s, cx, cy, rx, ry };
    });
  }, [customers]);

  const totals = useMemo(() => {
    const all = customers.reduce((n, c) => n + value(c), 0);
    const by = (s: Seg) => {
      const list = customers.filter((c) => c.seg === s);
      return {
        count: list.length,
        custShare: Math.round((list.length / customers.length) * 100),
        revShare: Math.round((list.reduce((n, c) => n + value(c), 0) / all) * 100),
      };
    };
    return { all, regular: by("regular"), seasonal: by("seasonal"), onetime: by("onetime"), slipping: by("slipping") };
  }, [customers]);

  const answers = useMemo(() => {
    const sum = (list: Cust[]) => list.reduce((n, c) => n + value(c), 0);
    const slip = customers.filter((c) => c.seg === "slipping");
    const riskSet = [customers[0], ...slip];
    const top = [...customers].sort((a, b) => value(b) - value(a)).slice(0, 20);
    const convert = customers.filter((c) => c.seg === "onetime" && c.avg <= 220);
    const spring = customers.filter((c) => c.seg === "seasonal" && (c.months.includes(1) || c.months.includes(2)));
    const springValue = spring.reduce((n, c) => n + c.avg, 0);
    return {
      risk: {
        ids: new Set(riskSet.map((c) => c.id)),
        count: riskSet.length,
        dollars: sum(riskSet),
        dollarsLabel: "Yearly value today",
        tone: "warn" as const,
        text: `${slip.length} customers are slipping, and Maria has started skipping visits too. Together they bring in about ${money(sum(riskSet))} a year today. Start with the ones who were weekly until this fall.`,
      },
      valuable: {
        ids: new Set(top.map((c) => c.id)),
        count: top.length,
        dollars: sum(top),
        dollarsLabel: "Yearly value",
        tone: "good" as const,
        text: `Your top 20 customers bring in ${Math.round((sum(top) / totals.all) * 100)}% of your revenue: ${top.filter((c) => c.seg === "regular").length} weekly regulars and ${top.filter((c) => c.seg === "seasonal").length} seasonal projects. Worth a thank-you before renewal season.`,
      },
      convert: {
        ids: new Set(convert.map((c) => c.id)),
        count: convert.length,
        dollars: convert.reduce((n, c) => n + c.avg * 26, 0) / 4,
        dollarsLabel: "If a quarter converted",
        tone: "good" as const,
        text: `${convert.length} one-time customers had lawn-sized jobs. If even a quarter of them came every other week, that's about ${money(convert.reduce((n, c) => n + c.avg * 26, 0) / 4)} a year.`,
      },
      spring: {
        ids: new Set(spring.map((c) => c.id)),
        count: spring.length,
        dollars: springValue,
        dollarsLabel: "Spring work",
        tone: "good" as const,
        text: `${spring.length} customers usually book in February or March, worth about ${money(springValue)} in spring work. Reach out in early February to lock in crew time.`,
      },
    };
  }, [customers, totals.all]);

  const expectedTarget = useMemo(() => {
    if (month === null) return 0;
    return customers.reduce((n, c) => {
      if (!expectedIn(c, month)) return n;
      return n + (c.seg === "regular" ? (c.visits / 12) * c.avg : c.avg);
    }, 0);
  }, [customers, month]);
  const expected = useCountUp(expectedTarget);

  const sel = customers[selected];
  const maria = customers[0];
  const james = customers[1];
  const mp = posOf(maria);
  const jp = posOf(james);
  const arc = `M ${jp.x + 12} ${jp.y + 4} Q ${(jp.x + mp.x) / 2 + 70} ${(jp.y + mp.y) / 2 - 70} ${mp.x - 10} ${mp.y - 10}`;
  const sp = posOf(sel);
  const hv = hover !== null ? customers[hover] : null;
  const settled = introDone ? 1 : 0;
  const watching = watch !== null;
  const ts = usePhoneScale(1.7);
  const phone = ts > 1;
  const f = (n: number) => rd(n * ts);
  const calm = !focus && month === null && !ask && !watching;
  const yearNote = watching
    ? YEAR_NOTES[Object.keys(YEAR_NOTES).map(Number).filter((k) => k <= (watch as number)).pop() ?? 0]
    : "";

  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <p className="eyebrow">One business. 100 customers.</p>
      <h2 className="mt-4 max-w-3xl text-[32px] font-light leading-[1.1] tracking-tight text-foreground sm:text-[40px]">
        Same value. <span className="text-accent">Completely different customers.</span>
      </h2>
      <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted">
        Each dot is a customer of a sample landscaping company. Maria and James are worth about the same each year, for
        opposite reasons. Ask the map a question, or watch how the year played out.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">Ask the map</span>
        {ASKS.map((a) => (
          <button
            key={a.key}
            type="button"
            aria-pressed={ask === a.key}
            onClick={() => {
              const next = ask === a.key ? null : a.key;
              clearModes();
              setAsk(next);
            }}
            className={`rounded-full border px-3.5 py-2 text-[13px] transition ${
              ask === a.key ? "border-accent bg-accent text-white" : "border-line bg-white text-foreground hover:border-accent"
            }`}
          >
            {a.q}
          </button>
        ))}
      </div>

      <div ref={ref} className="mt-5 grid gap-5 lg:grid-cols-[7fr_5fr]">
        <div className="glass-card p-4 sm:p-5">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(SEGS) as Seg[]).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={focus === s}
                onClick={() => {
                  const next = focus === s ? null : s;
                  clearModes();
                  setFocus(next);
                }}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] transition ${
                  focus === s ? "border-accent bg-accent-tint/50 text-foreground" : "border-line bg-white text-muted hover:text-foreground"
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: SEGS[s].color }} />
                {SEGS[s].name}
              </button>
            ))}
          </div>

          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="mt-3 h-auto w-full"
            role="img"
            aria-label="Sample chart of 100 customers by how often they buy and how big their jobs are"
            onMouseLeave={() => setHover(null)}
          >
            <defs>
              <linearGradient id="map-scan-glow" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#19c2b5" stopOpacity="0" />
                <stop offset="0.5" stopColor="#19c2b5" stopOpacity="0.35" />
                <stop offset="1" stopColor="#19c2b5" stopOpacity="0" />
              </linearGradient>
            </defs>

            {[1, 4, 12, 26, 52].map((v, i) => (
              <g key={v}>
                <line x1={xs(v)} x2={xs(v)} y1={T} y2={H - B} stroke="var(--line)" strokeDasharray="2 4" />
                <text x={xs(v)} y={H - B + (phone ? 22 : 18)} textAnchor="middle" fontSize={f(10)} className="font-mono" fill="var(--muted)">
                  {(phone ? ["Yearly", "Quarterly", "Monthly", "2 wks", "Weekly"] : ["Once a year", "Quarterly", "Monthly", "Every 2 wks", "Weekly"])[i]}
                </text>
              </g>
            ))}
            {[50, 100, 250, 500, 1000, 2000].map((a) => (
              <g key={a}>
                <line x1={L} x2={W - R} y1={ys(a)} y2={ys(a)} stroke="var(--line)" strokeDasharray="2 4" />
                <text x={L - 8} y={ys(a) + 3} textAnchor="end" fontSize={f(10)} className="font-mono" fill="var(--muted)">
                  {a >= 1000 ? `$${a / 1000}k` : `$${a}`}
                </text>
              </g>
            ))}
            <text x={L} y={H - 6} fontSize={f(10)} className="font-mono" fill={watching ? "var(--accent)" : "var(--muted)"}>
              {watching ? "HOW OFTEN THEY'VE BOUGHT LATELY →" : "HOW OFTEN THEY BUY →"}
            </text>
            <text x={14} y={T + 4} fontSize={f(10)} className="font-mono" fill="var(--muted)" transform={`rotate(-90 14 ${T + 4})`} textAnchor="end">
              JOB SIZE →
            </text>

            <g style={{ opacity: settled, transition: "opacity .8s ease" }}>
              {zones.map((z) => {
                const dim = (focus && focus !== z.s) || month !== null || ask !== null;
                return (
                  <g key={z.s} style={{ opacity: watching ? 0.35 : dim ? 0.25 : 1, transition: "opacity .4s ease" }}>
                    <ellipse cx={z.cx} cy={z.cy} rx={z.rx} ry={z.ry} fill={SEGS[z.s].color} fillOpacity={0.07} stroke={SEGS[z.s].color} strokeOpacity={0.35} strokeDasharray="3 5" />
                    <text
                      x={Math.min(W - R - 6, Math.max(L + 6, z.cx))}
                      y={Math.max(T + 12, z.cy - z.ry - 6)}
                      textAnchor="middle"
                      fontSize={f(11)}
                      className="font-mono"
                      fill={SEGS[z.s].label}
                      display={phone ? "none" : undefined}
                    >
                      {SEGS[z.s].name.toUpperCase()}
                    </text>
                  </g>
                );
              })}
            </g>

            <g style={{ opacity: calm ? settled : 0, transition: "opacity .6s ease" }} pointerEvents="none">
              <path id="same-value-arc" d={arc} fill="none" stroke="var(--accent)" strokeOpacity={0.45} strokeWidth={1.2} strokeDasharray="4 5" />
              <text fontSize={f(11)} fill="var(--accent)" dy={-6}>
                <textPath href="#same-value-arc" startOffset="50%" textAnchor="middle">
                  Same value · opposite habits
                </textPath>
              </text>
            </g>

            {calm && settled === 1 && (
              <g pointerEvents="none">
                <line x1={sp.x} x2={sp.x} y1={sp.y} y2={H - B} stroke="var(--foreground)" strokeOpacity={0.3} strokeDasharray="3 3" />
                <line x1={L} x2={sp.x} y1={sp.y} y2={sp.y} stroke="var(--foreground)" strokeOpacity={0.3} strokeDasharray="3 3" />
                <text x={sp.x} y={H - B - 6} textAnchor="middle" display="none" fontSize={f(10)} className="font-mono" fill="var(--foreground)">
                  {freqLabel(sel.visits)}
                </text>
                <text x={L + 6} y={sp.y - 5} fontSize={f(10)} className="font-mono" fill="var(--foreground)" stroke="#ffffff" strokeWidth={4} strokeLinejoin="round" paintOrder="stroke">
                  {money(sel.avg)} a job
                </text>
              </g>
            )}

            {customers.map((c) => {
              const { x: cx, y: cy } = posOf(c);
              const dx = watching ? xs(pace(c, watch)) - xs(c.visits) : 0;
              const shown = visibleAt(c, watch);
              const planGlow = month !== null && expectedIn(c, month);
              const yearGlow = watching && (c.seg === "seasonal" || c.seg === "onetime") && c.months.includes(watch as number);
              const glow = planGlow || yearGlow;
              let op = 0.82;
              if (focus && c.seg !== focus) op = 0.1;
              if (month !== null && !planGlow) op = Math.min(op, 0.12);
              if (ask && !answers[ask].ids.has(c.id)) op = 0.08;
              if (ask && answers[ask].ids.has(c.id)) op = 1;
              const named = c.id < 2;
              const delay = introDone ? 0 : 0.05 + ((cx - L) / (W - L - R)) * 1.75;
              const color = !sorted ? GRAY : glow ? "var(--live)" : SEGS[c.seg].color;
              const r = radius(c) * (phone ? 1.2 : 1) + (glow ? 1 : 0) + (hover === c.id ? 1.5 : 0);
              return (
                <g
                  key={c.id}
                  style={{
                    opacity: seen && shown ? 1 : 0,
                    transform: `translate(${dx.toFixed(1)}px, 0px)`,
                    transition: "opacity .4s ease, transform .8s cubic-bezier(.3,.7,.3,1)",
                  }}
                >
                  {c.seg === "slipping" && introDone && calm && (
                    <circle className="map-pulse" cx={cx} cy={cy} r={radius(c) + 3.5} fill="none" stroke="#c9a46a" strokeWidth={1.2} pointerEvents="none" />
                  )}
                  {glow && (
                    <circle key={`ring-${month}-${watch}`} className="map-ring" cx={cx} cy={cy} r={radius(c) + 1} fill="none" stroke="#19c2b5" strokeWidth={1.5} pointerEvents="none" />
                  )}
                  {ask && answers[ask].ids.has(c.id) && (
                    <circle cx={cx} cy={cy} r={radius(c) + 3} fill="none" stroke={answers[ask].tone === "warn" ? "#c9a46a" : "#0b7a76"} strokeWidth={1.3} pointerEvents="none" />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill={color}
                    stroke={named ? "white" : "none"}
                    strokeWidth={named ? 2 : 0}
                    style={{
                      opacity: named ? 1 : op,
                      transition: `opacity .4s ease, r .2s ease, fill .35s ease ${rd(delay)}s`,
                      cursor: "pointer",
                    }}
                    onMouseEnter={() => setHover(c.id)}
                    onMouseLeave={() => setHover((h) => (h === c.id ? null : h))}
                    onClick={() => {
                      clearModes();
                      setSelected(c.id);
                    }}
                  />
                  {selected === c.id && (calm || watching) && (
                    <circle cx={cx} cy={cy} r={radius(c) + 5} fill="none" stroke="var(--foreground)" strokeWidth={1.5} pointerEvents="none" />
                  )}
                  {named && (
                    <text
                      x={cx + (c.name === "Maria" ? -radius(c) - 8 : radius(c) + 8)}
                      y={cy + 4}
                      textAnchor={c.name === "Maria" ? "end" : "start"}
                      fontSize={f(12)}
                      fill="var(--foreground)"
                      stroke="#ffffff" strokeWidth={4} strokeLinejoin="round" paintOrder="stroke"
                      pointerEvents="none"
                      style={{ opacity: settled, transition: "opacity .6s ease" }}
                    >
                      {c.name}
                      {watching || phone ? "" : ` · ${money(value(c))}/yr`}
                    </text>
                  )}
                </g>
              );
            })}

            {sorted && !introDone && (
              <g className="map-scan" pointerEvents="none">
                <rect x={L - 14} y={T} width={28} height={H - T - B} fill="url(#map-scan-glow)" />
                <line x1={L} x2={L} y1={T} y2={H - B} stroke="#19c2b5" strokeWidth={1.5} />
                <text x={L + 6} y={T + 10} fontSize={f(10)} className="font-mono" fill="#0e9c93">AI SORTING</text>
              </g>
            )}

            {hv && hv.id !== selected && !watching && !phone && (() => {
              const { x, y } = posOf(hv);
              const label = `${hv.name} · ${money(value(hv))}/yr`;
              const w = label.length * 6.3 + 16;
              const left = x + w + 16 > W - R;
              const bx = left ? x - radius(hv) - 8 - w : x + radius(hv) + 8;
              return (
                <g pointerEvents="none">
                  <rect x={bx} y={y - 12} width={w} height={22} rx={5} fill="white" stroke="var(--line)" />
                  <text x={bx + 8} y={y + 3} fontSize={f(11)} fill="var(--foreground)">{label}</text>
                </g>
              );
            })()}
          </svg>

          <div className="mt-2 border-t border-line pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex rounded-full border border-line p-0.5" role="tablist" aria-label="Map tools">
                {(["plan", "watch"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={tool === k}
                    onClick={() => {
                      clearModes();
                      setTool(k);
                    }}
                    className={`rounded-full px-3.5 py-1 text-[12px] transition ${tool === k ? "bg-foreground text-white" : "text-muted hover:text-foreground"}`}
                  >
                    {k === "plan" ? "Plan ahead" : "Watch the year"}
                  </button>
                ))}
              </div>

              {tool === "plan" ? (
                <div className="flex rounded-full border border-line p-0.5" role="group" aria-label="Plan ahead by month">
                  <button
                    type="button"
                    aria-pressed={month === null}
                    onClick={() => setMonth(null)}
                    className={`rounded-full px-3 py-1 text-[12px] transition ${month === null ? "bg-accent text-white" : "text-muted hover:text-foreground"}`}
                  >
                    Off
                  </button>
                  {PLAN.map((p, i) => (
                    <button
                      key={p.label}
                      type="button"
                      aria-pressed={month === i}
                      onClick={() => {
                        clearModes();
                        setMonth(i);
                      }}
                      className={`rounded-full px-3 py-1 text-[12px] transition ${month === i ? "bg-accent text-white" : "text-muted hover:text-foreground"}`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex flex-1 items-center gap-3 sm:max-w-[320px]">
                  <button
                    type="button"
                    onClick={() => (playing ? setPlaying(false) : watch === null || watch === 11 ? startWatch() : setPlaying(true))}
                    aria-label={playing ? "Pause" : "Play the year"}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-[12px] text-white transition hover:opacity-90"
                  >
                    {playing ? "❚❚" : "▶"}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={11}
                    step={1}
                    value={watch ?? 0}
                    aria-label="Month"
                    onChange={(e) => {
                      setFocus(null);
                      setMonth(null);
                      setAsk(null);
                      setPlaying(false);
                      setWatch(Number(e.target.value));
                    }}
                    className="w-full accent-[#0b7a76]"
                  />
                  <span className="w-[52px] shrink-0 text-right font-mono text-[11px] text-foreground">
                    {watch === null ? "—" : watch === 11 ? "Dec · now" : SHORT[watch]}
                  </span>
                </div>
              )}
            </div>

            <p className="mt-3 flex gap-2 text-[14px] leading-snug text-foreground" aria-live="polite">
              <span className="live-dot mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-live" aria-hidden="true" />
              {tool === "plan" ? (
                month === null ? (
                  "Pick a month to see who's likely to book, and what it adds up to."
                ) : (
                  <span>
                    {PLAN[month].note} Expected revenue: about <span className="font-medium">{money(expected)}</span>.
                  </span>
                )
              ) : watching ? (
                yearNote
              ) : (
                "Press play to watch the last 12 months unfold, and see what the AI caught along the way."
              )}
            </p>
          </div>
        </div>

        <div className="glass-card flex flex-col p-5 sm:p-6" aria-live="polite">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Sample · click any dot</p>
            <div className="flex gap-1.5">
              {[maria, james].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    clearModes();
                    setSelected(p.id);
                  }}
                  className={`rounded-full border px-3 py-1 text-[12px] transition ${
                    selected === p.id && calm ? "border-accent bg-accent text-white" : "border-line text-muted hover:text-foreground"
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {ask ? (
            <div className="mt-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">You asked</p>
              <p className="mt-1 text-[20px] font-light leading-snug tracking-tight text-foreground">
                {ASKS.find((a) => a.key === ask)?.q}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">Customers</p>
                  <p className="mt-0.5 text-[22px] font-light tracking-tight text-foreground">{answers[ask].count}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{answers[ask].dollarsLabel}</p>
                  <p className="mt-0.5 text-[22px] font-light tracking-tight text-foreground">{money(answers[ask].dollars)}</p>
                </div>
              </div>
              <AiBox tone={answers[ask].tone} label="AI answer">
                {answers[ask].text}
              </AiBox>
            </div>
          ) : focus ? (
            <div className="mt-5">
              <p className="flex items-center gap-2 text-[22px] font-light tracking-tight text-foreground">
                <span className="h-3 w-3 rounded-full" style={{ background: SEGS[focus].color }} />
                {SEGS[focus].name}
              </p>
              <p className="mt-1 text-[14px] text-muted">
                {totals[focus].count} customers · {SEGS[focus].about}
              </p>
              <div className="mt-5 space-y-3">
                {[
                  { label: "Share of customers", v: totals[focus].custShare, color: "#cfd8d6" },
                  { label: "Share of revenue", v: totals[focus].revShare, color: SEGS[focus].color },
                ].map((b) => (
                  <div key={b.label}>
                    <div className="flex justify-between text-[13px]">
                      <span className="text-muted">{b.label}</span>
                      <span className="font-mono text-foreground">{b.v}%</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-line">
                      <div className="h-2 rounded-full transition-all duration-500" style={{ width: `${b.v}%`, background: b.color }} />
                    </div>
                  </div>
                ))}
              </div>
              <AiBox tone={focus === "slipping" ? "warn" : "good"} label="AI suggestion">
                {SEGS[focus].advice}
              </AiBox>
            </div>
          ) : (
            <div className="mt-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[22px] font-light tracking-tight text-foreground">{sel.name}</p>
                  <p className="mt-0.5 text-[13px] text-muted">
                    {sel.name === "Maria" ? "Weekly lawn care" : sel.name === "James" ? "Spring, summer and holiday projects" : SEGS[sel.seg].about}
                  </p>
                </div>
                <span
                  className="shrink-0 rounded px-2 py-1 font-mono text-[10px] uppercase tracking-wider"
                  style={{ background: `${SEGS[sel.seg].color}22`, color: sel.seg === "slipping" ? "#7a5a1e" : "#0b5e5a" }}
                >
                  {SEGS[sel.seg].name}
                </span>
              </div>

              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Last 12 months</p>
              <Strip c={sel} />

              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4">
                {[
                  { label: sel.seg === "regular" || sel.seg === "slipping" ? "Visits a year" : "Jobs a year", value: String(sel.visits) },
                  watching
                    ? { label: "Recent pace", value: `${Math.round(pace(sel, watch))}× a year` }
                    : { label: "Average job", value: money(sel.avg) },
                  { label: "Yearly value", value: money(value(sel)) },
                  { label: "Next job", value: nextJob(sel) },
                ].map((s) => (
                  <div key={s.label}>
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{s.label}</p>
                    <p className="mt-0.5 text-[18px] font-medium tracking-tight text-foreground">{s.value}</p>
                  </div>
                ))}
              </div>

              <AiBox tone={sel.name === "Maria" || sel.seg === "slipping" ? "warn" : "good"} label="AI suggestion">
                {adviceFor(sel)}
              </AiBox>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default CustomerMap;
