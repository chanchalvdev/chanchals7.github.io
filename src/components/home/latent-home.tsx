"use client";

import { useEffect, useMemo, useState } from "react";
import { ParticleField } from "@/components/latent/particle-field";
import { useActiveScene } from "@/components/latent/use-active-scene";
import { fetchLiveContributions } from "@/lib/github-live";
import type { HomeData } from "@/lib/home-data";
import { contributionLevels } from "@/lib/latent/contributions";
import { projectTone, type Scene } from "@/lib/latent/scenes";
import { ClaimsSection, HeroSection, NowSection } from "./intro-sections";
import { ActivitySection, CareerSection, ContactSection, FaqSection } from "./outro-sections";
import { WorkSection } from "./work-section";
import s from "./home.module.css";

const RAIL: { scene: Scene; href: string; label: string }[] = [
  { scene: "hero", href: "#top", label: "Origin" },
  { scene: "claims", href: "#claims", label: "Clusters" },
  { scene: "now", href: "#now", label: "Now" },
  { scene: "work", href: "#projects", label: "Work" },
  { scene: "career", href: "#career", label: "Career" },
  { scene: "activity", href: "#writing", label: "Signal" },
  { scene: "ambient", href: "#faq", label: "FAQ" },
  { scene: "contact", href: "#contact", label: "Contact" },
];

/**
 * The Latent home page. Owns the field's state (current scene, highlighted
 * project, live contribution calendar) and lays the sections over it.
 */
export function LatentHome({ data }: { data: HomeData }) {
  const scene = useActiveScene();
  const [active, setActive] = useState(0);
  const [calendar, setCalendar] = useState(data.contributions);

  // Swap the build-time calendar for the live one when the Edge Function is on.
  useEffect(() => {
    const controller = new AbortController();
    fetchLiveContributions(controller.signal)
      .then((live) => {
        if (live) setCalendar({ total: live.total, levels: contributionLevels(live) });
      })
      .catch(() => {
        // Not deployed, offline or rate-limited: keep the snapshot.
      });
    return () => controller.abort();
  }, []);

  const tones = useMemo(() => data.projects.map((p) => projectTone(p.category)), [data.projects]);

  return (
    <>
      <ParticleField
        scene={scene}
        active={active}
        projectTones={tones}
        jobCount={data.experience.length}
        levels={calendar?.levels ?? []}
      />
      <nav className={s.rail} aria-label="Sections">
        <ol>
          {RAIL.map((r) => (
            <li key={r.scene}>
              <a href={r.href} className={scene === r.scene ? s.railOn : undefined} aria-current={scene === r.scene ? "location" : undefined}>
                <i aria-hidden="true" />
                <span>{r.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <main id="main" className={s.main}>
        <HeroSection email={data.profile.email} />
        <ClaimsSection />
        <NowSection now={data.now} />
        <WorkSection projects={data.projects} active={active} onActive={setActive} />
        <CareerSection experience={data.experience} />
        <ActivitySection
          posts={data.posts}
          total={calendar?.total ?? null}
          latestShip={data.latestShip}
          github={data.profile.github}
        />
        <FaqSection />
        <ContactSection profile={data.profile} />
      </main>
    </>
  );
}
