"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const num = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

function useCountUp(target: number, run: boolean) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    if (!run) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      from.current = target;
      const t = setTimeout(() => setShown(target), 0);
      return () => clearTimeout(t);
    }
    const start = performance.now();
    const begin = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 800);
      const e = 1 - Math.pow(1 - k, 3);
      const v = begin + (target - begin) * e;
      from.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run]);

  return shown;
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between">
        <span className="text-[14px] text-foreground">{label}</span>
        <span className="font-mono text-[14px] text-accent">{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 w-full accent-[#0b7a76]"
      />
    </label>
  );
}

export function CostCalculator() {
  const ref = useRef<HTMLDivElement>(null);
  const [hours, setHours] = useState(6);
  const [people, setPeople] = useState(2);
  const [rate, setRate] = useState(35);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const yearlyHours = hours * people * 52;
  const yearlyCost = yearlyHours * rate;
  const shownHours = useCountUp(yearlyHours, seen);
  const shownCost = useCountUp(yearlyCost, seen);
  const shownHalf = useCountUp(yearlyCost / 2, seen);

  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-6 py-24 lg:grid-cols-[5fr_7fr] lg:items-center">
      <div>
        <p className="eyebrow">It adds up</p>
        <h2 className="mt-4 text-[34px] font-light leading-[1.1] tracking-tight text-foreground sm:text-[46px]">
          What is the busywork costing you? <span className="text-accent">Probably more than you think.</span>
        </h2>
        <p className="mt-5 text-[17px] leading-relaxed text-muted">
          Count the hours your team spends pulling reports, chasing invoices and copying numbers between apps.
          That&apos;s the work AI takes off your plate.
        </p>
      </div>

      <div ref={ref} className="glass-card p-6 sm:p-8">
        <div className="space-y-7">
          <Slider label="Hours per person, per week" value={hours} min={1} max={30} step={1} display={`${hours} hrs`} onChange={setHours} />
          <Slider label="People doing it" value={people} min={1} max={10} step={1} display={`${people}`} onChange={setPeople} />
          <Slider label="Hourly cost of their time" value={rate} min={15} max={150} step={5} display={usd.format(rate)} onChange={setRate} />
        </div>

        <div className="mt-8 grid gap-4 rounded-xl bg-accent-tint/50 p-5 sm:grid-cols-2" aria-live="polite">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Hours a year on busywork</p>
            <p className="mt-1 text-[34px] font-light tracking-tight text-foreground">{num.format(shownHours)}</p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">What that costs you each year</p>
            <p className="mt-1 text-[34px] font-light tracking-tight text-accent">{usd.format(shownCost)}</p>
          </div>
          <p className="border-t border-white/70 pt-4 text-[15px] text-foreground sm:col-span-2">
            Even half of that back is <span className="font-medium">{usd.format(shownHalf)}</span> a year.{" "}
            <span className="text-muted">And that&apos;s before the costly surprises it helps you catch.</span>
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[13px] text-muted">Rough math. The free review gets you real numbers.</p>
          <Link href="/contact" className="text-[14px] font-medium text-accent transition hover:opacity-70">
            See what AI can do for you <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default CostCalculator;
