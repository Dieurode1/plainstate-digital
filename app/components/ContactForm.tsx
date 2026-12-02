"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

const teams = ["Just me", "2–10", "11–50", "51+"];

const field =
  "w-full rounded-md border border-line bg-white px-3.5 py-2.5 text-[15px] text-foreground transition placeholder:text-[#9aa1a6] focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

function Chip({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full border px-3.5 py-2 text-left text-[13px] transition ${
        on ? "border-accent bg-accent text-white" : "border-line bg-white text-foreground hover:border-accent"
      }`}
    >
      {on ? "✓ " : ""}
      {label}
    </button>
  );
}

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [team, setTeam] = useState("");
  const [business, setBusiness] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  function validate() {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Add your name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = "Add an email we can reply to";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (!validate()) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, company, team, business, website }),
      });
      setStatus(res.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    const first = name.trim().split(" ")[0];
    return (
      <div className="glass-card p-8 sm:p-10" aria-live="polite">
        <p className="eyebrow flex items-center gap-2">
          <span className="live-dot h-1.5 w-1.5 rounded-full bg-live" aria-hidden="true" />
          Request received
        </p>
        <h2 className="mt-4 text-[32px] font-light leading-tight tracking-tight text-foreground">Got it, {first}.</h2>
        <p className="mt-4 text-[16px] leading-relaxed text-muted">
          We&apos;ll reply within one business day to set up a time. Keep an eye on{" "}
          <span className="text-foreground">{email.trim()}</span>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="glass-card space-y-6 p-6 sm:p-8">
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className="text-[14px] text-foreground">Name</span>
          <input
            className={`${field} mt-2`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            aria-invalid={!!errors.name}
          />
          {errors.name && <span className="mt-1.5 block text-[13px] text-[#a3412b]">{errors.name}</span>}
        </label>
        <label className="block">
          <span className="text-[14px] text-foreground">Email</span>
          <input
            type="email"
            className={`${field} mt-2`}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            aria-invalid={!!errors.email}
          />
          {errors.email && <span className="mt-1.5 block text-[13px] text-[#a3412b]">{errors.email}</span>}
        </label>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className="text-[14px] text-foreground">
            Company <span className="text-muted">(optional)</span>
          </span>
          <input className={`${field} mt-2`} value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" />
        </label>
        <fieldset>
          <legend className="text-[14px] text-foreground">
            Team size <span className="text-muted">(optional)</span>
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {teams.map((t) => (
              <Chip key={t} label={t} on={team === t} onClick={() => setTeam(team === t ? "" : t)} />
            ))}
          </div>
        </fieldset>
      </div>

      <label className="block">
        <span className="text-[14px] text-foreground">
          What does your business do? <span className="text-muted">(optional)</span>
        </span>
        <input
          className={`${field} mt-2`}
          value={business}
          onChange={(e) => setBusiness(e.target.value)}
          placeholder="Landscaping company in Wellington"
        />
      </label>


      <div className="flex flex-wrap items-center gap-4" aria-live="polite">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-block rounded-md bg-accent px-6 py-3 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:opacity-90 disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Book my free review"} <span aria-hidden="true" className="ml-1">→</span>
        </button>
        {status === "error" && (
          <p className="text-[14px] text-[#a3412b]">
            That didn&apos;t go through. Try again, or email{" "}
            <a className="underline" href="mailto:dtassy@plainstatedigital.com">
              dtassy@plainstatedigital.com
            </a>
            .
          </p>
        )}
      </div>

      <p className="text-[13px] text-muted">
        We only use this to reply to you.{" "}
        <Link href="/privacy" className="underline underline-offset-4 transition hover:text-foreground">
          Privacy
        </Link>
      </p>
    </form>
  );
}

export default ContactForm;
