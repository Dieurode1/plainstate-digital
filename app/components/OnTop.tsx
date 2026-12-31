const TRACKS = [
  {
    name: "Front office",
    scope: "The work your customers see.",
    body: "Sits on top of your existing phone system and calendar to answer after-hours calls, qualify leads and book appointments 24/7.",
    adds: ["Texts back missed callers", "Checks real-time availability", "Books using your exact scheduling rules"],
  },
  {
    name: "Back office",
    scope: "The work they never see.",
    body: "Connects your schedule, supply orders and invoices to keep stock on track, catch price changes and draft reorders automatically.",
    adds: ["Reads incoming supplier invoices", "Checks them against what you ordered", "Flags supplies before they run low"],
  },
];

// Two tracks of AI, each sitting on top of what the business already has
export function OnTop() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-10 pt-16 md:pt-20">
      <p className="eyebrow">No software migration</p>
      <h2 className="mt-4 max-w-4xl text-3xl font-light leading-[1.1] tracking-[-0.03em] md:text-5xl">
        We layer AI into two parts of your business{" "}
        <span className="text-accent">without changing how your team works.</span>
      </h2>
      <p className="mt-6 max-w-3xl text-[18px] leading-relaxed text-muted">
        <span className="text-foreground">You only change what you want to change.</span> Here&apos;s what our AI can add on
        top.
      </p>

      <ul className="mt-12 grid gap-5 md:grid-cols-2">
        {TRACKS.map((t) => (
          <li key={t.name} className="deep-card p-6 sm:p-8">
            <h3 className="text-[28px] font-light tracking-tight">{t.name}</h3>
            <p className="mt-1 text-[18px] font-light text-accent">{t.scope}</p>
            <p className="mt-4 text-[16px] leading-relaxed text-muted">{t.body}</p>
            <p className="eyebrow mt-5 border-t border-line pt-5">A few examples</p>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {t.adds.map((a) => (
                <li key={a} className="flex items-center gap-3">
                  <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-live" />
                  {a}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default OnTop;
