import type { Metadata } from "next";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { NetworkField } from "../components/NetworkField";
import { site } from "../../lib/site";

export const metadata: Metadata = {
  title: "Privacy | Plainstate Digital",
  description: "What Plainstate Digital collects through this website, why, and what we do with it, in plain English.",
};

const UPDATED = "December 1, 2026";

const sections: { title: string; body: React.ReactNode }[] = [
  {
    title: "What we collect",
    body: (
      <>
        <p>
          When you fill out the form on our contact page, we get your name, your email and anything else you choose to
          add: your company, team size and what your business does. If you email us directly, we get your email address
          and whatever you write.
        </p>
        <p>
          Like almost every website, our hosting provider keeps basic technical logs, such as IP address, browser type
          and the pages visited, to keep the site running and secure. We don&apos;t use those logs to figure out who you
          are.
        </p>
      </>
    ),
  },
  {
    title: "What we don't collect",
    body: (
      <p>
        We don&apos;t use advertising or tracking cookies, and we don&apos;t run anything that follows you around the
        web.
      </p>
    ),
  },
  {
    title: "How we use it",
    body: (
      <p>
        To reply to you, set up and prepare your free review, and follow up about that conversation. We won&apos;t add you
        to a mailing list unless you ask us to.
      </p>
    ),
  },
  {
    title: "Who else sees it",
    body: (
      <p>
        The form reaches our inbox through an email delivery service, and the site runs on a hosting provider. They
        handle your information only to do those jobs. We don&apos;t sell, rent or trade it, and we don&apos;t share it
        with anyone else unless the law requires it.
      </p>
    ),
  },
  {
    title: "How long we keep it",
    body: (
      <p>
        As long as we need it to talk with you about working together. You can ask us to delete it at any time.
      </p>
    ),
  },
  {
    title: "Your choices",
    body: (
      <p>
        Email{" "}
        <a className="text-accent underline-offset-4 hover:underline" href={`mailto:${site.contactEmail}`}>
          {site.contactEmail}
        </a>{" "}
        to see what we have about you, correct it or have it deleted. We&apos;ll confirm by email when it&apos;s done.
      </p>
    ),
  },
  {
    title: "Do Not Track",
    body: (
      <p>
        Some browsers can send a &quot;Do Not Track&quot; signal. Since we don&apos;t track you across other sites, the
        site works the same either way.
      </p>
    ),
  },
  {
    title: "If you become a client",
    body: (
      <p>
        Your business data is covered by the agreement we sign with you, not this page. It stays in accounts set up in
        your name.
      </p>
    ),
  },
  {
    title: "Children",
    body: <p>This site is for business owners and isn&apos;t meant for children under 13. We don&apos;t knowingly collect their information.</p>,
  },
  {
    title: "Changes",
    body: <p>If we change this page, we&apos;ll update the date at the top.</p>,
  },
  {
    title: "Contact",
    body: (
      <p>
        {site.name}
        <br />
        <a className="text-accent underline-offset-4 hover:underline" href={`mailto:${site.contactEmail}`}>
          {site.contactEmail}
        </a>
        <br />
        2125 Biscayne Blvd, Ste 204 #27697, Miami, FL 33137
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-dvh">
      <SiteHeader />

      <section className="relative isolate mx-auto max-w-6xl px-6 pb-12 pt-16 sm:pt-24">
        <NetworkField />
        <p className="eyebrow">Privacy</p>
        <h1 className="mt-4 max-w-3xl text-[40px] font-light leading-[1.05] tracking-tight text-foreground sm:text-[56px]">
          Your information, <span className="text-accent">in plain English.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-muted">
          The short version: we only collect what you send us, we use it to reply, and we don&apos;t sell it.
        </p>
        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Last updated {UPDATED}</p>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-24">
        <div className="divide-y divide-line border-y border-line">
          {sections.map((s) => (
            <div key={s.title} className="grid gap-2 py-7 sm:grid-cols-[11rem_1fr] sm:gap-8">
              <h2 className="text-[17px] font-medium tracking-tight text-foreground">{s.title}</h2>
              <div className="space-y-3 text-[15px] leading-relaxed text-muted">{s.body}</div>
            </div>
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
