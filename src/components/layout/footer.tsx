import { profile } from "@/content/portfolio";
import { BookCallButton } from "@/components/ui/book-call-button";
import { CopyEmail } from "@/components/ui/copy-email";

export function Footer() {
  const year = new Date().getFullYear();

  const socials = [
    { label: "GitHub", href: profile.github },
    { label: "LinkedIn", href: profile.linkedin },
    ...(profile.twitter ? [{ label: "X", href: profile.twitter }] : []),
    { label: "Medium", href: profile.blog },
    ...(profile.youtube ? [{ label: "YouTube", href: profile.youtube }] : []),
  ];

  return (
    <footer id="contact" className="mt-28">
      <div className="wrap">
        <div className="hairline grid items-end gap-7 py-16 md:grid-cols-[minmax(0,1fr)_auto]">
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
            {profile.booking ? <BookCallButton className="min-h-[2.875rem] px-5 text-[0.95rem]" /> : null}
            <CopyEmail email={profile.email} />
          </div>
        </div>
      </div>
      <div className="wrap">
        <div className="hairline flex flex-wrap justify-between gap-3 pb-12 pt-7 text-[0.8rem] text-ink-faint">
          <span>
            © {year} {profile.name} · {profile.location}
          </span>
          <nav aria-label="Elsewhere" className="flex flex-wrap gap-5">
            {socials.map((social) => (
              <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className="transition hover:text-ink">
                {social.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
