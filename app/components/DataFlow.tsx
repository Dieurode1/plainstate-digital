"use client";

import { useEffect, useId, useRef, useState } from "react";

type Tone = "fix" | "warn" | "issue";
type Cell = { src: number[]; record: string; value: string; tag: string; tone: Tone };
type Group = { at: number; messy: Cell[]; clean: Cell };

const W = 760;
const H = 380;
const MW = 360;
const MH = 580;
const INK = "rgba(15,19,22,0.28)";
const ACCENT = "#0B7A76";
const LIVE = "#19C2B5";
const SAND = "#C9A46A";
const SAND_TEXT = "#7A5A1E";

const SOURCES = [
  { name: "CRM", short: "CRM", dept: "Sales" },
  { name: "ERP & accounting", short: "ERP", dept: "Finance" },
  { name: "HR & payroll", short: "HR & payroll", dept: "People" },
  { name: "Orders & inventory", short: "Orders", dept: "Operations" },
  { name: "Help desk", short: "Help desk", dept: "Support" },
  { name: "Spreadsheets, PDFs", short: "Files, PDFs", dept: "Everyone" },
];
const STEPS = ["Reads files", "Matches records", "Sets one meaning", "Checks quality", "Watches changes"];
const OUTS = [
  { name: "Reports", clean: "$412,300", messy: "$418,500?" },
  { name: "Briefings", clean: "Trusted", messy: "Unsure" },
  { name: "Your apps", clean: "In sync", messy: "Out of sync" },
];

const GROUPS: Group[] = [
  {
    at: 0.15,
    messy: [
      { src: [0], record: "Customer", value: "Acme Inc", tag: "Copy 1 of 3", tone: "issue" },
      { src: [1], record: "Customer", value: "ACME Corp.", tag: "Copy 2 of 3", tone: "issue" },
      { src: [4], record: "Customer", value: "acme@…", tag: "Copy 3 of 3", tone: "issue" },
    ],
    clean: { src: [0, 1, 4], record: "Customer", value: "Acme Inc", tag: "Merged 3 into 1", tone: "fix" },
  },
  {
    at: 0.32,
    messy: [{ src: [5], record: "Contract prices", value: "Never imported", tag: "Can't read PDF", tone: "issue" }],
    clean: { src: [5], record: "Contract prices", value: "12 prices filed", tag: "Read from PDF", tone: "fix" },
  },
  {
    at: 0.5,
    messy: [{ src: [3], record: "Order #4471", value: "1,000 units, booked", tag: "Typo passed on", tone: "issue" }],
    clean: { src: [3], record: "Order #4471", value: "Held for review", tag: "Out of range", tone: "warn" },
  },
  {
    at: 0.67,
    messy: [
      { src: [0], record: "Revenue, Q3", value: "$409,100 (signed)", tag: "Total 1 of 2", tone: "issue" },
      { src: [1], record: "Revenue, Q3", value: "$418,500 (paid + duplicate)", tag: "Total 2 of 2", tone: "issue" },
    ],
    clean: { src: [0, 1], record: "Revenue, Q3", value: "$412,300", tag: "One definition", tone: "fix" },
  },
  {
    at: 0.84,
    messy: [{ src: [2], record: "Payroll hours", value: "Last synced 19 days ago", tag: "Sync broken", tone: "issue" }],
    clean: { src: [2], record: "Payroll hours", value: "Synced this morning", tag: "Remapped", tone: "fix" },
  },
];

const PAIRS: [number, string][] = [
  [0, "o2"], [0, "o0"], [1, "o1"], [1, "s3"], [2, "o0"], [2, "o2"], [3, "o1"],
  [3, "s0"], [4, "o0"], [4, "o1"], [5, "o2"], [5, "s1"], [1, "o2"], [4, "s2"],
];
const isBroken = (k: number) => k === 3 || k === 8 || k === 12;

/* desktop geometry */
const SX = 20;
const SW = 150;
const SH = 44;
const srcTop = (i: number) => 22 + i * 58;
const srcMid = (i: number) => srcTop(i) + SH / 2;
const CX = 232;
const CW = 150;
const CY = 96;
const CH = 188;
const MID = 190;
const portY = (i: number) => CY + 30 + i * 26;
const DX = 440;
const DW = 150;
const DY = 140;
const DH = 100;
const OX = 636;
const OW = 108;
const OH = 48;
const outTop = (i: number) => 94 + i * 72;
const outMid = (i: number) => outTop(i) + OH / 2;

const CLEAN = [
  ...SOURCES.map((_, i) => `M${SX + SW} ${srcMid(i)} H205 V${portY(i)} H${CX}`),
  `M${CX + CW} ${MID} H${DX}`,
  ...OUTS.map((_, j) => `M${DX + DW} ${MID} H612 V${outMid(j)} H${OX}`),
];
const TANGLE = PAIRS.map(([i, t], k) => {
  const x1 = SX + SW;
  const y1 = srcMid(i);
  const j = Number(t.slice(1));
  if (t[0] === "o") {
    const c1x = x1 + 140 + ((k * 37) % 160);
    const c1y = y1 + (((k * 53) % 160) - 80);
    const c2x = OX - 140 - ((k * 41) % 140);
    const c2y = outMid(j) - (((k * 29) % 140) - 70);
    return `M${x1} ${y1} C${c1x} ${c1y} ${c2x} ${c2y} ${OX} ${outMid(j)}`;
  }
  const y2 = srcMid(j);
  const bulge = 360 + ((k * 31) % 160);
  return `M${x1} ${y1} C${bulge} ${y1} ${bulge} ${y2} ${x1} ${y2}`;
});
const CLUTTER = [
  { x: 300, y: 64, t: "Acme Inc", dup: true },
  { x: 336, y: 118, t: "ACME Corp.", dup: true },
  { x: 282, y: 306, t: "acme@…", dup: true },
  { x: 470, y: 86, t: "Copy (2)", dup: true },
  { x: 430, y: 330, t: "1,000 units", dup: false },
  { x: 528, y: 262, t: "Copy (3)", dup: true },
];
const QUESTIONS = [
  { x: 392, y: 206 },
  { x: 566, y: 150 },
  { x: 356, y: 254 },
];

/* phone geometry */
const MSW = 104;
const MSH = 40;
const mSrcX = (i: number) => 12 + (i % 3) * 116;
const mSrcY = (i: number) => 14 + Math.floor(i / 3) * 52;
const mExit = (i: number) => mSrcX(i) + (i < 3 ? 26 : 78);
const mBottom = (i: number) => mSrcY(i) + MSH;
const MAX = 30;
const MAY = 150;
const MAW = 300;
const MAH = 128;
const mPort = (i: number) => 55 + i * 50;
const MDX = 100;
const MDY = 330;
const MDW = 160;
const MDH = 84;
const mOutX = (j: number) => 12 + j * 116;
const MOY = 500;
const MOW = 104;
const MOH = 52;
const mOutMid = (j: number) => mOutX(j) + MOW / 2;

const M_CLEAN = [
  ...SOURCES.map((_, i) => `M${mExit(i)} ${mBottom(i)} V130 H${mPort(i)} V${MAY}`),
  `M${MW / 2} ${MAY + MAH} V${MDY}`,
  ...OUTS.map((_, j) => `M${MW / 2} ${MDY + MDH} V470 H${mOutMid(j)} V${MOY}`),
];
const M_TANGLE = PAIRS.map(([i, t], k) => {
  const x1 = mExit(i);
  const y1 = mBottom(i);
  const j = Number(t.slice(1));
  if (t[0] === "o") {
    const x2 = mOutMid(j);
    const c1x = Math.max(10, Math.min(350, x1 + ((k * 67) % 200) - 100));
    const c1y = y1 + 130 + ((k * 29) % 110);
    const c2x = Math.max(10, Math.min(350, x2 - ((k * 53) % 220) + 110));
    const c2y = MOY - 130 - ((k * 31) % 110);
    return `M${x1} ${y1} C${c1x} ${c1y} ${c2x} ${c2y} ${x2} ${MOY}`;
  }
  const x2 = mExit(j);
  const y2 = mBottom(j);
  const dip = 260 + ((k * 37) % 140);
  return `M${x1} ${y1} C${x1} ${dip} ${x2} ${dip} ${x2} ${y2}`;
});
const M_CLUTTER = [
  { x: 92, y: 172, t: "Acme Inc", dup: true },
  { x: 262, y: 196, t: "ACME Corp.", dup: true },
  { x: 104, y: 296, t: "acme@…", dup: true },
  { x: 262, y: 300, t: "Copy (2)", dup: true },
  { x: 120, y: 452, t: "1,000 units", dup: false },
  { x: 272, y: 448, t: "Copy (3)", dup: true },
];
const M_QUESTIONS = [
  { x: 196, y: 250 },
  { x: 70, y: 384 },
  { x: 296, y: 396 },
];

function Readout({ items }: { items: { label: string; v: string; good: boolean }[] }) {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5">
      {items.map((it) => (
        <div key={it.label} className="contents">
          <span className="text-[12px] text-muted">{it.label}</span>
          <span className="text-right font-mono text-[12px]" style={{ color: it.good ? ACCENT : SAND_TEXT }}>
            {it.v}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function DataFlow() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const rootRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const mSvgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const hovering = useRef(false);
  const pauseUntil = useRef(0);
  const posRef = useRef(0.06);

  const [pos, setPos] = useState(0.06);
  const [visible, setVisible] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduce(true);
      posRef.current = 0.55;
      setPos(0.55);
    }
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || reduce) return;
    let raf = 0;
    let leg: { from: number; to: number; start: number; dur: number } | null = null;
    let holdUntil = 0;
    const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (dragging.current || hovering.current || now < pauseUntil.current) {
        leg = null;
        return;
      }
      if (now < holdUntil) return;
      if (!leg) {
        const from = posRef.current;
        const to = from < 0.5 ? 1 : 0;
        leg = { from, to, start: now, dur: 900 + 3400 * Math.abs(to - from) };
      }
      const t = Math.min(1, (now - leg.start) / leg.dur);
      const v = leg.from + (leg.to - leg.from) * ease(t);
      posRef.current = v;
      setPos(v);
      if (t >= 1) {
        holdUntil = now + (leg.to > 0.5 ? 2200 : 1100);
        leg = null;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, reduce]);

  const move = (v: number) => {
    posRef.current = v;
    setPos(v);
  };
  const toPosX = (clientX: number) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r) return posRef.current;
    return Math.min(1, Math.max(0, (clientX - r.left) / r.width));
  };
  const toPosY = (clientY: number) => {
    const r = mSvgRef.current?.getBoundingClientRect();
    if (!r) return posRef.current;
    return Math.min(1, Math.max(0, (clientY - r.top) / r.height));
  };
  const release = () => {
    dragging.current = false;
    pauseUntil.current = performance.now() + 3500;
  };

  const fixed = GROUPS.map((g) => pos >= g.at);
  const fixedCount = fixed.filter(Boolean).length;
  const readout = [
    { label: "Customer records", v: fixed[0] ? "1" : "3", good: fixed[0] },
    { label: "Revenue totals", v: fixed[3] ? "1" : "2", good: fixed[3] },
    { label: "Broken syncs", v: fixed[4] ? "0" : "1", good: fixed[4] },
    { label: "Retyping, hrs/week", v: String(Math.round(11 - 10 * pos)), good: pos > 0.5 },
  ];
  const rows = GROUPS.flatMap((g, gi) =>
    fixed[gi]
      ? [{ key: gi + "c", cell: g.clean, isFixed: true }]
      : g.messy.map((c, mi) => ({ key: gi + "m" + mi, cell: c, isFixed: false }))
  );
  const selCell = rows.find((r) => r.key === selected)?.cell ?? null;
  const hiSrc = selCell ? selCell.src : [];

  const x = pos * W;
  const my = pos * MH;

  const chip = (tone: Tone) =>
    tone === "fix"
      ? { background: "var(--accent-tint)", color: "var(--accent)" }
      : tone === "warn"
      ? { background: "var(--sand)", color: SAND_TEXT }
      : { background: "transparent", color: SAND_TEXT, border: "1px dashed " + SAND };

  const jitter = (k: number) =>
    reduce ? null : (
      <animateTransform
        attributeName="transform"
        type="translate"
        values={`0 0; ${k % 2 ? 1.4 : -1.4} ${k % 3 ? 1 : -1}; 0 0`}
        dur={`${2.6 + (k % 4) * 0.55}s`}
        repeatCount="indefinite"
      />
    );

  const tanglePaths = (paths: string[]) =>
    paths.map((d, k) => (
      <g key={"t" + k}>
        {jitter(k)}
        <path
          d={d}
          fill="none"
          stroke={isBroken(k) ? SAND : INK}
          strokeWidth={1.2}
          strokeDasharray={isBroken(k) ? "4 5" : undefined}
        >
          {isBroken(k) && !reduce && (
            <animate attributeName="stroke-opacity" values="1;0.25;1;0.7;1" dur="1.9s" repeatCount="indefinite" />
          )}
        </path>
      </g>
    ));

  const cleanPaths = (paths: string[]) =>
    paths.map((d, k) => (
      <g key={"c" + k}>
        <path d={d} fill="none" stroke={ACCENT} strokeOpacity={0.4} strokeWidth={1.25} />
        {!reduce && (
          <path d={d} fill="none" stroke={LIVE} strokeWidth={2.2} strokeLinecap="round" strokeDasharray="3 15">
            <animate
              attributeName="stroke-dashoffset"
              from="36"
              to="0"
              dur="1.4s"
              begin={`-${(k % 5) * 0.27}s`}
              repeatCount="indefinite"
            />
          </path>
        )}
      </g>
    ));

  const clutter = (items: { x: number; y: number; t: string; dup: boolean }[]) =>
    items.map((c) => {
      const w = c.t.length * 6.8 + 18;
      return (
        <g key={c.t}>
          <rect x={c.x - w / 2} y={c.y - 11} width={w} height={22} rx={11} fill="#ffffff" stroke={c.dup ? SAND : INK} />
          <text x={c.x} y={c.y + 4} textAnchor="middle" className="font-mono" fontSize={11} fill="var(--muted)">
            {c.t}
          </text>
        </g>
      );
    });

  const questions = (items: { x: number; y: number }[]) =>
    items.map((q, i) => (
      <g key={q.x + "-" + q.y}>
        {!reduce && (
          <animate attributeName="opacity" values="1;0.35;1" dur={`${2.2 + i * 0.6}s`} repeatCount="indefinite" />
        )}
        <circle cx={q.x} cy={q.y} r={11} fill="#F4EBDD" stroke={SAND} />
        <text x={q.x} y={q.y + 4} textAnchor="middle" fontSize={13} fill={SAND_TEXT}>
          ?
        </text>
      </g>
    ));

  return (
    <section ref={rootRef} className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-3xl">
          <p className="eyebrow">Systems talking to systems</p>
          <h2 className="mt-3 text-3xl font-light tracking-tight text-foreground sm:text-5xl">
            Every system in. <span className="text-accent">One version of the truth out.</span>
          </h2>
          <p className="mt-4 text-lg text-muted">
            Most businesses connect their apps one wire at a time, and it turns into a tangle. Watch what changes when one
            matching layer sits in the middle, or grab the handle yourself.
          </p>
        </div>

        <div
          className="relative mt-10 overflow-hidden rounded-[28px] border border-[color:var(--line)] bg-white/70 p-4 sm:p-6 lg:p-8"
          style={{
            backgroundImage:
              "linear-gradient(rgba(11,122,118,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(11,122,118,0.06) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full bg-accent-tint px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
              <span className="md:hidden">↑ Connected</span>
              <span className="hidden md:inline">← Connected</span>
            </span>
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-muted md:inline">
              Moves on its own · grab it anytime · Sample company
            </span>
            <span
              className="rounded-full px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em]"
              style={{ background: "var(--sand)", color: SAND_TEXT }}
            >
              <span className="md:hidden">Tangled ↓</span>
              <span className="hidden md:inline">Tangled →</span>
            </span>
          </div>
          <p className="mt-2 text-center font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted md:hidden">
            Moves on its own · tap or drag it
          </p>

          <div
            className="mt-4 hidden select-none md:block"
            style={{ touchAction: "pan-y", cursor: "ew-resize" }}
            onPointerDown={(e) => {
              dragging.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              move(toPosX(e.clientX));
            }}
            onPointerMove={(e) => {
              if (dragging.current) move(toPosX(e.clientX));
            }}
            onPointerUp={release}
            onPointerCancel={release}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") hovering.current = true;
            }}
            onPointerLeave={() => {
              hovering.current = false;
              pauseUntil.current = Math.max(pauseUntil.current, performance.now() + 1200);
            }}
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              className="h-auto w-full"
              role="img"
              aria-label="Six business systems. On the clean side, connected through an AI matching layer into one central database. On the tangled side, connected by crossing wires with duplicates and conflicting totals."
            >
              <defs>
                <clipPath id={"clean" + uid}>
                  <rect x={0} y={0} width={x} height={H} />
                </clipPath>
                <clipPath id={"messy" + uid}>
                  <rect x={x} y={0} width={W - x} height={H} />
                </clipPath>
              </defs>

              <g clipPath={`url(#clean${uid})`}>
                {cleanPaths(CLEAN)}
                <rect x={CX} y={CY} width={CW} height={CH} rx={14} fill="#ffffff" stroke={ACCENT} strokeWidth={1.5} />
                <text x={CX + CW / 2} y={CY + 20} textAnchor="middle" className="font-mono" fontSize={10} letterSpacing={1.6} fill={ACCENT}>
                  AI MATCHING
                </text>
                {STEPS.map((s, i) => (
                  <g key={s}>
                    <circle cx={CX + 18} cy={portY(i)} r={3.5} fill={LIVE} />
                    <text x={CX + 30} y={portY(i) + 4} fontSize={12.5} fill="var(--foreground)">
                      {s}
                    </text>
                  </g>
                ))}
                <rect x={DX} y={DY} width={DW} height={DH} rx={14} fill="#ffffff" stroke={ACCENT} strokeWidth={1.5} />
                <text x={DX + DW / 2} y={DY + 22} textAnchor="middle" className="font-mono" fontSize={10} letterSpacing={1.6} fill={ACCENT}>
                  CENTRAL DATABASE
                </text>
                <text x={DX + DW / 2} y={DY + 46} textAnchor="middle" fontSize={13} fill="var(--foreground)">
                  One version
                </text>
                <text x={DX + DW / 2} y={DY + 64} textAnchor="middle" fontSize={13} fill="var(--foreground)">
                  of the truth
                </text>
                {[78, 86].map((dy) => (
                  <line key={dy} x1={DX + 24} y1={DY + dy} x2={DX + DW - 24} y2={DY + dy} stroke={ACCENT} strokeOpacity={0.25} />
                ))}
                {OUTS.map((o, j) => (
                  <g key={"oc" + o.name}>
                    <rect x={OX} y={outTop(j)} width={OW} height={OH} rx={10} fill="#ffffff" stroke={ACCENT} strokeWidth={1.25} />
                    <text x={OX + 12} y={outTop(j) + 20} fontSize={13} fill="var(--foreground)">
                      {o.name}
                    </text>
                    <text x={OX + 12} y={outTop(j) + 37} className="font-mono" fontSize={11} fill={ACCENT}>
                      {o.clean}
                    </text>
                  </g>
                ))}
              </g>

              <g clipPath={`url(#messy${uid})`}>
                {tanglePaths(TANGLE)}
                <rect x={DX} y={DY} width={DW} height={DH} rx={14} fill="none" stroke={SAND} strokeDasharray="5 5" />
                <text x={DX + DW / 2} y={DY + 46} textAnchor="middle" fontSize={13} fill={SAND_TEXT}>
                  No single record
                </text>
                <text x={DX + DW / 2} y={DY + 64} textAnchor="middle" fontSize={12} fill={SAND_TEXT}>
                  just copies
                </text>
                {clutter(CLUTTER)}
                {questions(QUESTIONS)}
                {OUTS.map((o, j) => (
                  <g key={"om" + o.name}>
                    <rect x={OX} y={outTop(j)} width={OW} height={OH} rx={10} fill="#ffffff" stroke={SAND} strokeWidth={1.25} />
                    <text x={OX + 12} y={outTop(j) + 20} fontSize={13} fill="var(--foreground)">
                      {o.name}
                    </text>
                    <text x={OX + 12} y={outTop(j) + 37} className="font-mono" fontSize={11} fill={SAND_TEXT}>
                      {o.messy}
                    </text>
                  </g>
                ))}
              </g>

              {SOURCES.map((s, i) => {
                const hi = hiSrc.includes(i);
                return (
                  <g key={s.name}>
                    <rect
                      x={SX}
                      y={srcTop(i)}
                      width={SW}
                      height={SH}
                      rx={10}
                      fill={hi ? "#CFF1EC" : "#ffffff"}
                      stroke={hi ? ACCENT : "rgba(15,19,22,0.2)"}
                      strokeWidth={hi ? 2 : 1}
                      style={{ transition: "fill .3s, stroke .3s" }}
                    />
                    <text x={SX + 12} y={srcTop(i) + 19} fontSize={13.5} fill="var(--foreground)">
                      {s.name}
                    </text>
                    <text x={SX + 12} y={srcTop(i) + 34} className="font-mono" fontSize={9.5} letterSpacing={1.2} fill="var(--muted)">
                      {s.dept.toUpperCase()}
                    </text>
                  </g>
                );
              })}

              <line x1={x} y1={0} x2={x} y2={H} stroke={ACCENT} strokeWidth={2} />
              <g transform={`translate(${Math.min(W - 20, Math.max(20, x))} ${H / 2})`}>
                <circle r={18} fill="#ffffff" stroke={ACCENT} strokeWidth={2} />
                <text y={5} textAnchor="middle" fontSize={15} fill={ACCENT}>
                  ‹ ›
                </text>
              </g>
            </svg>
          </div>

          <div className="relative hidden h-[96px] md:block">
            <div className="absolute top-0 h-3 w-px" style={{ left: `${pos * 100}%`, background: ACCENT }} />
            <div
              className="absolute top-3 w-[240px] rounded-xl border border-[color:var(--line)] bg-white px-3 py-2 shadow-sm"
              style={{ left: `clamp(0px, calc(${pos * 100}% - 120px), calc(100% - 240px))` }}
            >
              <Readout items={readout} />
            </div>
          </div>

          <div className="mt-4 md:hidden">
            <svg
              ref={mSvgRef}
              viewBox={`0 0 ${MW} ${MH}`}
              className="h-auto w-full cursor-pointer select-none"
              onClick={(e) => {
                move(toPosY(e.clientY));
                pauseUntil.current = performance.now() + 3500;
              }}
              role="img"
              aria-label="Six business systems. Above the line, connected through an AI matching layer into one central database. Below the line, a tangle of wires with duplicates and conflicting totals."
            >
              <defs>
                <clipPath id={"mclean" + uid}>
                  <rect x={0} y={0} width={MW} height={my} />
                </clipPath>
                <clipPath id={"mmessy" + uid}>
                  <rect x={0} y={my} width={MW} height={MH - my} />
                </clipPath>
              </defs>

              <g clipPath={`url(#mclean${uid})`}>
                {cleanPaths(M_CLEAN)}
                <rect x={MAX} y={MAY} width={MAW} height={MAH} rx={14} fill="#ffffff" stroke={ACCENT} strokeWidth={1.5} />
                <text x={MW / 2} y={MAY + 24} textAnchor="middle" className="font-mono" fontSize={10} letterSpacing={1.6} fill={ACCENT}>
                  AI MATCHING
                </text>
                {STEPS.map((s, i) => {
                  const col = i < 3 ? 0 : 1;
                  const row = i < 3 ? i : i - 3;
                  return (
                    <g key={s}>
                      <circle cx={MAX + 18 + col * 142} cy={MAY + 50 + row * 26} r={3.5} fill={LIVE} />
                      <text x={MAX + 28 + col * 142} y={MAY + 54 + row * 26} fontSize={12} fill="var(--foreground)">
                        {s}
                      </text>
                    </g>
                  );
                })}
                <rect x={MDX} y={MDY} width={MDW} height={MDH} rx={14} fill="#ffffff" stroke={ACCENT} strokeWidth={1.5} />
                <text x={MW / 2} y={MDY + 22} textAnchor="middle" className="font-mono" fontSize={10} letterSpacing={1.6} fill={ACCENT}>
                  CENTRAL DATABASE
                </text>
                <text x={MW / 2} y={MDY + 46} textAnchor="middle" fontSize={13} fill="var(--foreground)">
                  One version
                </text>
                <text x={MW / 2} y={MDY + 64} textAnchor="middle" fontSize={13} fill="var(--foreground)">
                  of the truth
                </text>
                {OUTS.map((o, j) => (
                  <g key={"moc" + o.name}>
                    <rect x={mOutX(j)} y={MOY} width={MOW} height={MOH} rx={10} fill="#ffffff" stroke={ACCENT} strokeWidth={1.25} />
                    <text x={mOutX(j) + 10} y={MOY + 21} fontSize={12} fill="var(--foreground)">
                      {o.name}
                    </text>
                    <text x={mOutX(j) + 10} y={MOY + 39} className="font-mono" fontSize={10.5} fill={ACCENT}>
                      {o.clean}
                    </text>
                  </g>
                ))}
              </g>

              <g clipPath={`url(#mmessy${uid})`}>
                {tanglePaths(M_TANGLE)}
                <rect x={MDX} y={MDY} width={MDW} height={MDH} rx={14} fill="none" stroke={SAND} strokeDasharray="5 5" />
                <text x={MW / 2} y={MDY + 40} textAnchor="middle" fontSize={13} fill={SAND_TEXT}>
                  No single record
                </text>
                <text x={MW / 2} y={MDY + 58} textAnchor="middle" fontSize={12} fill={SAND_TEXT}>
                  just copies
                </text>
                {clutter(M_CLUTTER)}
                {questions(M_QUESTIONS)}
                {OUTS.map((o, j) => (
                  <g key={"mom" + o.name}>
                    <rect x={mOutX(j)} y={MOY} width={MOW} height={MOH} rx={10} fill="#ffffff" stroke={SAND} strokeWidth={1.25} />
                    <text x={mOutX(j) + 10} y={MOY + 21} fontSize={12} fill="var(--foreground)">
                      {o.name}
                    </text>
                    <text x={mOutX(j) + 10} y={MOY + 39} className="font-mono" fontSize={10.5} fill={SAND_TEXT}>
                      {o.messy}
                    </text>
                  </g>
                ))}
              </g>

              {SOURCES.map((s, i) => {
                const hi = hiSrc.includes(i);
                return (
                  <g key={"m" + s.name}>
                    <rect
                      x={mSrcX(i)}
                      y={mSrcY(i)}
                      width={MSW}
                      height={MSH}
                      rx={9}
                      fill={hi ? "#CFF1EC" : "#ffffff"}
                      stroke={hi ? ACCENT : "rgba(15,19,22,0.2)"}
                      strokeWidth={hi ? 2 : 1}
                    />
                    <text x={mSrcX(i) + 9} y={mSrcY(i) + 17} fontSize={12} fill="var(--foreground)">
                      {s.short}
                    </text>
                    <text x={mSrcX(i) + 9} y={mSrcY(i) + 31} className="font-mono" fontSize={8.5} letterSpacing={1} fill="var(--muted)">
                      {s.dept.toUpperCase()}
                    </text>
                  </g>
                );
              })}

              <line x1={0} y1={my} x2={MW} y2={my} stroke={ACCENT} strokeWidth={2} />
              <g
                transform={`translate(${MW - 28} ${Math.min(MH - 20, Math.max(20, my))})`}
                style={{ touchAction: "none", cursor: "ns-resize" }}
                onPointerDown={(e) => {
                  dragging.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (dragging.current) move(toPosY(e.clientY));
                }}
                onPointerUp={release}
                onPointerCancel={release}
              >
                <circle r={24} fill="transparent" />
                <circle r={16} fill="#ffffff" stroke={ACCENT} strokeWidth={2} />
                <text y={5} textAnchor="middle" fontSize={14} fill={ACCENT}>
                  ↕
                </text>
              </g>
            </svg>
            <div className="mt-3 rounded-xl border border-[color:var(--line)] bg-white px-3 py-2">
              <div className="mb-1.5 flex items-baseline justify-between border-b border-[color:var(--line)] pb-1.5">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">Fixed so far</span>
                <span className="font-mono text-[12px]" style={{ color: fixedCount ? ACCENT : SAND_TEXT }}>
                  {fixedCount} of {GROUPS.length}
                </span>
              </div>
              <Readout items={readout} />
            </div>
          </div>

          <label className="sr-only" htmlFor={"cmp" + uid}>
            Compare connected and tangled
          </label>
          <input
            id={"cmp" + uid}
            type="range"
            min={0}
            max={100}
            value={Math.round(pos * 100)}
            onChange={(e) => {
              move(Number(e.target.value) / 100);
              pauseUntil.current = performance.now() + 3500;
            }}
            className="sr-only"
          />

          <div className="mt-6 border-t border-[color:var(--line)] pt-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                <span className={`h-2 w-2 rounded-full bg-live ${reduce ? "" : "animate-pulse"}`} />
                What lands in your central database
              </span>
              <span className="font-mono text-[11px] text-muted">
                {fixedCount} of {GROUPS.length} fixed · sample data
              </span>
            </div>

            <div className="mt-3 hidden grid-cols-[9rem_9rem_1fr_10rem] gap-3 px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted md:grid">
              <span>From</span>
              <span>Record</span>
              <span>Value</span>
              <span>Status</span>
            </div>

            <ul className="mt-2 space-y-1.5">
              {rows.map((r) => {
                const isSel = selected === r.key;
                return (
                  <li key={r.key}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(isSel ? null : r.key);
                        pauseUntil.current = performance.now() + 6000;
                      }}
                      className={`grid w-full gap-0.5 rounded-xl border px-3 py-2 text-left transition md:grid-cols-[9rem_9rem_1fr_10rem] md:items-center md:gap-3 md:py-2.5 ${
                        isSel ? "border-accent" : "border-[color:var(--line)] hover:border-accent/50"
                      }`}
                      style={{
                        background: isSel ? "rgba(207,241,236,0.6)" : r.isFixed ? "#ffffff" : "rgba(244,235,221,0.5)",
                      }}
                    >
                      <span className="flex items-start justify-between gap-3 md:hidden">
                        <span className="text-[14px] text-foreground">{r.cell.record}</span>
                        <span
                          className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11.5px]"
                          style={chip(r.cell.tone)}
                        >
                          {r.cell.tag}
                        </span>
                      </span>
                      <span className="block text-[13px] leading-snug md:hidden">
                        <span style={{ color: r.isFixed ? "var(--foreground)" : SAND_TEXT }}>{r.cell.value}</span>
                        <span className="font-mono text-[11px] text-muted">
                          {" · " + r.cell.src.map((s) => SOURCES[s].short).join(" · ")}
                        </span>
                      </span>
                      <span className="hidden md:contents">
                        <span className="font-mono text-[11px] text-muted">
                          {r.cell.src.map((s) => SOURCES[s].short).join(" · ")}
                        </span>
                        <span className="text-[14px] text-foreground">{r.cell.record}</span>
                        <span className="text-[14px]" style={{ color: r.isFixed ? "var(--foreground)" : SAND_TEXT }}>
                          {r.cell.value}
                        </span>
                        <span>
                          <span className="inline-block rounded-full px-2.5 py-0.5 text-[12px]" style={chip(r.cell.tone)}>
                            {r.cell.tag}
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <p className="mt-3 text-[13px] text-muted">
              {selCell
                ? "Came from " + selCell.src.map((s) => SOURCES[s].name).join(", ") + ". Click the row again to clear."
                : "Click any row to see which systems it came from."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
