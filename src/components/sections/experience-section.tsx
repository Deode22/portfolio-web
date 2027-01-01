import { asciiCopy } from "@/data/ascii";
import { experiences, experienceIntro } from "@/data/experience";
import { SectionAsciiFigure } from "@/components/ascii/section-figure";
import {
  SectionHeading,
  SectionLede,
  SectionShell,
} from "@/components/sections/section-shell";

/**
 * A quiet ledger of roles: period column on the left, the work on the right,
 * each entry a soft card with a moss dot per contribution.
 */
export function ExperienceSection() {
  return (
    <SectionShell id="experience">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-center">
        <div className="flex flex-col gap-5">
          <SectionHeading id="experience">Where the work happened.</SectionHeading>
          <SectionLede>{experienceIntro}</SectionLede>
        </div>
        <SectionAsciiFigure entry={asciiCopy.experience} />
      </div>

      <ol className="flex flex-col gap-4">
        {experiences.map((e) => (
          <li
            key={e.company}
            className="grid gap-x-10 gap-y-4 rounded-none border border-rule/80 bg-card/50 p-6  transition-colors duration-base ease-console hover:border-rule-strong/70 sm:p-7 md:grid-cols-[10rem_minmax(0,1fr)]"
          >
            <div className="flex flex-col gap-2">
              <span className="numeric label-mono text-brand-strong">
                {e.period}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {e.location}
              </span>
            </div>
            <div className="flex min-w-0 flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <h3 className="headline text-xl leading-tight text-foreground sm:text-2xl">
                  {e.company}
                </h3>
                <p className="text-sm text-muted-foreground">{e.role}</p>
              </div>
              <ul className="flex flex-col gap-2.5">
                {e.highlights.map((h) => (
                  <li
                    key={h}
                    className="relative pl-5 text-sm leading-relaxed text-foreground/85 before:absolute before:left-0 before:top-[0.62em] before:size-1.5 before:rounded-none before:bg-moss/80"
                  >
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </SectionShell>
  );
}
