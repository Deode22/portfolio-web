import { asciiCopy } from "@/data/ascii";
import { skillGroups, stackIntro } from "@/data/skills";
import { AsciiArt } from "@/components/ascii/ascii-art";
import {
  SectionHeading,
  SectionLede,
  SectionShell,
} from "@/components/sections/section-shell";

/**
 * Soft group cards with pill tags: dense enough to scan, calm enough to read.
 */
export function StackSection() {
  return (
    <SectionShell id="stack" readout={`${skillGroups.length} groups`}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_14rem] lg:items-center">
        <div className="flex flex-col gap-5">
          <SectionHeading id="stack">The toolbox.</SectionHeading>
          <SectionLede>{stackIntro}</SectionLede>
        </div>
        <figure className="hidden justify-self-end lg:block">
          <AsciiArt
            piece={asciiCopy.stack.slug}
            label={asciiCopy.stack.aria}
            mono
            inkClassName="text-moss"
            maxSize={6.5}
            className="w-[14rem] opacity-70 transition-opacity duration-base ease-console hover:opacity-100"
          />
          <figcaption className="label-mono mt-2 text-right text-muted-foreground">
            {asciiCopy.stack.title}
          </figcaption>
        </figure>
      </div>

      <div className="grid gap-4">
        {skillGroups.map((group) => (
          <section
            key={group.id}
            aria-label={group.label}
            className="grid gap-x-10 gap-y-4 rounded-2xl border border-rule/80 bg-card/50 p-6 shadow-inset-soft sm:p-7 lg:grid-cols-[13rem_minmax(0,1fr)]"
          >
            <h3 className="label-mono text-brand-strong lg:pt-1.5">
              {group.label}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-rule bg-background/60 px-3.5 py-1.5 text-sm leading-snug text-foreground/85 transition-colors duration-fast ease-console hover:border-rule-strong hover:text-foreground"
                >
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </SectionShell>
  );
}
