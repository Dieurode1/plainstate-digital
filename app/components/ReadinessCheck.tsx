"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

type Stage = 0 | 1 | 2;
type DocId = "email" | "contract" | "invoice" | "sheet" | "payment";
type Field = { k: string; label: string; value: string; quote: string };
type Doc = {
  id: DocId;
  kind: string;
  source: string;
  problem: string;
  organized: string;
  link: string;
  fields: Field[];
  icon: ReactNode;
};
type Focus = { doc: DocId; k: string } | null;
type Project = { name: string; service: string; href: string; does: string; needs: Stage; waits: string };

const ic = "h-[18px] w-[18px]";
const svg = (children: ReactNode) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className={ic} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const DOCS: Doc[] = [
  {
    id: "email",
    kind: "Emailed request",
    source: "Shared inbox",
    problem: "Buried in a shared inbox",
    organized: "4 facts pulled out",
    link: "Rosa Delgado · open request",
    icon: svg(
      <>
        <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
        <path d="M4 7l8 6 8-6" />
      </>
    ),
    fields: [
      { k: "customer", label: "Customer", value: "Rosa Delgado", quote: "- Rosa" },
      { k: "email", label: "Email", value: "rdelgado.home@mail.com", quote: "rdelgado.home@mail.com" },
      { k: "request", label: "Request", value: "AC rattling, upstairs unit", quote: "upstairs AC is making that rattling noise" },
      { k: "wants", label: "Wants", value: "Thursday morning", quote: "thurs morning" },
    ],
  },
  {
    id: "contract",
    kind: "Service agreement",
    source: "Signed PDF",
    problem: "Renewal date buried on page 3",
    organized: "4 facts pulled out",
    link: "Rosa Delgado · yearly plan",
    icon: svg(
      <>
        <path d="M7 3.5h7l4 4v13H7z" />
        <path d="M14 3.5v4h4M9.5 12h6M9.5 15h3.5" />
        <path d="M5 20.5c1-1.4 2-1.4 3 0" />
      </>
    ),
    fields: [
      { k: "customer", label: "Customer", value: "Rosa Delgado", quote: "DELGADO, R." },
      { k: "starts", label: "Started", value: "Mar 4, 2026", quote: "03/04/2026" },
      { k: "renews", label: "Renews", value: "Mar 4, 2027", quote: "renew automatically" },
      { k: "fee", label: "Yearly fee", value: "$289", quote: "$289.00" },
    ],
  },
  {
    id: "invoice",
    kind: "Invoice 1042",
    source: "Scanned PDF",
    problem: "Scanned. Nothing searchable.",
    organized: "4 facts pulled out",
    link: "Rosa Delgado · job 1042",
    icon: svg(
      <>
        <path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z" />
        <path d="M9 8h6M9 11.5h6M9 15h3.5" />
      </>
    ),
    fields: [
      { k: "number", label: "Invoice", value: "1042", quote: "No. 1042" },
      { k: "job", label: "Job", value: "AC condenser replacement", quote: "Condenser unit - replace" },
      { k: "amount", label: "Amount", value: "$4,860", quote: "$4,860.00" },
      { k: "due", label: "Due", value: "Apr 18, 2026", quote: "Net 30" },
    ],
  },
  {
    id: "sheet",
    kind: "Customer list",
    source: "Spreadsheet",
    problem: "Same customer, three rows",
    organized: "3 rows merged into 1",
    link: "Rosa Delgado · one record",
    icon: svg(
      <>
        <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
        <path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15" />
      </>
    ),
    fields: [
      { k: "customer", label: "Customer", value: "Rosa Delgado", quote: "Rosa Delgado / R. Delgado / DELGADO, ROSA, now one row" },
      { k: "phone", label: "Phone", value: "(561) 555-0142", quote: "561.555.0142 and (561) 555 0142, now one format" },
      { k: "merged", label: "Merged", value: "3 rows into 1", quote: "rows 14, 212 and 977" },
    ],
  },
  {
    id: "payment",
    kind: "Customer payment",
    source: "Payment export",
    problem: "No category. No match.",
    organized: "Labeled and matched",
    link: "Rosa Delgado · pays invoice 1042",
    icon: svg(
      <>
        <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
        <path d="M3.5 10h17M7 14.5h4" />
      </>
    ),
    fields: [
      { k: "payment", label: "Payment", value: "$4,860", quote: "4,860.00" },
      { k: "date", label: "Date", value: "Mar 21, 2026", quote: "03/21/26" },
      { k: "category", label: "Category", value: "Customer payment", quote: "PMT" },
      { k: "pays", label: "Pays", value: "Invoice 1042", quote: "SQ *DELGADO R" },
    ],
  },
];

const STAGES = [
  {
    name: "Messy",
    next: "Clean it up →",
    caption: "Everything about one customer and one job, spread across five places.",
    tally: "9,800 invoices · 380 contracts · 6,000 emails · 4 customer spreadsheets · 3 years of payment exports",
    pct: 6,
    note: "This is how most businesses look inside. Anyone can open these files, but no system can tell they're the same person, what's owed or what's due.",
  },
  {
    name: "Organized",
    next: "Link it up →",
    caption: "Cleaned up and organized: the facts lift out of each file, duplicates merge and formats line up.",
    tally: "58,000 facts pulled out · 1,140 duplicate customers merged · every date and phone number written one way",
    pct: 41,
    note: "Organized, but still in separate piles. You can search the facts now, but nothing shows they belong to one customer and one job.",
  },
  {
    name: "Linked",
    next: "Start over",
    caption: "Linked: every fact is tied to the right customer and job, with a pointer back to where it came from.",
    tally: "Every fact linked to one of 2,900 customers and 9,800 jobs",
    pct: 94,
    note: "One customer, one job, every fact in its place and traceable to the line it came from. Now reports add up and follow-ups can run on their own.",
  },
] as const;

const PROJECTS: Project[] = [
  {
    name: "Always-on front desk",
    service: "24/7 calls and follow-ups",
    href: "/services/back-office-support",
    does: "Answers calls and texts and books visits from one clean customer list.",
    needs: 1,
    waits: "organized customers and requests",
  },
  {
    name: "Weekly cash outlook",
    service: "Sales and cash forecasts",
    href: "/services/business-intelligence",
    does: "What's coming in and going out over the next eight weeks.",
    needs: 2,
    waits: "invoices matched to payments",
  },
  {
    name: "Customer health check",
    service: "Sales and cash forecasts",
    href: "/services/business-intelligence",
    does: "Which customers are growing, slipping or coming up for renewal.",
    needs: 2,
    waits: "every job linked to one customer",
  },
  {
    name: "Renewal follow-up",
    service: "24/7 calls and follow-ups",
    href: "/services/back-office-support",
    does: "Reaches out before a maintenance plan lapses, with the customer's history in hand.",
    needs: 2,
    waits: "contract dates linked to the customer",
  },
];

const docById = (id: DocId) => DOCS.find((d) => d.id === id)!;
const STAGE_COLOR = ["#C9A46A", "#19C2B5", "#0B7A76"];

function DocView({ id, stage, focusK }: { id: DocId; stage: Stage; focusK: string | null }) {
  const m = (k: string, text: string) => (
    <mark
      className={`rounded-[3px] px-[1px] text-inherit transition-[background-color,box-shadow] duration-500 motion-reduce:transition-none ${
        stage >= 1
          ? focusK === k
            ? "bg-[rgba(25,194,181,0.42)] shadow-[0_0_0_2px_#0B7A76]"
            : "bg-[rgba(25,194,181,0.2)]"
          : "bg-transparent"
      }`}
    >
      {text}
    </mark>
  );
  const fold = (open: boolean, children: ReactNode) => (
    <div
      className={`grid transition-[grid-template-rows,opacity] duration-500 motion-reduce:transition-none ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  );

  if (id === "email")
    return (
      <div className="rounded-lg border border-line bg-white p-3 text-[13px] leading-relaxed text-foreground">
        <p className="break-all font-mono text-[10.5px] text-muted">From: {m("email", "rdelgado.home@mail.com")}</p>
        <p className="font-mono text-[10.5px] text-muted">Subject: AC again??</p>
        <p className="mt-2">
          hi, the {m("request", "upstairs AC is making that rattling noise")} again. can someone come {m("wants", "thurs morning")}? same as last
          time. thx {m("customer", "- Rosa")}
        </p>
      </div>
    );

  if (id === "contract")
    return (
      <div className="rounded-lg border border-[#e6e1d6] bg-[#fbfaf6] p-3 font-serif text-[12.5px] leading-[1.55] text-[#3b3a36]">
        <p>
          …this Agreement between the Company and {m("customer", "DELGADO, R.")} (the &ldquo;Customer&rdquo;) shall commence on{" "}
          {m("starts", "03/04/2026")} for a term of twelve (12) months and shall {m("renews", "renew automatically")} unless either party gives
          written notice. Annual fee: {m("fee", "$289.00")}, payable in advance…
        </p>
        <p className="mt-2 text-right font-mono text-[10px] text-[#8a867c]">page 3 of 4</p>
      </div>
    );

  if (id === "invoice")
    return (
      <div
        className="rotate-[-0.6deg] rounded-md border border-[#dcdad3] bg-[#f1f0ec] p-3 font-mono text-[11.5px] leading-[1.6] text-[#45443f]"
        style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.022) 0 1px, transparent 1px 3px)" }}
      >
        <div className="flex justify-between gap-2">
          <span className="font-semibold tracking-[0.12em]">INVOICE</span>
          <span>{m("number", "No. 1042")}</span>
        </div>
        <p>Bill to: R Delgado</p>
        <div className="mt-1 flex justify-between gap-2">
          <span>{m("job", "Condenser unit - replace")}</span>
          <span>4,500.00</span>
        </div>
        <div className="flex justify-between gap-2">
          <span>Labor 6h</span>
          <span>360.00</span>
        </div>
        <div className="mt-1 flex justify-between gap-2 border-t border-dashed border-[#bdbbb3] pt-1">
          <span>TOTAL DUE</span>
          <span>{m("amount", "$4,860.00")}</span>
        </div>
        <p className="mt-1 text-[10.5px]">Date 3/19/26 · Terms: {m("due", "Net 30")}</p>
      </div>
    );

  if (id === "sheet") {
    const row = "grid grid-cols-[1.15fr_1fr] gap-2 px-2.5 py-1.5";
    const dupe = stage === 0 ? "bg-[rgba(244,235,221,0.7)]" : "";
    return (
      <div className="overflow-hidden rounded-lg border border-line bg-white font-mono text-[11px] text-[#3d4247]">
        <div className={`${row} bg-[rgba(15,19,22,0.04)] text-[10px] uppercase tracking-[0.12em] text-muted`}>
          <span>Name</span>
          <span>Phone</span>
        </div>
        <div className={`${row} border-t border-line ${dupe}`}>
          <span className="truncate">{stage >= 1 ? m("customer", "Rosa Delgado") : "Rosa Delgado"}</span>
          <span className="truncate">{stage >= 1 ? m("phone", "(561) 555-0142") : "561.555.0142"}</span>
        </div>
        {fold(
          stage === 0,
          <div className={`${row} border-t border-line ${dupe}`}>
            <span className="truncate">R. Delgado</span>
            <span className="truncate">(561) 555 0142</span>
          </div>
        )}
        {fold(
          stage === 0,
          <div className={`${row} border-t border-line ${dupe}`}>
            <span className="truncate">DELGADO, ROSA</span>
            <span className="text-[#a3a8ad]">missing</span>
          </div>
        )}
        {fold(
          stage >= 1,
          <p className="border-t border-line px-2.5 py-1.5 text-[10.5px] text-accent">{m("merged", "rows 14, 212 and 977 → one customer")}</p>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-white font-mono text-[10.5px] leading-[1.5] text-[#3d4247]">
      <div className="grid grid-cols-[52px_1fr_auto] gap-2 bg-[rgba(15,19,22,0.04)] px-2.5 py-1.5 text-[9.5px] uppercase tracking-[0.12em] text-muted">
        <span>Date</span>
        <span>Description</span>
        <span>Amount</span>
      </div>
      <div className="grid grid-cols-[52px_1fr_auto] gap-2 border-t border-line px-2.5 py-1.5 text-[#a3a8ad]">
        <span>03/20/26</span>
        <span>CARD M ORTIZ</span>
        <span>289.00</span>
      </div>
      <div className={`grid grid-cols-[52px_1fr_auto] gap-2 border-t border-line px-2.5 py-1.5 ${stage === 0 ? "bg-[rgba(244,235,221,0.7)]" : ""}`}>
        <span>{m("date", "03/21/26")}</span>
        <span>
          {m("category", "PMT")} {m("pays", "SQ *DELGADO R")}
        </span>
        <span>{m("payment", "4,860.00")}</span>
      </div>
      <div className="grid grid-cols-[52px_1fr_auto] gap-2 border-t border-line px-2.5 py-1.5 text-[#a3a8ad]">
        <span>03/21/26</span>
        <span>CHECK J LIN</span>
        <span>640.00</span>
      </div>
    </div>
  );
}

function Tag({ stage, doc }: { stage: Stage; doc: Doc }) {
  const base = "whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em]";
  if (stage === 0) return <span className={`${base} bg-[#f4ebdd] text-[#7A5A1E]`}>{doc.problem}</span>;
  if (stage === 1) return <span className={`${base} bg-accent-tint text-accent`}>{doc.organized}</span>;
  return <span className={`${base} bg-accent text-white`}>Linked</span>;
}

function DocRow({ doc, stage, focus, onFocus }: { doc: Doc; stage: Stage; focus: Focus; onFocus: (doc: DocId, k: string) => void }) {
  const focusK = focus?.doc === doc.id ? focus.k : null;
  const shown = stage >= 1;
  return (
    <li
      id={`doc-${doc.id}`}
      className={`relative scroll-mt-24 rounded-xl border p-3 transition-[border-color,background-color,box-shadow] duration-500 sm:p-4 ${
        focusK
          ? "border-[rgba(11,122,118,0.55)] bg-white/90 shadow-[0_8px_24px_-16px_rgba(12,43,45,0.55)]"
          : stage === 0
            ? "border-[rgba(201,164,106,0.5)] bg-[rgba(244,235,221,0.25)]"
            : "border-line bg-white/65"
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute left-full top-1/2 hidden h-px w-4 origin-left bg-accent transition-transform duration-500 motion-reduce:transition-none lg:block ${
          stage === 2 ? "scale-x-100" : "scale-x-0"
        }`}
        style={{ transitionDelay: stage === 2 ? `${DOCS.indexOf(doc) * 80}ms` : "0ms" }}
      />
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${stage === 2 ? "bg-accent-tint text-accent" : "bg-white text-foreground shadow-[0_0_0_1px_var(--line)]"}`}>
            {doc.icon}
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-medium leading-tight tracking-tight text-foreground">{doc.kind}</span>
            <span className="block text-[12.5px] text-muted">{doc.source}</span>
          </span>
        </div>
        <Tag stage={stage} doc={doc} />
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 sm:items-start">
        <DocView id={doc.id} stage={stage} focusK={focusK} />
        <div className="relative min-h-[96px]">
          <div
            aria-hidden="true"
            className={`absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-[rgba(201,164,106,0.7)] text-center transition-opacity duration-300 motion-reduce:transition-none ${
              shown ? "pointer-events-none opacity-0" : "opacity-100"
            }`}
          >
            <span className="font-mono text-[18px] text-[#C9A46A]">?</span>
            <span className="px-3 text-[13px] text-[#7A5A1E]">Nothing a system can read yet</span>
          </div>
          <div aria-hidden={!shown} className={shown ? "" : "invisible"}>
            <ul className="divide-y divide-line overflow-hidden rounded-lg border border-[rgba(11,122,118,0.25)] bg-white/85">
              {doc.fields.map((f, i) => {
                const on = focusK === f.k;
                return (
                  <li
                    key={f.k}
                    className={`transition-[opacity,transform] duration-500 motion-reduce:transition-none ${shown ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"}`}
                    style={{ transitionDelay: shown ? `${150 + i * 90}ms` : "0ms" }}
                  >
                    <button
                      type="button"
                      tabIndex={shown ? 0 : -1}
                      aria-pressed={on}
                      onClick={() => onFocus(doc.id, f.k)}
                      className={`grid min-h-[36px] w-full grid-cols-[76px_1fr] items-baseline gap-2 px-3 py-1.5 text-left transition-colors ${on ? "bg-accent-tint/60" : "hover:bg-accent-tint/30"}`}
                    >
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{f.label}</span>
                      <span className="min-w-0 break-words text-[13.5px] text-foreground">{f.value}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div
              className={`grid transition-[grid-template-rows] duration-500 motion-reduce:transition-none ${stage === 2 ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden">
            <p
              className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] transition-[opacity,transform] duration-500 motion-reduce:transition-none ${
                stage === 2 ? "translate-y-0 bg-accent-tint text-accent opacity-100" : "translate-y-1 opacity-0"
              }`}
              style={{ transitionDelay: stage === 2 ? `${200 + DOCS.indexOf(doc) * 80}ms` : "0ms" }}
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M6.5 9.5l3-3M5 7.5L3.8 8.7a2.5 2.5 0 003.5 3.5L8.5 11M11 8.5l1.2-1.2a2.5 2.5 0 00-3.5-3.5L7.5 5" />
              </svg>
              Linked to {doc.link}
            </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

function Fact({ label, value, doc, k, focus, onFocus }: { label: string; value: string; doc: DocId; k: string; focus: Focus; onFocus: (doc: DocId, k: string) => void }) {
  const on = focus?.doc === doc && focus.k === k;
  return (
    <li>
      <button
        type="button"
        aria-pressed={on}
        onClick={() => onFocus(doc, k)}
        className={`grid min-h-[36px] w-full grid-cols-[62px_1fr] items-baseline sm:grid-cols-[88px_1fr] gap-2 rounded-md px-2 py-1.5 text-left transition-colors ${
          on ? "bg-accent-tint/70" : "hover:bg-accent-tint/35"
        }`}
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{label}</span>
        <span className="min-w-0 text-[14px] text-foreground [overflow-wrap:anywhere] underline decoration-[rgba(11,122,118,0.35)] decoration-dotted underline-offset-4">
          {value}
        </span>
      </button>
    </li>
  );
}

function RecordPanel({ stage, focus, onFocus }: { stage: Stage; focus: Focus; onFocus: (doc: DocId, k: string) => void }) {
  const fp = { focus, onFocus };
  const group = "mt-4 border-t border-line pt-3";
  const head = "mb-1 px-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-accent";
  const src = focus ? docById(focus.doc) : null;
  const srcField = src?.fields.find((f) => f.k === focus?.k);
  return (
    <div
      className={`relative rounded-2xl border bg-white/85 p-4 transition-colors duration-500 sm:p-5 ${
        stage === 2 ? "border-[rgba(11,122,118,0.45)]" : "border-line"
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute -left-4 top-10 hidden h-px w-4 bg-accent transition-opacity duration-500 lg:block ${stage === 2 ? "opacity-100" : "opacity-0"}`}
      />
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted">Customer record</p>
        <span
          className={`whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] ${
            stage === 0 ? "bg-[#f4ebdd] text-[#7A5A1E]" : stage === 1 ? "bg-accent-tint text-accent" : "bg-accent text-white"
          }`}
        >
          {stage === 0 ? "3 copies" : stage === 1 ? "1 clean record" : "Linked"}
        </span>
      </div>

      {stage === 0 ? (
        <div className="mt-4">
          <div className="relative h-[132px]">
            {[
              ["Rosa Delgado", "561.555.0142"],
              ["R. Delgado", "(561) 555 0142"],
              ["DELGADO, ROSA", "no phone"],
            ].map(([n, ph], i) => (
              <div
                key={n}
                className="absolute inset-x-0 rounded-lg border border-[rgba(201,164,106,0.6)] bg-[#fdfaf4] px-3 py-2.5"
                style={{ top: i * 34, transform: `translateX(${i * 10}px) rotate(${(i - 1) * 0.8}deg)`, right: 20 - i * 10 }}
              >
                <p className="text-[14px] text-foreground">{n}</p>
                <p className="font-mono text-[11px] text-muted">{ph}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 rounded-lg border border-dashed border-[rgba(201,164,106,0.7)] px-3 py-2.5 text-[13.5px] leading-relaxed text-[#7A5A1E]">
            No plan, job, invoice or payment attached to any of them.
          </p>
        </div>
      ) : (
        <>
          <p className="mt-3 px-2 text-[20px] font-medium tracking-tight text-foreground">Rosa Delgado</p>
          <ul className="mt-1">
            <Fact label="Phone" value="(561) 555-0142" doc="sheet" k="phone" {...fp} />
            {stage === 2 && <Fact label="Email" value="rdelgado.home@mail.com" doc="email" k="email" {...fp} />}
            <Fact label="Merged" value="from 3 rows" doc="sheet" k="merged" {...fp} />
          </ul>
          {stage === 1 ? (
            <p className="mt-4 rounded-lg border border-dashed border-line px-3 py-2.5 text-[13.5px] leading-relaxed text-muted">
              Her plan, job, invoice, payment and new request are organized, but still sitting in separate files.
            </p>
          ) : (
            <>
              <div className={group}>
                <p className={head}>Yearly plan</p>
                <ul>
                  <Fact label="Fee" value="$289 a year" doc="contract" k="fee" {...fp} />
                  <Fact label="Renews" value="Mar 4, 2027" doc="contract" k="renews" {...fp} />
                </ul>
              </div>
              <div className={group}>
                <p className={head}>Job 1042</p>
                <ul>
                  <Fact label="Work" value="AC condenser replacement" doc="invoice" k="job" {...fp} />
                  <Fact label="Invoiced" value="$4,860, due Apr 18" doc="invoice" k="amount" {...fp} />
                  <Fact label="Paid" value="Mar 21, in full" doc="payment" k="date" {...fp} />
                </ul>
              </div>
              <div className={group}>
                <p className={head}>Open request</p>
                <ul>
                  <Fact label="Issue" value="AC rattling, upstairs unit" doc="email" k="request" {...fp} />
                  <Fact label="Wants" value="Thursday morning" doc="email" k="wants" {...fp} />
                </ul>
              </div>
            </>
          )}
          <div className="mt-4 rounded-lg bg-[rgba(15,19,22,0.04)] px-3 py-2.5" aria-live="polite">
            {src && srcField ? (
              <p className="text-[13.5px] leading-relaxed text-foreground">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">Came from</span>
                <br />
                {src.kind} ({src.source.toLowerCase()}): <span className="font-mono text-[12.5px]">&ldquo;{srcField.quote}&rdquo;</span>
              </p>
            ) : (
              <p className="text-[13.5px] leading-relaxed text-muted">Click any fact to see the exact line it came from.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export function ReadinessCheck() {
  const [stage, setStage] = useState<Stage>(0);
  const [focus, setFocus] = useState<Focus>(null);
  const s = STAGES[stage];

  const go = (n: Stage) => {
    setStage(n);
    setFocus(null);
  };
  const next = () => go(stage === 2 ? 0 : ((stage + 1) as Stage));
  const onFocus = (doc: DocId, k: string) => {
    setFocus({ doc, k });
    if (typeof window === "undefined") return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = document.getElementById(`doc-${doc}`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) {
      el.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
    }
  };

  const nextBtn = (
    <button
      type="button"
      onClick={next}
      className={`min-h-[44px] rounded-md px-5 text-[15px] font-medium transition ${
        stage === 2
          ? "border border-line bg-white/80 text-muted hover:text-foreground"
          : "bg-accent text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] hover:opacity-90"
      }`}
    >
      {s.next}
    </button>
  );

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-3xl">
          <p className="eyebrow">From messy to ready to use</p>
          <h2 className="mt-3 text-3xl font-light tracking-tight text-foreground sm:text-5xl">
            One customer. Five places. <span className="text-accent">One clean record.</span>
          </h2>
          <p className="mt-4 text-lg text-muted">
            In this sample business, everything about one customer and one job is spread across an email, a PDF, a scan, a spreadsheet and a
            payment list. Step through what cleaning it up and organizing it looks like.
          </p>
        </div>

        <div className="glass-card mt-10 p-4 sm:p-6 lg:p-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
            Sample business <span aria-hidden="true">·</span> 30-person home services company
          </p>

          <div className="mt-4 grid gap-5 border-b border-line pb-5 lg:grid-cols-[1fr_360px] lg:items-end lg:gap-8">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <div role="group" aria-label="Steps" className="flex gap-0.5 rounded-full border border-line bg-white/70 p-1">
                  {STAGES.map((st, i) => (
                    <button
                      key={st.name}
                      type="button"
                      aria-pressed={stage === i}
                      onClick={() => go(i as Stage)}
                      className={`min-h-[40px] whitespace-nowrap rounded-full px-2.5 text-[14px] transition min-[380px]:px-3 sm:px-4 ${
                        stage === i ? "bg-foreground text-white" : "text-muted hover:text-foreground"
                      }`}
                    >
                      <span className="mr-1.5 font-mono text-[11px] opacity-70">{i + 1}</span>
                      {st.name}
                    </button>
                  ))}
                </div>
                <div className="hidden sm:block">{nextBtn}</div>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-foreground" aria-live="polite">
                {s.caption}
              </p>
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted">Records ready to use</span>
                <span className="text-[28px] font-medium tabular-nums tracking-tight" style={{ color: stage === 0 ? "#7A5A1E" : "#0B7A76" }}>
                  {s.pct}%
                </span>
              </div>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-[rgba(15,19,22,0.07)]"
                role="meter"
                aria-label="Records ready to use"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={s.pct}
              >
                <div
                  className="h-full rounded-full transition-[width,background-color] duration-700 ease-out motion-reduce:transition-none"
                  style={{ width: `${s.pct}%`, backgroundColor: STAGE_COLOR[stage] }}
                />
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{s.tally}</p>
            </div>
          </div>
          <div className="mt-4 sm:hidden">{nextBtn}</div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px] lg:gap-8">
            <div className="relative">
              <span
                aria-hidden="true"
                className={`absolute -right-4 top-4 bottom-4 hidden w-px origin-top bg-accent transition-transform duration-700 motion-reduce:transition-none lg:block ${
                  stage === 2 ? "scale-y-100" : "scale-y-0"
                }`}
              />
              <ul className="space-y-3">
                {DOCS.map((d) => (
                  <DocRow key={d.id} doc={d} stage={stage} focus={focus} onFocus={onFocus} />
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center gap-3 lg:hidden">
                {nextBtn}
                <span className="text-[13.5px] text-muted">Step {stage + 1} of 3</span>
              </div>
            </div>
            <div className="lg:sticky lg:top-6 lg:self-start">
              <RecordPanel stage={stage} focus={focus} onFocus={onFocus} />
            </div>
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-[19px] font-medium tracking-tight text-foreground">What this business can set up next</h3>
              <p className="text-[14px] text-muted">Each one waits on the step it depends on.</p>
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {PROJECTS.map((p) => {
                const ready = stage >= p.needs;
                return (
                  <li
                    key={p.name}
                    className={`flex flex-col rounded-xl border p-4 transition-colors duration-500 ${
                      ready ? "border-[rgba(11,122,118,0.4)] bg-accent-tint/35" : "border-line bg-white/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="min-w-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{p.service}</span>
                      <span
                        className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${
                          ready ? "bg-accent text-white" : "bg-[#f4ebdd] text-[#7A5A1E]"
                        }`}
                      >
                        {ready ? "Ready" : "Waiting"}
                      </span>
                    </div>
                    <p className="mt-2 text-[16px] font-medium tracking-tight text-foreground">{p.name}</p>
                    <p className="mt-1 flex-1 text-[13.5px] leading-relaxed text-muted">{p.does}</p>
                    {ready ? (
                      <Link href={p.href} className="mt-3 text-[13.5px] font-medium text-accent hover:underline">
                        See how it works →
                      </Link>
                    ) : (
                      <div className="mt-3">
                        <p className="text-[12.5px] leading-relaxed text-muted">Needs {p.waits}.</p>
                        <button
                          type="button"
                          onClick={() => go(p.needs)}
                          className="mt-1.5 min-h-[36px] text-left text-[13.5px] font-medium text-accent hover:underline"
                        >
                          Go to step {p.needs + 1}: {STAGES[p.needs].name} →
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <p className="mt-6 border-t border-line pt-4 text-[14px] leading-relaxed text-muted">{s.note}</p>
        </div>
      </div>
    </section>
  );
}

export default ReadinessCheck;
