import Link from "next/link";
import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { NetworkField } from "./NetworkField";
import { Reveal } from "./Reveal";
import { UnderTheHood, type Hood } from "./UnderTheHood";

type Item = { title: string; body: string };
type Day = { day: string; time: string; title: string; body: string };
type Faq = { q: string; a: ReactNode };

export type ServiceContent = {
  eyebrow: string;
  title: string;
  titleAccent: string;
  intro: string;
  outcomes: Item[];
  weekTitle?: string;
  weekEyebrow?: string;
  weekLabel?: string;
  deliverablesTitle?: string;
  deliverablesIntro?: string;
  deliverablesLabel?: string;
  deliverables?: Item[];
  week?: Day[];
  trustTitle: string;
  trust: Item[];
  starts: Item[];
  faqs: Faq[];
  story?: ReactNode;
  hood?: Hood;
};

const buttonClass =
  "inline-block rounded-md bg-accent px-6 py-3 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:opacity-90";

function ReviewButton() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <Link href="/contact" className={buttonClass}>
        Book your free review <span aria-hidden="true" className="ml-1">→</span>
      </Link>
      <span className="eyebrow flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        Free 30-minute review
      </span>
    </div>
  );
}

export function ServicePage({ c }: { c: ServiceContent }) {
  return (
    <main className="min-h-dvh">
      <SiteHeader />

      <section className="relative isolate mx-auto max-w-6xl px-6 pb-20 pt-16 sm:pt-24">
        <NetworkField />
        <p className="eyebrow">{c.eyebrow}</p>
        <h1 className="mt-4 max-w-4xl text-[40px] font-light leading-[1.05] tracking-tight text-foreground sm:text-[60px]">
          {c.title} <span className="text-accent">{c.titleAccent}</span>
        </h1>
        <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-muted">{c.intro}</p>
        <div className="mt-10">
          <ReviewButton />
        </div>
      </section>

      <Reveal>
        <section className="mx-auto max-w-6xl px-6 py-16">
          <p className="eyebrow">What it does for you</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {c.outcomes.map((o, i) => (
              <div key={o.title} className="glass-card p-6 sm:p-7">
                <span className="font-mono text-[13px] text-accent">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-[22px] font-light tracking-tight text-foreground">{o.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{o.body}</p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {c.story}

      {c.hood && <UnderTheHood hood={c.hood} />}

      {c.week && c.week.length > 0 && (
        <Reveal>
          <section className="mx-auto max-w-6xl px-6 py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">{c.weekEyebrow ?? "What a week looks like"}</p>
                <h2 className="mt-4 text-[32px] font-light leading-[1.1] tracking-tight text-foreground sm:text-[40px]">
                  {c.weekTitle}
                </h2>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">{c.weekLabel ?? "Sample week"}</p>
            </div>
            <ol className="relative mt-10 grid gap-6 md:grid-cols-4 md:gap-5">
              <span aria-hidden="true" className="absolute left-[7px] top-2 bottom-2 w-px bg-line md:left-0 md:right-0 md:top-[7px] md:bottom-auto md:h-px md:w-auto" />
              {c.week.map((d) => (
                <li key={d.day + d.title} className="relative pl-8 md:pl-0 md:pt-8">
                  <span aria-hidden="true" className="absolute left-0 top-1 h-[15px] w-[15px] rounded-full border-2 border-white bg-live shadow-[0_0_0_1px_var(--line)] md:top-0" />
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                    {d.day} · {d.time}
                  </p>
                  <h3 className="mt-2 text-[17px] font-medium tracking-tight text-foreground">{d.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{d.body}</p>
                </li>
              ))}
            </ol>
          </section>
        </Reveal>
      )}

      {c.deliverables && (
        <Reveal>
          <section className="mx-auto max-w-6xl px-6 py-16">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-14">
              <div>
                <p className="eyebrow">What you get</p>
                <h2 className="mt-4 text-[32px] font-light leading-[1.1] tracking-tight text-foreground sm:text-[40px]">
                  {c.deliverablesTitle}
                </h2>
                {c.deliverablesIntro && <p className="mt-4 max-w-md text-[17px] leading-relaxed text-muted">{c.deliverablesIntro}</p>}
              </div>
              <div className="glass-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-line px-6 py-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">{c.deliverablesLabel ?? "Your report"}</p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">{c.deliverables.length} parts</p>
                </div>
                <ol className="divide-y divide-line">
                  {c.deliverables.map((d, i) => (
                    <li key={d.title} className="flex gap-4 px-6 py-5">
                      <span className="mt-0.5 font-mono text-[13px] text-accent">{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <h3 className="text-[17px] font-medium tracking-tight text-foreground">{d.title}</h3>
                        <p className="mt-1 text-[15px] leading-relaxed text-muted">{d.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>
        </Reveal>
      )}

      <Reveal>
        <section className="mx-auto max-w-6xl px-6 py-16">
          <p className="eyebrow">Why you can trust it</p>
          <h2 className="mt-4 max-w-3xl text-[32px] font-light leading-[1.1] tracking-tight text-foreground sm:text-[40px]">
            {c.trustTitle}
          </h2>
          <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {c.trust.map((t) => (
              <div key={t.title} className="border-t border-line pt-5">
                <h3 className="text-[17px] font-medium tracking-tight text-foreground">{t.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{t.body}</p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="mx-auto max-w-6xl px-6 py-16">
          <p className="eyebrow">Where most businesses start</p>
          <h2 className="mt-4 text-[32px] font-light leading-[1.1] tracking-tight text-foreground sm:text-[40px]">
            We start with your biggest win. <span className="text-accent">Then we build on it.</span>
          </h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {c.starts.map((s) => (
              <div key={s.title} className="glass-card p-6">
                <h3 className="text-[18px] font-medium tracking-tight text-foreground">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.body}</p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="mx-auto max-w-4xl px-6 py-16">
          <p className="eyebrow">Questions</p>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {c.faqs.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[17px] text-foreground">
                  {f.q}
                  <span className="font-mono text-[20px] text-accent transition group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="mx-auto max-w-6xl px-6 pb-24 pt-8">
          <div className="deep-card relative isolate overflow-hidden px-8 py-14 sm:px-14">
            <NetworkField tone="deep" contained />
            <p className="eyebrow">Start here</p>
            <h2 className="mt-4 max-w-3xl text-[32px] font-light leading-[1.1] tracking-tight sm:text-[44px]">
              See what your numbers have been trying to tell you.
            </h2>
            <p className="mt-4 text-[17px] leading-relaxed text-muted">
              Thirty minutes. A clear picture of where we&apos;d help most.
            </p>
            <div className="mt-8">
              <ReviewButton />
            </div>
          </div>
        </section>
      </Reveal>

      <SiteFooter />
    </main>
  );
}

export default ServicePage;
