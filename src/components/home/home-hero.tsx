import { experience, heroMetrics } from "@/content/portfolio";
import { FlapWord } from "@/components/home/flap-word";

export function HomeHero() {
  const current = experience[0];
  const [years, countries] = heroMetrics;

  return (
    <section id="main" className="wrap pb-16 pt-20 sm:pt-24" aria-label="Introduction">
      <h1 className="max-w-[20ch] text-[clamp(2.125rem,5vw,4.25rem)] font-medium leading-[1.08] tracking-[-0.025em] text-ink">
        <span className="sr-only">Chanchal Verma, Forward Deployed AI Engineer: </span>
        I build <FlapWord delay={250}>AI agents</FlapWord>, the <FlapWord delay={410}>backends</FlapWord> they run
        on, and the <FlapWord delay={570}>interfaces</FlapWord> people use them through.
      </h1>
      <p className="mt-6 max-w-[34ch] text-[clamp(1.25rem,2vw,1.625rem)] leading-snug tracking-[-0.01em] text-ink">
        On site with the analysts and operators who use them, from the first prototype to rollout.
      </p>
      <p className="mt-7 max-w-[52ch] text-[1.05rem] leading-relaxed text-ink-faint">
        Forward Deployed AI Engineer in Abu Dhabi. <b className="font-medium text-ink">{years.value} years</b> in
        production across <b className="font-medium text-ink">{countries.value.replaceAll(" · ", ", ")}</b>. Right
        now: a multi-agent platform used daily by threat-intelligence and incident-response teams at{" "}
        {current.company}.
      </p>
    </section>
  );
}
