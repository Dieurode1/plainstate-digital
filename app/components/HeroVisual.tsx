"use client";

import { useEffect, useRef, useState } from "react";

// A sample after-hours call: the receptionist answers, books the consult, then shows the next morning.
type Line = { who: "ai" | "caller"; text: string };

const LINES: Line[] = [
  { who: "ai", text: "Dr. Lane's office, this is the AI receptionist. How can I help?" },
  { who: "caller", text: "Hi, it's Dana. I'd like a rhinoplasty consult." },
  { who: "ai", text: "Of course. I have Thursday at 2:00 or 3:30. Which works better?" },
  { who: "caller", text: "3:30 is great. It's my first visit." },
  { who: "ai", text: "You're all set for Thursday at 3:30. We'll see you then." },
];

const MORNING = [
  { n: "6", title: "calls answered", note: "None went to voicemail" },
  { n: "3", title: "consults booked", note: "Already on your calendar" },
  { n: "1", title: "passed to your on-call staff", note: "A patient with a question after surgery" },
];

const TICK = 100;
const ANSWER = 1300;
const WORD = 115;

const script = LINES.reduce<{ who: Line["who"]; words: string[]; start: number; end: number }[]>((all, line) => {
  const words = line.text.split(" ");
  const start = all.length ? all[all.length - 1].end + 520 : 1500;
  return [...all, { who: line.who, words, start, end: start + 120 + words.length * WORD }];
}, []);

const BOOKED = script[script.length - 1].end + 520;
const NEXT_MORNING = BOOKED + 3200;
const REPLAY = NEXT_MORNING + 6000;

const facts = [
  { label: "Patient", value: "Dana, new patient", at: script[3].end },
  { label: "Interested in", value: "Rhinoplasty consult", at: script[1].end },
  { label: "Appointment", value: "Thursday, 3:30 PM", at: script[4].end - 500 },
];

const bars = Array.from({ length: 19 }, (_, i) => ({
  height: Number((0.35 + 0.6 * Math.sin(((i + 1) / 20) * Math.PI)).toFixed(2)),
  delay: `${((i * 7) % 11) * -0.17}s`,
}));

export function HeroVisual() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(0);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const still = setTimeout(() => setTime(BOOKED), 0);
      return () => clearTimeout(still);
    }
    // Only plays while it's on screen and the tab is open
    let onScreen = true;
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    io.observe(el);
    const timer = setInterval(() => {
      if (onScreen && !document.hidden) setTime((t) => (t >= REPLAY ? 0 : t + TICK));
    }, TICK);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, []);

  const booked = time >= BOOKED;
  const morning = time >= NEXT_MORNING;

  // The network behind the hero lights up when the consult is booked
  useEffect(() => {
    if (booked) window.dispatchEvent(new Event("briefing:update"));
  }, [booked]);

  const speaker = script.find((l) => time >= l.start && time < l.end + 150)?.who;
  const heading = morning
    ? "The next morning"
    : booked
      ? "Call handled"
      : time < script[0].start
        ? "Incoming call"
        : time < script[1].start
          ? "AI receptionist is speaking"
          : [...script].reverse().find((l) => time >= l.start)?.who === "caller"
            ? "Dana is speaking"
            : "AI receptionist is speaking";
  const clock = booked
    ? "Call ended"
    : time < ANSWER
      ? "Ringing"
      : `0:${String(Math.floor((time - ANSWER) / 1000)).padStart(2, "0")}`;
  const show = (on: boolean) => (on ? "opacity-100" : "opacity-0");

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label="Sample: an AI receptionist at a plastic surgery office answers a call at 9:42 PM and books a consult for Thursday at 3:30 PM. The next morning shows 6 calls answered, 3 consults booked and 1 passed to on-call staff."
      className="mx-auto w-full max-w-[492px] rounded-b-xl rounded-t-[200px] bg-accent-tint/50 px-4 pb-5 pt-10 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_30px_60px_-30px_rgba(11,122,118,0.35)] ring-1 ring-white/60 lg:px-7 lg:pb-7 lg:pt-11"
    >
      <div className="flex h-24 flex-col items-center gap-2 text-center">
        <div className="flex h-[34px] items-center gap-1">
          {bars.map((b, i) => (
            <span
              key={i}
              className={`call-bar ${speaker ? "is-talking" : ""} ${speaker === "caller" ? "bg-live" : "bg-accent"}`}
              style={{ "--h": b.height, animationDelay: b.delay } as React.CSSProperties}
            />
          ))}
        </div>
        <p className="text-[15px] font-medium leading-snug">{heading}</p>
        <p className="font-mono text-[11px] text-muted">{morning ? "Your office opens" : "9:42 PM · office closed"}</p>
      </div>

      {/* Both screens share one spot, so the card never changes size */}
      <div className="glass-card grid p-[18px]">
        <div className={`col-start-1 row-start-1 transition-opacity duration-500 ${show(!morning)}`}>
          <CardTop title="AI receptionist" status={clock} />
          <div className="mt-3 space-y-[7px]">
            {script.map((l, i) => (
              <p
                key={i}
                className={`w-fit max-w-[88%] rounded-[10px] px-[11px] py-[7px] text-[13.5px] leading-[1.38] transition-opacity duration-300 ${
                  l.who === "ai" ? "rounded-bl-[3px] bg-accent-tint/55" : "ml-auto rounded-br-[3px] bg-foreground/[0.055]"
                } ${show(time >= l.start)}`}
              >
                {l.words.map((w, j) => (
                  <span key={j} className={`transition-opacity duration-200 ${show(time >= l.start + 120 + j * WORD)}`}>
                    {w}{" "}
                  </span>
                ))}
              </p>
            ))}
          </div>
          <div className="mt-4 space-y-1.5 border-t border-line pt-3 text-[13.5px]">
            {facts.map((f) => (
              <p key={f.label} className="flex justify-between gap-4">
                <span className="text-muted">{f.label}</span>
                <span className={`font-medium transition-opacity duration-500 ${show(time >= f.at)}`}>{f.value}</span>
              </p>
            ))}
          </div>
          <p className={`mt-3 rounded-[7px] bg-accent px-3 py-2 text-center text-[13.5px] font-medium text-white transition-opacity duration-500 ${show(booked)}`}>
            Consult booked on your calendar
          </p>
        </div>

        <div className={`col-start-1 row-start-1 flex flex-col transition-opacity duration-500 ${show(morning)}`}>
          <CardTop title="While you were closed" status="8:00 AM" roomy />
          <div className="mt-3 flex flex-1 flex-col">
            {MORNING.map((m) => (
              <div key={m.title} className="flex flex-1 items-center gap-4 border-t border-line">
                <span className="w-11 shrink-0 text-[42px] font-light tracking-[-0.03em] text-accent">{m.n}</span>
                <span className="text-[15px] leading-snug">
                  {m.title}
                  <span className="block text-[13px] text-muted">{m.note}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-3.5 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
        Plastic surgery office
      </p>
    </div>
  );
}

function CardTop({ title, status, roomy = false }: { title: string; status: string; roomy?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2 whitespace-nowrap">
      <span className="eyebrow max-sm:!tracking-[0.08em]">{title}</span>
      <span className="ml-auto rounded bg-foreground/[0.05] px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">Sample</span>
      <span className={`items-center gap-1.5 font-mono text-[11px] text-muted ${roomy ? "hidden lg:flex" : "flex"}`}>
        <span className="h-1.5 w-1.5 rounded-full bg-live" />
        {status}
      </span>
    </div>
  );
}

export default HeroVisual;
