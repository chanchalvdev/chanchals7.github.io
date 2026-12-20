import { profile } from "@/content/portfolio";
import { AskButton } from "@/components/ui/ask-button";
import { CopyEmail } from "@/components/ui/copy-email";
import { socialIcons, type SocialKey } from "@/components/ui/social-icons";

type Social = { key: SocialKey; label: string; href: string };

/** Inner-page footer: the home page's closing line, condensed. */
export function Footer() {
  const year = new Date().getFullYear();

  const socials: Social[] = [
    { key: "github", label: "GitHub", href: profile.github },
    { key: "linkedin", label: "LinkedIn", href: profile.linkedin },
    ...(profile.twitter ? [{ key: "x" as const, label: "X", href: profile.twitter }] : []),
    { key: "medium", label: "Medium", href: profile.blog },
    ...(profile.youtube ? [{ key: "youtube" as const, label: "YouTube", href: profile.youtube }] : []),
  ];

  return (
    <footer id="contact" className="page-content mt-28">
      <div className="wrap">
        <div className="hairline grid items-end gap-8 pb-12 pt-16 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="lbl text-ink-faint">Nearest neighbour</p>
            <h2 className="mt-3 text-[clamp(3rem,7vw,6rem)] font-semibold leading-[0.9] tracking-[-0.06em] text-ink">
              Let&apos;s <span className="font-light text-break">talk.</span>
            </h2>
            <p className="mt-5 max-w-xl text-[1.05rem] leading-relaxed text-ink-soft">
              Open to AI Engineer, Forward Deployed Engineer and AI Security roles. Based in {profile.location}, happy
              to relocate.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <AskButton className="btn-primary" email={profile.email}>
              Ask Chanchal
            </AskButton>
            <CopyEmail email={profile.email} />
          </div>
        </div>

        <div className="hairline flex flex-wrap items-center justify-between gap-x-8 gap-y-4 pb-12 pt-7">
          <nav aria-label="Elsewhere">
            <ul className="flex flex-wrap gap-x-6 gap-y-3">
              {socials.map(({ key, label, href }) => {
                const Icon = socialIcons[key];
                return (
                  <li key={key}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 font-mono text-xs text-ink-faint transition hover:text-ink"
                    >
                      <Icon className="size-4 flex-none" />
                      {label}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
          <p className="font-mono text-xs text-ink-faint">
            © {year} {profile.name} ·{" "}
            <a href="#" className="transition hover:text-ink">
              Back to top ↑
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
