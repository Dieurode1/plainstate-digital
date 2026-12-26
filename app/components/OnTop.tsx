const TRACKS = [
  {
    name: "Front office",
    body: "Sits on top of your existing phone system and calendar to answer after-hours calls, qualify leads and book appointments 24/7.",
    adds: ["Texts back missed callers", "Checks real-time availability", "Books using your exact scheduling rules"],
    stays: "Your phone system, numbers and calendar",
  },
  {
    name: "Back office",
    body: "Connects your bank, invoicing and spreadsheets to reconcile daily totals, flag cash dips and draft follow-ups automatically.",
    adds: ["Reads incoming invoices", "Matches them against bank deposits", "Queues polite payment reminders"],
    stays: "Your bank, accounting and invoicing tools",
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

      <ul className="mt-12 grid gap-10 md:grid-cols-2 md:gap-5">
        {TRACKS.map((t) => (
          <li key={t.name} className="flex flex-col">
            <div className="deep-card flex-1 p-6 sm:p-8">
              <p className="eyebrow">What our AI adds on top</p>
              <h3 className="mt-4 text-[28px] font-light tracking-tight">{t.name}</h3>
              <p className="mt-3 text-[16px] leading-relaxed text-muted">{t.body}</p>
              <ul className="mt-5 space-y-2.5 border-t border-line pt-5 text-[15px]">
                {t.adds.map((a) => (
                  <li key={a} className="flex items-center gap-3">
                    <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-live" />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
            <span aria-hidden="true" className="mx-auto flex h-9 flex-col items-center">
              <span className="w-px flex-1 bg-live" />
              <span className="h-2 w-2 rounded-full bg-live" />
            </span>
            <div className="mt-1 rounded-[10px] border border-line bg-white px-6 py-4 sm:px-8">
              <p className="eyebrow">What stays the same</p>
              <p className="mt-1.5 text-[16px]">{t.stays}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default OnTop;
