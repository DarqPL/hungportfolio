import Link from "next/link";
import { profile } from "@/data/profile";
import { socialLinks } from "@/data/social";

const inspirations = [
  { handle: "@chanhdai", href: "https://chanhdai.com/" },
  { handle: "@nguyenphananhtuan", href: "https://atuandev.com/" },
  { handle: "@trgcghai", href: "https://haidev.id.vn/" },
  { handle: "@tiesen243", href: "https://tiesen.id.vn/" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 py-8">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-medium text-foreground">{profile.asciiName}</p>
            <p className="text-sm text-muted-foreground">Backend Developer · Built with Next.js</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/status"
              className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Status
            </Link>
            <Link
              href="/tools"
              className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Tools
            </Link>
            {socialLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noreferrer" : undefined}
                className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 font-mono text-xs uppercase tracking-[0.1em] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {profile.asciiName}
          </p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>Inspired by</span>
            {inspirations.map((item, index) => (
              <span key={item.href} className="inline-flex items-center gap-2">
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-foreground/80 transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.handle}
                </a>
                {index < inspirations.length - 1 ? (
                  <span aria-hidden="true" className="text-border">
                    ·
                  </span>
                ) : null}
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
