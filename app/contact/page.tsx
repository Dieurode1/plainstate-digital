import type { Metadata } from "next";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { NetworkField } from "../components/NetworkField";
import { ContactForm } from "../components/ContactForm";

export const metadata: Metadata = {
  title: "Book a free AI review | Plainstate Digital",
  description:
    "Book a free 30-minute review. We'll look at how you run your numbers today and show you where AI fits.",
};

const steps = [
  { n: "01", title: "You send this.", body: "It takes about two minutes." },
  { n: "02", title: "We reply within one business day", body: "to find a time that works for you." },
  {
    n: "03",
    title: "A 30-minute call.",
    body: "Then a clear picture of where AI fits in your business: the decisions it can sharpen, the work it can take on, and what it's worth to you.",
  },
];

export default function ContactPage() {
  return (
    <main className="min-h-dvh">
      <SiteHeader />

      <section className="relative isolate mx-auto max-w-6xl px-6 pb-12 pt-16 sm:pt-24">
        <NetworkField />
        <p className="eyebrow">Free 30-minute review</p>
        <h1 className="mt-4 max-w-3xl text-[40px] font-light leading-[1.05] tracking-tight text-foreground sm:text-[60px]">
          See what AI can do for <span className="text-accent">your business.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-muted">
          Book a free 30-minute review. We&apos;ll look at how you run your numbers today and show you where AI
          fits. No prep needed.
        </p>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 pb-24 lg:grid-cols-[4fr_8fr]">
        <div>
          <p className="eyebrow">What happens next</p>
          <ol className="mt-6 space-y-6">
            {steps.map((s) => (
              <li key={s.n} className="flex gap-4">
                <span className="font-mono text-[13px] text-accent">{s.n}</span>
                <p className="text-[15px] leading-relaxed text-muted">
                  <span className="text-foreground">{s.title}</span> {s.body}
                </p>
              </li>
            ))}
          </ol>
          <p className="mt-10 text-[14px] text-muted">
            Prefer email?{" "}
            <a className="text-accent underline-offset-4 hover:underline" href="mailto:dtassy@plainstatedigital.com">
              dtassy@plainstatedigital.com
            </a>
          </p>
        </div>

        <ContactForm />
      </section>

      <SiteFooter />
    </main>
  );
}
