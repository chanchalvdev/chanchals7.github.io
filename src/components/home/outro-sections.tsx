import Link from "next/link";
import { AskButton } from "@/components/ui/ask-button";
import { profileFaq } from "@/content/faq";
import type { HomeData } from "@/lib/home-data";
import s from "./home.module.css";

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric", timeZone: "UTC" });

/** The career river: one knot in the field per role. */
export function CareerSection({ experience }: { experience: HomeData["experience"] }) {
  return (
    <section id="career" data-scene="career" className={s.career} aria-labelledby="career-title">
      <p className={s.label}>A river with {experience.length} knots</p>
      <h2 id="career-title" className={s.h2}>
        Where the model <em>was trained.</em>
      </h2>
      <ol className={s.jobs}>
        {experience.map((j) => (
          <li key={`${j.company}-${j.start}`}>
            <span className={s.jYear}>{j.start}</span>
            <div>
              <h3>{j.company}</h3>
              <p className={s.jRole}>
                {j.role} · {j.period} · {j.location}
              </p>
              <p className={s.body}>{j.summary}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Latest writing, and the GitHub calendar drawn in particles beside it. */
export function ActivitySection({
  posts,
  total,
  latestShip,
  github,
}: {
  posts: HomeData["posts"];
  total: number | null;
  latestShip: HomeData["latestShip"];
  github: string;
}) {
  return (
    <section id="writing" data-scene="activity" className={s.activity} aria-labelledby="act-title">
      <div>
        <p className={s.label}>Outputs</p>
        <h2 id="act-title" className={s.h2}>
          Written <em>down.</em>
        </h2>
        {posts.length ? (
          <ul className={s.posts}>
            {posts.map((po) => (
              <li key={po.href}>
                <Link href={po.href}>
                  <span>{po.title}</span>
                  <small>
                    {shortDate(po.date)}
                    {po.readTime ? ` · ${po.readTime}` : ""}
                  </small>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className={s.empty}>New writing is on the way.</p>
        )}
        <Link href="/blog/" className={s.allWork}>
          All writing →
        </Link>
      </div>
      {total !== null ? (
        <a className={s.gh} href={github} target="_blank" rel="noreferrer">
          <span className={s.ghTotal}>{total.toLocaleString("en-US")}</span>
          <span className={s.ghLbl}>
            GitHub contributions in the last year. The grid beside you is the last 26 weeks, drawn in particles ↗
            {latestShip ? (
              <>
                <br />
                Latest: <b>{latestShip.repo}</b>
              </>
            ) : null}
          </span>
        </a>
      ) : null}
    </section>
  );
}

/** The closing ring. On the home page this is also the footer. */
/**
 * Questions people ask an answer engine about this profile, answered in full
 * on the page. Answers are always in the HTML (not collapsed or fetched), so
 * search engines, AI crawlers and screen readers all read the same text the
 * FAQPage JSON-LD carries.
 */
export function FaqSection() {
  return (
    <section id="faq" data-scene="ambient" className={s.faq} aria-labelledby="faq-title">
      <p className={s.label}>Frequently asked</p>
      <h2 id="faq-title" className={s.h2}>
        Questions, <em>answered.</em>
      </h2>
      <dl className={s.faqList}>
        {profileFaq.map(({ question, answer }) => (
          <div key={question}>
            <dt>{question}</dt>
            <dd className={s.body}>{answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function ContactSection({ profile }: { profile: HomeData["profile"] }) {
  const socials = [
    { label: "GitHub", href: profile.github },
    { label: "LinkedIn", href: profile.linkedin },
    { label: "X", href: profile.twitter },
    { label: "Medium", href: profile.blog },
    { label: "YouTube", href: profile.youtube },
    { label: "RSS", href: "/feed.xml" },
  ].filter((l): l is { label: string; href: string } => Boolean(l.href));

  return (
    <section id="contact" data-scene="contact" className={s.contact} aria-labelledby="contact-title">
      <p className={s.label}>Nearest neighbour</p>
      <h2 id="contact-title" className={s.huge}>
        Let&apos;s <em>talk.</em>
      </h2>
      <p className={s.sub}>
        Open to AI Engineer, Forward Deployed Engineer and AI Security roles. {profile.location}, happy to relocate.
      </p>
      <div className={`${s.row} ${s.center}`}>
        <AskButton className="btn-primary" email={profile.email}>
          Ask Chanchal
        </AskButton>
        <a className="btn-ghost" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
      </div>
      <ul className={s.socials}>
        {socials.map((l) => (
          <li key={l.label}>
            <a href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
              {l.label}
            </a>
          </li>
        ))}
      </ul>
      <p className={s.copy}>
        © {new Date().getFullYear()} {profile.name}
      </p>
    </section>
  );
}
