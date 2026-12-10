"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const buttonClass =
  "inline-block rounded-md bg-accent px-6 py-3 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:opacity-90";

const services = [
  { title: "Data cleanup", body: "Messy files and records, turned into clean, organized data.", href: "/services/data-cleanup" },
  { title: "Reporting and forecasting", body: "Answers, insights and forecasts from your own numbers.", href: "/services/reporting-and-forecasting" },
  { title: "Back-office support", body: "A team that works around the clock, so yours doesn't have to.", href: "/services/back-office-support" },
  { title: "Workflow automation", body: "Fewer mistakes, faster handoffs and numbers you can trust.", href: "/services/workflow-automation" },
];

const links = [
  { label: "How it works", href: "/how-it-works" },
  { label: "Contact", href: "/contact" },
];

const navLink = "text-[15px] text-muted transition hover:text-foreground";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [svc, setSvc] = useState(false);
  const ddRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ddRef.current && !ddRef.current.contains(e.target as Node)) setSvc(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSvc(false);
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const openNow = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setSvc(true);
  };
  const closeSoon = () => {
    closeTimer.current = setTimeout(() => setSvc(false), 150);
  };

  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
      <div className="relative flex w-full items-center justify-between gap-6">
        <Link href="/" aria-label="Plainstate Digital home" className="flex items-center gap-2.5">
          <span aria-hidden="true" className="brand-dot h-2 w-2 shrink-0 rounded-full bg-live" />
          <span className="text-[17px] font-medium leading-none tracking-tight text-foreground">plainstate</span>
          <span className="mt-0.5 font-mono text-[10.5px] uppercase leading-none tracking-[0.2em] text-muted">digital</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          <Link href="/" className={navLink}>
            Home
          </Link>
          <div ref={ddRef} className="relative" onMouseEnter={openNow} onMouseLeave={closeSoon}>
            <button
              type="button"
              aria-expanded={svc}
              aria-haspopup="true"
              onClick={() => setSvc((v) => !v)}
              className={`flex items-center gap-1.5 ${navLink}`}
            >
              Services
              <span aria-hidden="true" className={`text-[10px] transition-transform ${svc ? "rotate-180" : ""}`}>
                ▾
              </span>
            </button>
            <div
              className={`absolute left-1/2 top-full z-40 w-[320px] -translate-x-1/2 pt-3 transition duration-200 ${
                svc ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
              }`}
            >
              <div className="glass-card p-2">
                {services.map((s) => (
                  <Link
                    key={s.title}
                    href={s.href}
                    onClick={() => setSvc(false)}
                    className="block rounded-md px-3 py-2.5 transition hover:bg-accent-tint/40"
                  >
                    <span className="block text-[14px] font-medium text-foreground">{s.title}</span>
                    <span className="mt-0.5 block text-[13px] text-muted">{s.body}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          {links.map((l) => (
            <Link key={l.label} href={l.href} className={navLink}>
              {l.label}
            </Link>
          ))}
          <Link href="/contact" className={buttonClass}>Book a free review</Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="min-h-[44px] rounded-md border border-line bg-white/70 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-foreground md:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>

        {open && (
          <div id="mobile-menu" className="glass-card absolute inset-x-0 top-full z-30 mt-3 p-5 md:hidden">
            <Link href="/" onClick={() => setOpen(false)} className="mb-3 block border-b border-line pb-3 text-[16px] text-foreground">
              Home
            </Link>
            <p className="eyebrow">Services</p>
            <ul className="mt-2 space-y-1 border-b border-line pb-3">
              {services.map((s) => (
                <li key={s.title}>
                  <Link href={s.href} onClick={() => setOpen(false)} className="block py-2">
                    <span className="block text-[16px] text-foreground">{s.title}</span>
                    <span className="block text-[13px] text-muted">{s.body}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-2 space-y-1">
              {links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} onClick={() => setOpen(false)} className="block py-2 text-[16px] text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/contact" onClick={() => setOpen(false)} className={`${buttonClass} mt-4 w-full text-center`}>
              Book a free review
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

export default SiteHeader;
