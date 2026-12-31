import Link from "next/link";
import CostCalculator from "./components/CostCalculator";
import HeroVisual from "./components/HeroVisual";
import { AgentApprove } from "./components/AgentApprove";
import { AskBusiness } from "./components/AskBusiness";
import { BusinessToday } from "./components/BusinessToday";
import { OnTop } from "./components/OnTop";
import { ItNotices } from "./components/ItNotices";
import { NetworkField } from "./components/NetworkField";
import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";
import Reveal from "./components/Reveal";
import { UnderTheHood } from "./components/UnderTheHood";

const homeHood = {
  title: "Behind all of it, AI that reads, checks and learns.",
  intro: "It runs in the background of the apps you already use. Here's what it's doing.",
  points: [
    { title: "Reads what people used to retype", body: "Emails, PDFs, invoices and spreadsheets get read and turned into organized records, so nobody copies numbers from one screen to another." },
    { title: "Checks the numbers every day", body: "It matches records across your apps, spots what's off and forecasts what's coming from the recent pace." },
    { title: "Gets sharper as your team uses it", body: "When someone fixes a match or a label, that fix is saved as a rule, so the same mistake doesn't come back." },
  ],
};
const checklist = [
  "Calls go to voicemail when you're busy or closed.",
  "You're making big calls on instinct because the real numbers take too long to get.",
  "You're never quite sure how much cash you'll have a few weeks from now.",
  "Late payments and slow months catch you by surprise.",
  "Someone loses hours every week pulling reports together or chasing follow-ups.",
  "You've tried new tools before, and they turned into one more thing to manage.",
];

const services = [
  {
    n: "01",
    title: <>24/7 calls and <span className="whitespace-nowrap">follow-ups</span></>,
    body: "Answers after-hours calls on your existing line, books appointments and chases unsigned paperwork.",
    href: "/services/back-office-support",
  },
  {
    n: "02",
    title: "Phones and internet",
    body: "We compare the phone and internet providers at your address, show you what each one costs and handle the switch if you decide to make one.",
    href: "/contact",
  },
  {
    n: "03",
    title: "Clean, organized records",
    body: "Pulls customer details out of emails, PDFs and spreadsheets, merges the duplicates and puts them in the CRM you already use.",
    href: "/services/data-cleanup",
  },
  {
    n: "04",
    title: "Sales and cash forecasts",
    body: "Reads your sales, invoicing and accounting apps and sends you a plain-English heads-up before a slow month hits.",
    href: "/services/business-intelligence",
  },
  {
    n: "05",
    title: "Apps that talk to each other",
    body: "Connects the tools you already pay for, so a closed deal or completed job updates the rest of your apps.",
    href: "/services/workflow-automation",
  },
];

const steps = [
  { n: "01", title: "Review", body: "A free 30-minute call about how you run your business today. Afterward you get a one-page scorecard with what to keep, what to fix and what's worth comparing." },
  { n: "02", title: "Compare", body: "We put the options that fit side by side, prices included, and tell you which one we'd pick and why. You see the full cost and the schedule before any work begins." },
  { n: "03", title: "Set up", body: "We work with the provider to get it running and test it with you before it goes live." },
  { n: "04", title: "Stay on", body: "When something breaks, you call us and we deal with the provider." },
];

const faqs = [
  { q: "What does a technology advisory firm do?", a: "We help you choose things like AI, phones and internet when you don't have an IT person to do it. We compare the options, tell you what we'd pick, get it set up and stay on afterward." },
  { q: "Do I have to switch anything?", a: "No. If what you have works and the price is fair, we'll tell you to keep it." },
  { q: "Do you build the AI yourselves?", a: "Only when we need to. If a good tool already does the job, we set that up. If nothing fits, we build the missing piece." },
  { q: "Is my data safe? Who can see it?", a: "Your data stays yours. On our side, only the small team that runs your systems can get in, and you'll know which tools handle your data before anything starts." },
  { q: "How is this different from the AI chatbots I already use?", a: "Those know the internet. This is set up around your business: your numbers, your customers and your rules." },
  { q: "Do I need to be technical?", a: "No. If you can ask a question in an email, you can use it. Setup and upkeep are on us." },
  { q: "Will it work with the software I already use?", a: "Usually, yes. Most accounting, sales and payment tools can be connected, and we'll check yours on the review call." },
  { q: "What if our data is a mess?", a: "That's normal, and it's where we start. We clean up and organize what you have first, so everything after that works from records you can trust." },
  { q: "What does it cost?", a: "It depends on what you need. You'll see our price and the cost of any tools in writing before anything starts." },
  { q: "Do you get paid by the companies you recommend?", a: "By some of them, yes. We'll always tell you which ones before you decide." },
  { q: "Who fixes it if something breaks?", a: "We do. We keep an eye on everything we set up. If the problem is with one of the tools, we call them so you don't have to." },
  { q: "Is the review really free?", a: "Yes. It's thirty minutes, and if you don't need us, we'll say so." },
  { q: "What if it gets something wrong?", a: "Anything outside the limits you set comes to you first. If something looks off, tell us and we'll fix it." },
  { q: "Will this replace anyone on my team?", a: "No. It takes the repetitive work off their plate so they can spend more time on customers and growing the business." },
];

const buttonClass =
  "inline-block rounded-md bg-accent px-6 py-3 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:opacity-90";

function ReviewButton() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <Link href="/contact" className={buttonClass}>
        Book your free review{" "}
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

      <section className="relative isolate mx-auto grid max-w-6xl items-center gap-12 px-6 pb-24 pt-10 md:grid-cols-[1.15fr_1fr] md:pt-20">
        <NetworkField />
        <div>
          <p className="eyebrow mb-5">AI, phones and internet</p>
          <h1 className="text-4xl font-light leading-[1.05] tracking-[-0.03em] md:text-6xl">
            Technology advisory for businesses{" "}
            <span className="text-accent">without an IT department.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            We compare AI, phone and internet providers for you, get you set up and stay on after you sign. If something you have already works, keep it.
          </p>
          <div className="mt-8">
            <ReviewButton />
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-[14.5px] text-foreground">
            {["Keep what already works", "We handle the setup", "We call the provider when something breaks"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span aria-hidden="true" className="inline-flex h-[18px] w-[18px] items-center justify-center rounded-full bg-accent-tint text-[10px] text-accent">✓</span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <HeroVisual />
      </section>

      <OnTop />

      <BusinessToday />

      <ItNotices />

      <div className="deep-band relative isolate left-1/2 w-screen -translate-x-1/2 py-10">
        <NetworkField tone="deep" />
        <AskBusiness />
      </div>

      <AgentApprove />

      <CostCalculator />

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
          <SectionHeading eyebrow="What we do" title="Five ways we take work off your plate." />
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-muted">Not another dashboard to check. Built on your own numbers, around how you run your business.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {services.map((s) => (
              <div key={s.n} className={`glass-card flex flex-col p-7 ${Number(s.n) <= 2 ? "lg:col-span-3" : "lg:col-span-2"} last:sm:max-lg:col-span-2`}>
                <span className="font-mono text-xs text-accent">{s.n}</span>
                <h3 className="mt-4 text-xl font-normal">{s.title}</h3>
                <p className="mt-3 flex-1 leading-relaxed text-muted">{s.body}</p>
                <Link href={s.href} className="mt-6 text-sm font-medium text-accent hover:underline">
                  {s.href === "/contact" ? "Ask about yours →" : "Learn more →"}
                </Link>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      <UnderTheHood hood={homeHood} />

      <Reveal>
        <section className="mx-auto max-w-6xl px-6 py-24">
          <div className="glass-card grid gap-6 p-8 sm:p-10 md:grid-cols-[1fr_1.2fr] md:items-center">
            <div>
              <p className="eyebrow">Ownership</p>
              <h2 className="mt-3 text-3xl font-light tracking-tight sm:text-4xl">
                You own your data.
              </h2>
            </div>
            <p className="text-[17px] leading-relaxed text-muted">
              Every file and record stays yours. If we ever part ways, it goes with you.
            </p>
          </div>
        </section>
      </Reveal>

      <div className="relative left-1/2 w-screen -translate-x-1/2 bg-sand py-4">
        <Reveal>
        <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-24">
          <SectionHeading eyebrow="How it works" title="Four steps, starting with a free call." />
          <div className="grid gap-8 md:grid-cols-4">
            {steps.map((s) => (
              <div key={s.n} className="border-t border-line pt-6">
                <span className="font-mono text-xs text-accent">{s.n}</span>
                <h3 className="mt-3 text-xl font-normal">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{s.body}</p>
              </div>
            ))}
          </div>
          <Link href="/how-it-works" className="mt-10 inline-block text-sm font-medium text-accent hover:underline">
            See the full process →
          </Link>
        </section>
      </Reveal>
      </div>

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
          <div className="relative isolate overflow-hidden deep-card px-8 py-16 text-center md:px-16">
          <NetworkField tone="deep" contained />
            <p className="eyebrow mb-5">Start here</p>
            <h2 className="mx-auto max-w-3xl text-3xl font-light leading-[1.1] tracking-[-0.03em] md:text-5xl">
              Let&apos;s see what AI could do for your business.
            </h2>
          <p className="mt-4 text-[17px] leading-relaxed text-muted">Thirty minutes. A clear picture of where we&apos;d help most.</p>
            <div className="mt-10 flex justify-center">
              <ReviewButton />
            </div>
          </div>
        </section>
      </Reveal>

      <SiteFooter />
    </main>
  );
}
