import { whatIDo } from "@/content/portfolio";

export function WhatIDo() {
  return (
    <section id="skills" className="wrap pb-24 pt-6" aria-labelledby="what-i-do">
      <h2 id="what-i-do" className="mb-5 text-[1.375rem] font-medium tracking-[-0.01em] text-ink">
        What I do
      </h2>
      <div className="hairline grid sm:grid-cols-2 lg:grid-cols-4">
        {whatIDo.map((item, index) => (
          <div
            key={item.title}
            className="border-border py-6 max-sm:border-t max-sm:first:border-t-0 sm:pr-7 sm:[&:nth-child(n+3)]:border-t lg:[&:nth-child(n+3)]:border-t-0 lg:[&+&]:border-l lg:[&+&]:pl-6 sm:even:border-l sm:even:pl-6"
          >
            <span className="mb-4 block font-mono text-xs text-[var(--amber-accent)]">0{index + 1}</span>
            <h3 className="mb-2.5 text-xl font-medium text-ink">{item.title}</h3>
            <p className="text-[0.95rem] leading-relaxed text-ink-faint">{item.text}</p>
            <p className="mt-3.5 font-mono text-[0.7rem] leading-[1.8] text-ink">{item.tags.join(" · ")}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
