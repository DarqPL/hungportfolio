import { Section } from "@/components/layout/section";
import { experiences } from "@/data/experience";

export function ExperienceSection() {
  if (experiences.length === 0) {
    return null;
  }

  return (
    <Section id="experience" eyebrow="04 / Experience" title="Experience">
      <div className="divide-y divide-border border-y border-border">
        {experiences.map((item) => (
          <article
            key={`${item.organization}-${item.period}`}
            className="grid gap-3 py-6 md:grid-cols-[1fr_180px]"
          >
            <div>
              <h3 className="text-xl font-semibold tracking-tight">{item.role}</h3>
              <p className="mt-1 text-muted-foreground">
                {item.organization}
                {item.location ? ` · ${item.location}` : ""}
              </p>
              {item.summary ? (
                <p className="mt-3 text-[15px] leading-7 text-muted-foreground">{item.summary}</p>
              ) : null}
              {item.highlights?.length ? (
                <ul className="mt-4 space-y-2">
                  {item.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex gap-3 text-[15px] leading-7 text-muted-foreground"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2.5 size-1 shrink-0 rounded-full bg-accent"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {item.technologies?.length ? (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {item.technologies.map((technology) => (
                    <span
                      key={technology}
                      className="border border-border px-2 py-1 font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground"
                    >
                      {technology}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground md:text-right">
              {item.period}
            </p>
          </article>
        ))}
      </div>
    </Section>
  );
}
