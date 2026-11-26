"use client";

import { useState } from "react";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

type SliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
};

function Slider({ label, value, min, max, step, display, onChange }: SliderProps) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-4 text-sm text-muted">
        <span>{label}</span>
        <span className="font-mono text-foreground">{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 w-full accent-[#0e7c7b]"
      />
    </label>
  );
}

export default function CostCalculator() {
  const [hours, setHours] = useState(6);
  const [people, setPeople] = useState(2);
  const [rate, setRate] = useState(35);

  const yearlyHours = hours * people * 52;
  const yearlyCost = yearlyHours * rate;

  return (
    <div className="glass-card grid gap-10 p-8 md:grid-cols-2">
      <div className="space-y-8">
        <Slider
          label="Hours per person, per week, spent pulling numbers by hand"
          value={hours}
          min={1}
          max={30}
          step={1}
          display={`${hours} hrs`}
          onChange={setHours}
        />
        <Slider
          label="People doing this work"
          value={people}
          min={1}
          max={10}
          step={1}
          display={`${people}`}
          onChange={setPeople}
        />
        <Slider
          label="Average hourly cost of their time"
          value={rate}
          min={15}
          max={150}
          step={5}
          display={money.format(rate)}
          onChange={setRate}
        />
      </div>
      <div className="flex flex-col justify-center rounded-lg bg-accent-tint/50 p-8">
        <p className="eyebrow">Every year, roughly</p>
        <p className="mt-3 text-5xl font-light tracking-[-0.03em] text-accent">
          {money.format(yearlyCost)}
        </p>
        <p className="mt-2 text-muted">{whole.format(yearlyHours)} hours of manual work</p>
        <p className="mt-6 text-sm text-muted">
          Rough math. The free review gets you real numbers.
        </p>
      </div>
    </div>
  );
}
