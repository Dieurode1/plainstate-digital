import Link from "next/link";
import CostCalculator from "./components/CostCalculator";
import HeroVisual from "./components/HeroVisual";
import { SiteHeader } from "./components/SiteHeader";
import AskDemo from "./components/AskDemo";
import Reveal from "./components/Reveal";

const checklist = [
  "Your numbers live in five different places and nobody fully trusts the totals.",
  "Someone spends hours every week pulling reports together by hand.",
  "You find out about problems after they've already cost you money.",
  "Simple questions about your business take days to answer.",
  "Your team types the same information into more than one system.",
  "You want to use AI but aren't sure where it would actually help.",
];

const services = [
  {
    n: "01",
    title: "AI business intelligence",
    body: "Ask questions about your business in plain English. Get reports that build themselves and alerts when something changes.",
    href: "/services/ai-business-intelligence",
  },
  {
    n: "02",
    title: "AI agents",
    body: "Agents that watch your numbers, dig into the why, and send you a short summary of what matters.",
    href: "/services/ai-agents",
  },
  {
    n: "03",
    title: "AI automation",
    body: "Workflows that pull data from the systems you already use, so your numbers are always current.",
    href: "/services/ai-automation",
  },
];

const reviewItems = [
  {
    title: "Where your numbers live today",
    body: "A simple map of your systems and how reports get made right now.",
  },
  {
    title: "The questions AI could answer for you",
    body: "The handful of questions about your business you'd want answered every week.",
  },
  {
    title: "What's worth automating",
    body: "The manual tasks worth handing off, with a rough estimate of hours saved.",
  },
];

const steps = [
  {
    n: "01",
    title: "Review",
    body: "A free 30-minute call to learn how you run things and where your numbers come from.",
  },
  {
    n: "02",
    title: "Plan",
    body: "A short written plan: what we'd build, what it would answer, and a clear quote.",
  },
  {
    n: "03",
    title: "Build",
    body: "We connect your systems, get the data right, and set up your AI tools.",
  },
  {
    n: "04",
    title: "Support",
    body: "We run it, keep an eye on it, and adjust as your business changes.",
  },
];

const faqs = [
  {
    q: "What does AI business intelligence actually mean?",
    a: "It means your numbers come to you. Instead of digging through reports, you get plain-English answers, weekly summaries, and alerts when something changes.",
  },
  {
    q: "Do we need clean data before we start?",
    a: "No. Connecting your systems and cleaning up the data is part of the work, and we handle it.",
  },
  {
    q: "Will we have to switch software?",
    a: "Usually not. We work with the tools you already use and connect them together.",
  },
  {
    q: "Who owns our data?",
    a: "You do. The data and the accounts are yours. We build, run, and maintain the AI tools that sit on top of it.",
  },
  {
    q: "What does it cost?",
    a: "It depends on what you need. After the free review you get a written plan with a clear quote, and you decide from there.",
  },
  {
    q: "Is the review really free?",
    a: "Yes. It's thirty minutes, and if there's nothing worth building, we'll tell you.",
  },
];

const buttonClass =
  "inline-block rounded-md bg-accent px-6 py-3 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:opacity-90";

function ReviewButton() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <Link href="/contact" className={buttonClass}>
        See what AI can do for you{" "}
        <span aria-hidden="true" className="ml-1">
          →
        </span>
      </Link>
      <span className="eyebrow flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        Free 30-minute review
      </span>
    </div>
  );
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-12 max-w-2xl">
      <p className="eyebrow mb-4">{eyebrow}</p>
      <h2 className="text-3xl font-light leading-[1.1] tracking-[-0.03em] md:text-5xl">
        {title}
      </h2>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-dvh">
      <SiteHeader />

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-24 pt-10 md:grid-cols-[1.15fr_1fr] md:pt-20">
        <div>
          <p className="eyebrow mb-5">AI business intelligence · South Florida</p>
          <h1 className="text-4xl font-light leading-[1.05] tracking-[-0.03em] md:text-6xl">
            Know what&apos;s happening in your business,{" "}
            <span className="text-accent">without digging.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            We set up AI that watches your numbers, explains what changed, and
            tells you what needs your attention.
          </p>
          <div className="mt-8">
            <ReviewButton />
          </div>
        </div>
        <HeroVisual />
      </section>

      <Reveal>
        <section className="mx-auto max-w-6xl px-6 py-24">
          <SectionHeading
            eyebrow="Ask your business"
            title="Questions you'd normally wait days to answer."
          />
          <AskDemo />
        </section>
      </Reveal>

      <Reveal>
        <section className="mx-auto max-w-6xl px-6 py-24">
          <div className="grid gap-12 md:grid-cols-[1fr_1.3fr]">
            <div>
              <p className="eyebrow mb-4">Sound familiar?</p>
              <h2 className="text-3xl font-light leading-[1.1] tracking-[-0.03em] md:text-5xl">
                This is for you if…
              </h2>
            </div>
            <ul className="space-y-3">
              {checklist.map((item) => (
                <li key={item} className="glass-card flex items-start gap-4 p-5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section id="services" className="mx-auto max-w-6xl px-6 py-24">
          <SectionHeading eyebrow="What we do" title="AI that turns your numbers into answers." />
          <div className="grid gap-4 md:grid-cols-3">
            {services.map((s) => (
              <div key={s.n} className="glass-card flex flex-col p-7">
                <span className="font-mono text-xs text-accent">{s.n}</span>
                <h3 className="mt-4 text-xl font-normal">{s.title}</h3>
                <p className="mt-3 flex-1 leading-relaxed text-muted">{s.body}</p>
                <Link href={s.href} className="mt-6 text-sm font-medium text-accent hover:underline">
                  Learn more →
                </Link>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="mx-auto max-w-6xl px-6 py-24">
          <SectionHeading
            eyebrow="The free AI insights review"
            title="Thirty minutes. Three things you walk away with."
          />
          <div className="grid gap-4 md:grid-cols-3">
            {reviewItems.map((item, i) => (
              <div key={item.title} className="glass-card p-7">
                <span className="font-mono text-xs text-accent">0{i + 1}</span>
                <h3 className="mt-4 text-xl font-normal">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{item.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10">
            <ReviewButton />
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="mx-auto max-w-6xl px-6 py-24">
          <SectionHeading eyebrow="Quick math" title="What's manual reporting costing you?" />
          <CostCalculator />
        </section>
      </Reveal>

      <Reveal>
        <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-24">
          <SectionHeading eyebrow="How it works" title="From first call to answers on autopilot." />
          <div className="grid gap-8 md:grid-cols-4">
            {steps.map((s) => (
              <div key={s.n} className="border-t border-line pt-6">
                <span className="font-mono text-xs text-accent">{s.n}</span>
                <h3 className="mt-3 text-xl font-normal">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{s.body}</p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="mx-auto max-w-6xl px-6 py-24">
          <div className="grid gap-12 md:grid-cols-[1fr_1.3fr]">
            <div>
              <p className="eyebrow mb-4">Questions</p>
              <h2 className="text-3xl font-light leading-[1.1] tracking-[-0.03em] md:text-5xl">
                Straight answers.
              </h2>
            </div>
            <div className="space-y-3">
              {faqs.map((f) => (
                <details key={f.q} className="glass-card group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-normal [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span className="text-xl text-accent transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="mx-auto max-w-6xl px-6 py-24">
          <div className="glass-card px-8 py-16 text-center md:px-16">
            <p className="eyebrow mb-5">Start here</p>
            <h2 className="mx-auto max-w-3xl text-3xl font-light leading-[1.1] tracking-[-0.03em] md:text-5xl">
              See what your numbers have been trying to tell you.
            </h2>
            <div className="mt-10 flex justify-center">
              <ReviewButton />
            </div>
          </div>
        </section>
      </Reveal>

      <footer className="mx-auto max-w-6xl border-t border-line px-6 py-12 text-sm text-muted">
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          <div>
            <p className="font-medium text-foreground">plainstate digital</p>
            <p className="mt-2 max-w-xs">AI business intelligence for South Florida businesses.</p>
          </div>
          <div className="space-y-1">
            <p>2125 Biscayne Blvd, Ste 204 #27697</p>
            <p>Miami, FL 33137</p>
          </div>
          <div className="space-y-1">
            <p>
              <a href="mailto:dtassy@plainstatedigital.com" className="hover:text-foreground">
                dtassy@plainstatedigital.com
              </a>
            </p>
            <p>
            </p>
          </div>
        </div>
        <p className="mt-10 text-xs">© 2026 Plainstate Digital</p>
      </footer>
    </main>
  );
}
