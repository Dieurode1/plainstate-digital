import { Reveal } from "./Reveal";

export type HoodPoint = { title: string; body: string };
export type Hood = { title: string; intro?: string; points: HoodPoint[] };

const icons = [
  // reads: a page with lines
  <path key="a" d="M7 3.5h7l4 4v13H7zM14 3.5v4h4M9.5 12h6M9.5 15h6M9.5 18h3.5" />,
  // checks: a pulse line
  <path key="b" d="M3.5 12h4l2-5 4 10 2-5h5" />,
  // acts: an arrow passed along
  <path key="c" d="M4 12h13M13 7l5 5-5 5" />,
];

export function UnderTheHood({ hood }: { hood: Hood }) {
  return (
    <Reveal>
      <section className="mx-auto max-w-6xl px-6 py-16" aria-labelledby="under-the-hood">
        <div className="deep-card relative overflow-hidden p-7 sm:p-10 lg:p-12">
          <div className="flex flex-wrap items-center gap-3">
            <p className="eyebrow">Under the hood</p>
            <span className="rounded-full border border-[rgba(143,227,217,0.35)] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#8fe3d9]">
              AI
            </span>
          </div>
          <h2 id="under-the-hood" className="mt-4 max-w-3xl text-[30px] font-light leading-[1.12] tracking-tight text-white sm:text-[40px]">
            {hood.title}
          </h2>
          {hood.intro && <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#b9d6d2]">{hood.intro}</p>}
          <ol className="mt-9 grid gap-4 md:grid-cols-3 md:gap-5">
            {hood.points.map((p, i) => (
              <li key={p.title} className="rounded-xl border border-[rgba(143,227,217,0.18)] bg-[rgba(255,255,255,0.04)] p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[rgba(63,216,200,0.14)] text-[#3fd8c8]">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      {icons[i % icons.length]}
                    </svg>
                  </span>
                  <span className="font-mono text-[12px] text-[#8fe3d9]">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="mt-4 text-[18px] font-medium tracking-tight text-white">{p.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#b9d6d2]">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </Reveal>
  );
}
