import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { NetworkField } from "../components/NetworkField";
import { Reveal } from "../components/Reveal";

export const metadata: Metadata = {
  title: "How it works | Plainstate Digital",
  description:
    "From a free 30-minute review to your first win, working in your business. We start with one problem worth solving, get it working, then build from there.",
};

const steps = [
  {
    n: "01",
    when: "30 minutes · free",
    title: "A free review",
    body: "You walk us through how you run things today. No prep, no slides.",
  },
  {
    n: "02",
    when: "About two weeks",
    title: "A clear picture of where you stand",
    body: "A cleanup check: we look at your systems, your files and how work really gets done, then show you what's messy, what it blocks and what to clean up first.",
  },
  {
    n: "03",
    when: "You decide",
    title: "A plan you can say yes to",
    body: "What we'd start with, which tools we'd use, how long it takes and what it costs, all in writing. Nothing starts until you agree.",
  },
  {
    n: "04",
    when: "We set it up",
    title: "Your first win, up and running",
    body: "Connected to the systems you already use and tested on your real work. You see it working before anything else gets added.",
  },
  {
    n: "05",
    when: "Ongoing",
    title: "We run it and keep it running",
    body: "We watch it, fix what breaks and keep it current as your business changes.",
  },
  {
    n: "06",
    when: "When you're ready",
    title: "Then we build on it",
    body: "Each new piece connects to what's already working, so it gets more useful over time.",
  },
];

const bring = [
  "Access to the systems you already use",
  "Someone who knows how things really run",
  "The final say",
];

const handle = [
  "Choosing and setting up the tools",
  "Connecting your systems",
  "Running and maintaining it",
  "A trail of everything it does",
];

const faqs = [
  {
    q: "Do I need to be technical?",
    a: "No. If you can explain how your business runs, that's all we need from you.",
  },
  {
    q: "Do I have to replace any of my software?",
    a: "No. We work with the systems you already have.",
  },
  {
    q: "How long until something is working?",
    a: "It depends on the first win. You'll see the timeline in your plan before anything starts.",
  },
  {
    q: "What does it cost?",
    a: "Every business is different, so the price comes in your plan, in writing, before anything starts.",
  },
  {
    q: "What if this isn't a fit for us?",
    a: "We'll tell you on the call. The review is free either way.",
  },
];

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

function Check() {
  return (
    <span
      aria-hidden="true"
      className="mt-[3px] inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-tint text-[11px] text-accent"
    >
      ✓
    </span>
  );
}

export default function HowItWorksPage() {
  return (
    <main className="min-h-dvh">
      <SiteHeader />

      <section className="relative isolate mx-auto max-w-6xl px-6 pb-20 pt-16 sm:pt-24">
        <NetworkField />
        <p className="eyebrow">How it works</p>
        <h1 className="mt-4 max-w-4xl text-[40px] font-light leading-[1.05] tracking-tight text-foreground sm:text-[60px]">
          From first call to <span className="text-accent">your first win.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-muted">
          No big project to sign up for. We start with one problem worth solving, get it working, then build from
          there.
        </p>
        <div className="mt-10">
          <ReviewButton />
        </div>
      </section>

      <Reveal>
        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-10 lg:grid-cols-[4fr_8fr] lg:gap-16">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <p className="eyebrow">Step by step</p>
              <h2 className="mt-4 text-[32px] font-light leading-[1.1] tracking-tight text-foreground sm:text-[40px]">
                What happens, <span className="text-accent">in order.</span>
              </h2>
              <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted">
                The first two steps cost you nothing but a phone call. Everything after that is in writing before it
                starts.
              </p>
            </div>

            <ol className="relative">
              <span
                aria-hidden="true"
                className="absolute bottom-6 left-[19px] top-6 w-px bg-gradient-to-b from-live via-line to-line"
              />
              {steps.map((s, i) => (
                <li key={s.n} className="relative flex gap-5 pb-10 last:pb-0 sm:gap-7">
                  <span
                    className={`relative z-10 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border font-mono text-[13px] ${
                      i < 2
                        ? "border-live bg-accent-tint text-accent"
                        : "border-line bg-white text-foreground"
                    }`}
                  >
                    {s.n}
                  </span>
                  <div className="pt-1.5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">{s.when}</p>
                    <h3 className="mt-1.5 text-[22px] font-light tracking-tight text-foreground">{s.title}</h3>
                    <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="mx-auto max-w-6xl px-6 py-16">
          <p className="eyebrow">Who does what</p>
          <h2 className="mt-4 max-w-3xl text-[32px] font-light leading-[1.1] tracking-tight text-foreground sm:text-[40px]">
            You run your business. <span className="text-accent">We handle the AI.</span>
          </h2>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <div className="glass-card p-6 sm:p-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">What you bring</p>
              <ul className="mt-5 space-y-3">
                {bring.map((b) => (
                  <li key={b} className="flex gap-3 text-[16px] text-foreground">
                    <Check />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <div className="deep-card relative isolate overflow-hidden p-6 sm:p-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">What we handle</p>
              <ul className="mt-5 space-y-3">
                {handle.map((h) => (
                  <li key={h} className="flex gap-3 text-[16px]">
                    <Check />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-6 flex items-center gap-2 text-[15px] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Your data stays yours.
          </p>
        </section>
      </Reveal>

      <Reveal>
        <section className="mx-auto max-w-4xl px-6 py-16">
          <p className="eyebrow">Questions</p>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[17px] text-foreground [&::-webkit-details-marker]:hidden">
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
