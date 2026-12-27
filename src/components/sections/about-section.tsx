import { Section } from "@/components/layout/section";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

const nowItems = [
  {
    label: "Currently building",
    value: "LearnE — an AI-powered English learning platform",
    accent: true,
  },
  {
    label: "Focus",
    value: "Java · Spring Boot · Backend systems · Solidity",
  },
  {
    label: "Based in",
    value: "Ho Chi Minh City, Vietnam",
  },
  {
    label: "Open to",
    value: "Backend / Web3 internships and junior roles",
  },
];

export function AboutSection() {
  return (
    <Section id="about" eyebrow="03 / About" title="About">
      <div className="space-y-8">
        <div className="max-w-3xl space-y-5">
          <p className="text-xl leading-9 text-foreground">{profile.tagline}</p>
          <p className="text-base leading-8 text-muted-foreground">{profile.about}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {nowItems.map((item) => (
            <div
              key={item.label}
              className={cn(
                "border bg-card/40 p-4 transition-colors hover:bg-card/70 sm:p-5",
                item.accent ? "border-accent/40" : "border-border",
              )}
            >
              <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                {item.accent ? (
                  <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
                ) : null}
                {item.label}
              </p>
              <p className="mt-2 text-sm leading-6 text-foreground">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
