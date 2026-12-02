import Link from "next/link";

const columns = [
  {
    title: "Services",
    links: [
      { label: "AI business intelligence", href: "/services/ai-business-intelligence" },
      { label: "AI agents", href: "/services/ai-agents" },
      { label: "AI automation", href: "/services/ai-automation" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "How it works", href: "/how-it-works" },
      { label: "Free review", href: "/contact" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mx-auto max-w-6xl px-6 border-t border-line pb-10 pt-14">
      <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1.4fr]">
        <div>
          <p className="text-[15px] font-medium tracking-tight text-foreground">plainstate digital</p>
          <p className="mt-2 max-w-[260px] text-[14px] leading-relaxed text-muted">
            AI business intelligence for South Florida businesses.
          </p>
          <Link
            href="/contact"
            className="mt-5 inline-block text-[14px] font-medium text-accent transition hover:opacity-70"
          >
            See what AI can do for you <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-10 md:contents">
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="eyebrow">{col.title}</p>
              <ul className="mt-3 space-y-0.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="inline-block py-1.5 text-[14px] text-muted transition hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div>
          <p className="eyebrow">Contact</p>
          <ul className="mt-4 space-y-2.5 text-[14px] leading-relaxed text-muted">
            <li>
              <a href="mailto:dtassy@plainstatedigital.com" className="inline-block py-1 transition hover:text-foreground">
                dtassy@plainstatedigital.com
              </a>
            </li>
            <li>
              2125 Biscayne Blvd, Ste 204 #27697
              <br />
              Miami, FL 33137
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[11px] text-muted">© 2026 Plainstate Digital</p>
        <a
          href="#"
          className="inline-block py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted transition hover:text-foreground"
        >
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}

export default SiteFooter;
