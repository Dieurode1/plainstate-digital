"use client";

import Link from "next/link";
import { useState } from "react";

const buttonClass =
  "inline-block rounded-md bg-accent px-6 py-3 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:opacity-90";

const navLinks = [{"href": "/#services", "label": "Services"}, {"href": "/#how-it-works", "label": "How it works"}, {"href": "/contact", "label": "Contact"}];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
      <div className="relative flex w-full items-center justify-between gap-6">
        <Link href="/" className="text-[15px] font-medium tracking-tight">
          plainstate digital
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <Link href="/#services" className="transition hover:text-foreground">
            Services
          </Link>
          <Link href="/#how-it-works" className="transition hover:text-foreground">
            How it works
          </Link>
          <Link href="/contact" className="transition hover:text-foreground">
            Contact
          </Link>
          <Link
          href="/contact"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:opacity-90"
        >
          Book a free review
        </Link>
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
            <ul className="space-y-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block py-2 text-[16px] text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className={`${buttonClass} mt-4 w-full text-center`}
            >
              Book a free review
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

export default SiteHeader;
