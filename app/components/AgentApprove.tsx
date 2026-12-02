"use client";

import { useEffect, useRef, useState } from "react";
import { NetworkField } from "./NetworkField";

type Row = {
  id: string;
  client: string;
  contact: string;
  inv: string;
  amount: number;
  days: number;
  kind: "first" | "second";
};

const rows: Row[] = [
  { id: "a", client: "Landscaping client · Wellington", contact: "Mike", inv: "#1042", amount: 6200, days: 52, kind: "second" },
  { id: "b", client: "Property manager · Boca", contact: "Dana", inv: "#1047", amount: 5400, days: 47, kind: "first" },
  { id: "c", client: "Restaurant group · Delray", contact: "Luis", inv: "#1049", amount: 4200, days: 46, kind: "first" },
  { id: "d", client: "Medical office · Jupiter", contact: "Priya", inv: "#1038", amount: 2600, days: 61, kind: "second" },
];

const money = (n: number) => "$" + n.toLocaleString("en-US");

function draft(r: Row, tone: "friendly" | "firm") {
  const amt = money(r.amount);
  if (tone === "friendly" && r.kind === "first")
    return `Hi ${r.contact}, hope things are going well. Quick note that invoice ${r.inv} for ${amt} is now ${r.days} days past due. Here's the link to pay online whenever you get a minute. Thanks so much!`;
  if (tone === "friendly")
    return `Hi ${r.contact}, just following up on invoice ${r.inv} for ${amt}, now ${r.days} days past due. If anything's holding it up, let me know and we'll sort it out. Here's the payment link again.`;
  if (r.kind === "first")
    return `Hi ${r.contact}, invoice ${r.inv} for ${amt} is ${r.days} days past due. Please send payment by Friday using the link below, or let us know today if there's an issue.`;
  return `Hi ${r.contact}, this is our second reminder about invoice ${r.inv} for ${amt}, now ${r.days} days past due. Please arrange payment by Friday. If we don't hear back, we'll need to pause new orders until it's settled.`;
}

export function AgentApprove() {
  const [checked, setChecked] = useState<string[]>(rows.map((r) => r.id));
  const [selected, setSelected] = useState("a");
  const [tone, setTone] = useState<"friendly" | "firm">("friendly");
  const [status, setStatus] = useState<"review" | "sending" | "done">("review");
  const [sent, setSent] = useState<string[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const toSend = rows.filter((r) => checked.includes(r.id));
  const skipped = rows.filter((r) => !checked.includes(r.id));
  const total = toSend.reduce((n, r) => n + r.amount, 0);
  const current = rows.find((r) => r.id === selected) ?? rows[0];

  function approve() {
    if (!toSend.length) return;
    setStatus("sending");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gap = reduce ? 0 : 600;
    toSend.forEach((r, i) => {
      timers.current.push(setTimeout(() => setSent((s) => [...s, r.id]), gap * (i + 1)));
    });
    timers.current.push(setTimeout(() => setStatus("done"), gap * (toSend.length + 1)));
  }

  function reset() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setChecked(rows.map((r) => r.id));
    setSent([]);
    setStatus("review");
    setTone("friendly");
    setSelected("a");
  }

  const locked = status !== "review";

  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-6 py-24 lg:grid-cols-[5fr_7fr] lg:items-center">
      <div>
        <p className="eyebrow">It acts</p>
        <h2 className="mt-4 text-[34px] font-light leading-[1.1] tracking-tight text-foreground sm:text-[46px]">
          It does the busywork. <span className="text-accent">You make the call.</span>
        </h2>
        <p className="mt-5 text-[17px] leading-relaxed text-muted">
          AI agents handle the follow-ups, reminders and reports you keep putting off. You set the limits.
          Anything over them comes to you first, and everything is logged.
        </p>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
          Try it: preview a draft, change the tone, approve →
        </p>
      </div>

      <div className="deep-card relative isolate overflow-hidden p-5 sm:p-7">
        <NetworkField tone="deep" contained />

        <div className="flex items-center justify-between">
          <p className="eyebrow flex items-center gap-2">
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
            Agent · collections
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Sample</p>
        </div>

        <p className="mt-4 text-[22px] font-light tracking-tight">Collect 4 overdue invoices</p>
        <p className="mt-1 text-[14px] text-muted">$18,400 outstanding · 4 reminders drafted</p>

        <ul className="mt-5 space-y-2">
          {rows.map((r) => {
            const isChecked = checked.includes(r.id);
            const isSent = sent.includes(r.id);
            const isSelected = r.id === selected;
            return (
              <li
                key={r.id}
                className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 transition ${
                  isSelected ? "border-[#3fd8c8]/60 bg-white/10" : "border-white/10 bg-white/5"
                }`}
              >
                <input
                  type="checkbox"
                  aria-label={`Include ${r.client}`}
                  checked={isChecked}
                  disabled={locked}
                  onChange={() =>
                    setChecked((c) => (c.includes(r.id) ? c.filter((x) => x !== r.id) : [...c, r.id]))
                  }
                  className="h-4 w-4 shrink-0 accent-[#3fd8c8]"
                />
                <button type="button" onClick={() => setSelected(r.id)} className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-[14px]">{r.client}</span>
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-muted">
                    {r.kind === "first" ? "Friendly first reminder" : "Second reminder"} · {r.days} days
                  </span>
                </button>
                <span className="shrink-0 font-mono text-[13px]">{money(r.amount)}</span>
                {locked && (
                  <span
                    className={`w-[64px] shrink-0 text-right font-mono text-[10px] uppercase tracking-wider ${
                      isSent ? "text-[#3fd8c8]" : "text-muted"
                    }`}
                  >
                    {isSent ? "Sent ✓" : isChecked ? "…" : "Skipped"}
                  </span>
                )}
              </li>
            );
          })}
        </ul>

        <div className="glass-card mt-5 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              To: {current.contact} · Invoice {current.inv} · {money(current.amount)}
            </p>
            <div className="flex rounded-full border border-line p-0.5" role="group" aria-label="Tone">
              {(["friendly", "firm"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={tone === t}
                  disabled={locked}
                  onClick={() => setTone(t)}
                  className={`rounded-full px-3 py-1 text-[12px] transition ${
                    tone === t ? "bg-accent text-white" : "text-muted hover:text-foreground"
                  }`}
                >
                  {t === "friendly" ? "Friendlier" : "Firmer"}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-3 text-[14px] leading-relaxed text-foreground">{draft(current, tone)}</p>
        </div>

        <div className="mt-5" aria-live="polite">
          {status === "review" && (
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={approve}
                disabled={!toSend.length}
                className="rounded-md bg-accent px-5 py-2.5 text-[14px] font-medium transition hover:opacity-90 disabled:opacity-40"
              >
                Approve and send {toSend.length} · {money(total)}
              </button>
              <p className="text-[13px] text-muted">Nothing is sent until you approve.</p>
            </div>
          )}
          {status === "sending" && (
            <p className="flex items-center gap-2 text-[14px] text-muted">
              <span className="flex gap-1" aria-hidden="true">
                <span className="thinking-dot inline-block" />
                <span className="thinking-dot inline-block" />
                <span className="thinking-dot inline-block" />
              </span>
              Sending your approved reminders
            </p>
          )}
          {status === "done" && (
            <div>
              <ul className="space-y-1.5 text-[14px]">
                <li className="flex gap-2">
                  <span className="text-[#3fd8c8]">✓</span>
                  {toSend.length} reminder{toSend.length === 1 ? "" : "s"} sent · {money(total)}
                </li>
                <li className="flex gap-2">
                  <span className="text-[#3fd8c8]">✓</span>Logged to invoices
                </li>
                <li className="flex gap-2">
                  <span className="text-[#3fd8c8]">✓</span>Follow-up set for Friday
                </li>
                {skipped.length > 0 && (
                  <li className="flex gap-2 text-muted">
                    <span>–</span>
                    Skipped {skipped.map((r) => r.contact).join(", ")}. You&apos;ll handle {skipped.length === 1 ? "this one" : "these"}.
                  </li>
                )}
              </ul>
              <button
                type="button"
                onClick={reset}
                className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#8fe3d9] hover:opacity-80"
              >
                Start over ↺
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default AgentApprove;
