import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="text-[15px] font-medium tracking-tight">
          plainstate digital
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-muted md:flex">
          <Link href="/services" className="transition hover:text-foreground">
            Services
          </Link>
          <Link href="/how-it-works" className="transition hover:text-foreground">
            How it works
          </Link>
          <Link href="/contact" className="transition hover:text-foreground">
            Contact
          </Link>
        </nav>
        <Link
          href="/contact"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:opacity-90"
        >
          Book a free review
        </Link>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-10 md:grid-cols-[1.15fr_1fr] md:pt-20">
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
            <Link
              href="/contact"
              className="inline-block rounded-md bg-accent px-6 py-3 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:opacity-90"
            >
              Book a free AI insights review
            </Link>
            <p className="mt-3 text-sm text-muted">Free · 30 minutes · No pitch</p>
          </div>
        </div>

        <div className="flex min-h-[420px] items-end rounded-b-xl rounded-t-[200px] bg-accent-tint p-6">
          <div className="glass-card w-full p-5">
            <p className="eyebrow mb-2">AI analyst · This week</p>
            <p className="text-sm text-muted">Revenue, Boca location</p>
            <p className="my-1 text-4xl font-light text-accent">−12%</p>
            <p className="text-sm leading-relaxed text-muted">
              Two repeat customers haven&apos;t ordered in three weeks. Worth a
              call before month end.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
