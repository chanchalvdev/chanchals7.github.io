import { profile } from "@/content/portfolio";
// Book a call is retired for now; "Ask Chanchal" (the AI chat) replaces it.
// import { BookCallButton } from "@/components/ui/book-call-button";
import { AskChanchalButton } from "@/components/ui/ask-chanchal-button";
import { CopyEmail } from "@/components/ui/copy-email";
import { socialIcons, type SocialKey } from "@/components/ui/social-icons";

type Connection = { key: SocialKey; code: string; label: string; href: string };

const host = (href: string) => new URL(href).hostname.replace(/^www\./, "");

export function Footer() {
  const year = new Date().getFullYear();

  // Elsewhere, as connecting flights: a two-letter flight code per network.
  const connections: Connection[] = [
    { key: "github", code: "GH", label: "GitHub", href: profile.github },
    { key: "linkedin", code: "IN", label: "LinkedIn", href: profile.linkedin },
    ...(profile.twitter ? [{ key: "x" as const, code: "X", label: "X", href: profile.twitter }] : []),
    { key: "medium", code: "MD", label: "Medium", href: profile.blog },
    ...(profile.youtube ? [{ key: "youtube" as const, code: "YT", label: "YouTube", href: profile.youtube }] : []),
  ];

  return (
    <footer id="contact" className="mt-28">
      <div className="wrap">
        <div className="hairline grid items-end gap-7 pb-12 pt-16 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h2 className="text-[clamp(2.75rem,7vw,6rem)] font-medium leading-[0.95] tracking-[-0.035em] text-ink">
              Final call.
            </h2>
            <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed text-ink-faint">
              Open to AI Engineer, Forward Deployed Engineer and AI Security Engineer roles. Based in{" "}
              {profile.location}, happy to relocate.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {/* {profile.booking ? <BookCallButton className="min-h-[2.875rem] px-5 text-[0.95rem]" /> : null} */}
            <AskChanchalButton className="min-h-[2.875rem] px-5 text-[0.95rem]" />
            <CopyEmail email={profile.email} />
          </div>
        </div>

        <nav aria-labelledby="connections-title" className="pb-16">
          <div className="mb-4 flex items-baseline gap-3">
            <h3 id="connections-title" className="!font-mono text-xs uppercase !tracking-[0.12em] text-ink-faint">
              Connecting flights
            </h3>
            <span lang="ar" dir="rtl" className="text-sm text-ink-faint">
              رحلات الربط
            </span>
          </div>
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {connections.map(({ key, code, label, href }, i) => {
              const Icon = socialIcons[key];
              return (
                <li key={key}>
                  <a href={href} target="_blank" rel="noreferrer" className="connection group">
                    <span className="flex items-center justify-between">
                      <span className="connection-code flap-cell" aria-hidden="true">
                        {Array.from(code).map((ch, c) => (
                          <span key={c} className="flap">
                            {ch}
                          </span>
                        ))}
                      </span>
                      <span className="font-mono text-[0.7rem] uppercase tracking-[0.1em] opacity-60">
                        Gate {String(i + 1).padStart(2, "0")}
                      </span>
                    </span>
                    <span className="mt-5 flex items-center gap-2.5">
                      <Icon className="size-5 flex-none" />
                      <span className="font-medium">{label}</span>
                      <span aria-hidden="true" className="ml-auto transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                        ↗
                      </span>
                    </span>
                    <span className="mt-1 block truncate font-mono text-[0.72rem] opacity-60">{host(href)}</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      <div className="wrap">
        <div className="hairline flex flex-wrap justify-between gap-3 pb-12 pt-7 text-[0.8rem] text-ink-faint">
          <span>
            © {year} {profile.name} · {profile.location}
          </span>
          <a href="#" className="transition hover:text-ink">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
