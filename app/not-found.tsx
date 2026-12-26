import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
import { NetworkField } from "./components/NetworkField";

export const metadata: Metadata = {
  title: "Page not found | Plainstate Digital",
};

const links = [
  { title: "Home", body: "Start from the top.", href: "/" },
  { title: "Clean, organized records", body: "Customer details pulled out of emails, PDFs and spreadsheets.", href: "/services/data-cleanup" },
  { title: "Sales and cash forecasts", body: "A plain-English heads-up before a slow month hits.", href: "/services/business-intelligence" },
  { title: "24/7 calls and follow-ups", body: "After-hours calls answered on your existing line.", href: "/services/back-office-support" },
  { title: "Apps that talk to each other", body: "Update one, and the rest of your apps follow.", href: "/services/workflow-automation" },
  { title: "How it works", body: "From first call to your first win.", href: "/how-it-works" },
];

export default function NotFound() {
  return (
    <main className="min-h-dvh">
      <SiteHeader />

      <section className="relative isolate mx-auto max-w-6xl px-6 pb-12 pt-16 sm:pt-24">
        <NetworkField />
        <p className="eyebrow">404</p>
        <h1 className="mt-4 max-w-3xl text-[40px] font-light leading-[1.05] tracking-tight text-foreground sm:text-[60px]">
          We couldn&apos;t find <span className="text-accent">that page.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-muted">
          The link may be old or mistyped. Here&apos;s where most people head next.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="glass-card group block p-6 transition hover:border-accent">
              <span className="flex items-center justify-between text-[18px] font-medium tracking-tight text-foreground">
                {l.title}
                <span aria-hidden="true" className="text-accent transition group-hover:translate-x-1">
                  →
                </span>
              </span>
              <span className="mt-2 block text-[15px] leading-relaxed text-muted">{l.body}</span>
            </Link>
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
