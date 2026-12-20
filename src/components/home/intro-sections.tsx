import type { CSSProperties } from "react";
import { AskButton } from "@/components/ui/ask-button";
import { CLAIM_TONES, PALETTE } from "@/lib/latent/scenes";
import type { HomeData } from "@/lib/home-data";
import s from "./home.module.css";

const CLAIMS = [
  { k: "Build", t: "AI products from scratch: agents, RAG platforms, the backends and interfaces around them." },
  { k: "Deploy", t: "Forward deployed: on site with the people doing the work, prototype in days, stay until it's trusted." },
  { k: "Break", t: "Agentic security research: prompt injection, scoped tools and credentials, guardrails, audit trails." },
];

const tone = (i: number) => ({ "--c": PALETTE[CLAIM_TONES[i % 3]] }) as CSSProperties;

/** Dimension 01: the field spells the name; this is the copy underneath it. */
export function HeroSection({ email }: { email: string }) {
  return (
    <section id="top" data-scene="hero" className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title" className={s.srOnly}>
        Chanchal Verma, AI Engineer
      </h1>
      <div className={s.heroFoot}>
        <div>
          <p className={s.label}>Dimension 01 · Identity</p>
          <p className={s.roles}>AI Engineer · Forward Deployed Engineer · AI &amp; Agentic Security</p>
          <p className={s.lede}>
            I build AI systems from nothing, deploy them with the people who use them, and spend my spare cycles finding
            out how they break.
          </p>
          <div className={s.row}>
            <AskButton className="btn-primary" email={email}>
              Ask Chanchal
            </AskButton>
            <a className="btn-ghost" href="#projects">
              See the work
            </a>
          </div>
        </div>
        <p className={s.cue} aria-hidden="true">
          <span />
          Scroll. The field re-forms with every section.
        </p>
      </div>
    </section>
  );
}

/** Three clusters, one per claim. */
export function ClaimsSection() {
  return (
    <section id="claims" data-scene="claims" className={s.claims} aria-labelledby="claims-title">
      <h2 id="claims-title" className={s.h2}>
        Three clusters, <em>one model.</em>
      </h2>
      <ol className={s.claimCols}>
        {CLAIMS.map((c, i) => (
          <li key={c.k} style={tone(i)}>
            <span className={s.idx}>0{i + 1}</span>
            <h3>{c.k}</h3>
            <p className={s.body}>{c.t}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** What I'm doing right now, while the field orbits on the right. */
export function NowSection({ now }: { now: HomeData["now"] }) {
  return (
    <section id="now" data-scene="now" className={s.now} aria-labelledby="now-title">
      <div className={s.nowCol}>
        <p className={s.label}>In orbit right now</p>
        <h2 id="now-title" className={s.h2}>
          Would love to have you <em>here.</em>
        </h2>
        <ul className={s.nowList}>
          {now.map((n, i) => (
            <li key={n.kind} style={tone(i)}>
              <p className={s.nowHead}>
                <b>{n.kind}</b>
                <span>{n.where}</span>
              </p>
              <p className={s.body}>{n.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
