"use client";

import { useEffect, useRef, useState } from "react";

const qa = [
  {
    q: "Which customers are slipping?",
    a: "Three accounts that usually order every two weeks have gone quiet for a month. Together they made up about 9% of last quarter's revenue.",
  },
  {
    q: "Why did costs go up last month?",
    a: "Delivery costs rose 14% over six weeks, mostly from rush shipments on Fridays. Moving those orders to Thursday would cut most of it.",
  },
  {
    q: "How is this month tracking?",
    a: "At the current pace you'll finish about 6% above last month. Tuesdays and Wednesdays are carrying most of the growth.",
  },
];

export default function AskDemo() {
  const [active, setActive] = useState<number | null>(null);
  const [shown, setShown] = useState("");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  function ask(idx: number) {
    if (timer.current) clearInterval(timer.current);
    setActive(idx);
    const full = qa[idx].a;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(full);
      return;
    }
    let n = 0;
    setShown("");
    timer.current = setInterval(() => {
      n += 1;
      setShown(full.slice(0, n));
      if (n >= full.length && timer.current) clearInterval(timer.current);
    }, 18);
  }

  return (
    <div className="glass-card grid gap-8 p-8 md:grid-cols-[1fr_1.2fr]">
      <div>
        <p className="eyebrow mb-4">Sample questions</p>
        <div className="space-y-2">
          {qa.map((item, idx) => (
            <button
              key={item.q}
              type="button"
              onClick={() => ask(idx)}
              className={`block w-full rounded-md border px-4 py-3 text-left text-[15px] transition ${
                active === idx
                  ? "border-accent bg-accent-tint/40"
                  : "border-line bg-background/60 hover:border-accent"
              }`}
            >
              {item.q}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col rounded-lg bg-background/60 p-6">
        <p className="eyebrow mb-3">AI analyst</p>
        <p className="min-h-[7rem] text-lg leading-relaxed">
          {active === null ? (
            <span className="text-muted">Pick a question to see how it answers.</span>
          ) : (
            <>
              {shown}
              <span className="typing-caret">|</span>
            </>
          )}
        </p>
        <p className="mt-auto pt-4 text-xs text-muted">
          Sample answers for illustration. Yours would come from your own data.
        </p>
      </div>
    </div>
  );
}
