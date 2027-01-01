import { ArrowUpRight, Briefcase, Code, Mail, MapPin, Sprout } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { asciiCopy } from "@/data/ascii";
import { contactEmail, contactIntro, siteCopy } from "@/data/profile";
import { AsciiArt } from "@/components/ascii/ascii-art";
import {
  SectionHeading,
  SectionLede,
  SectionShell,
} from "@/components/sections/section-shell";

export function ContactSection() {
  return (
    <>
      <SectionShell
        id="contact"
        readout={siteCopy.locationShort}
        tone="surface"
        className="border-b-0"
      >
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <div className="flex flex-col gap-5">
              <SectionHeading id="contact" className="max-w-[16ch]">
                Bring a project, or a dataset.
              </SectionHeading>
              <SectionLede>{contactIntro}</SectionLede>
            </div>

            {/* One unambiguous primary action. Which one it is depends on
                whether a real address is configured — never both, never neither. */}
            <div className="flex shrink-0 flex-wrap gap-3">
              {contactEmail ? (
                <Button size="lg" asChild>
                  <a href={`mailto:${contactEmail}`}>
                    <Mail data-icon="inline-start" />
                    Email me
                  </a>
                </Button>
              ) : (
                <Button size="lg" asChild>
                  <a
                    href={siteCopy.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Briefcase data-icon="inline-start" />
                    Connect on LinkedIn
                    <ArrowUpRight data-icon="inline-end" />
                  </a>
                </Button>
              )}
              <Button variant="outline" size="lg" asChild>
                <a href={siteCopy.github} target="_blank" rel="noopener noreferrer">
                  <Code data-icon="inline-start" />
                  GitHub
                </a>
              </Button>
            </div>
          </div>

          <dl className="grid gap-4 sm:grid-cols-2">
            {contactEmail ? (
              <ContactCell icon={Mail} label="Email" value={contactEmail} mono />
            ) : null}
            <ContactCell
              icon={Code}
              label="GitHub"
              value={siteCopy.github.replace("https://", "")}
              href={siteCopy.github}
            />
            <ContactCell
              icon={Briefcase}
              label="LinkedIn"
              value={siteCopy.linkedin.replace(
                "https://www.linkedin.com/in/",
                "/in/"
              )}
              href={siteCopy.linkedin}
            />
            <ContactCell
              icon={MapPin}
              label="Based in"
              value={siteCopy.location}
            />
          </dl>

          {/* Closing horizon: the one full-colour ASCII scene, framed as a
              field plate before the footer. */}
          <figure className="relative isolate">
            <div
              aria-hidden
              className="absolute -inset-3 -z-10 rounded-[2.6rem] bg-gradient-to-br from-primary/12 via-transparent to-moss/16 blur-2xl"
            />
            <div className="relative overflow-hidden rounded-[2rem] border border-rule-strong/60 bg-background/70 shadow-lift">
              <div
                aria-hidden
                className="mist-clay pointer-events-none absolute inset-0 opacity-70"
              />
              <AsciiArt
                piece={asciiCopy.horizon.slug}
                label={asciiCopy.horizon.aria}
                maxSize={10}
                className="relative px-4 pt-5 sm:px-8 sm:pt-7"
              />
              <figcaption className="relative flex flex-col items-center gap-1 border-t border-rule/60 bg-card/45 px-5 py-4 text-center">
                <span className="font-heading text-lg leading-tight text-foreground">
                  {asciiCopy.horizon.title}
                </span>
                <span className="max-w-prose text-xs leading-relaxed text-muted-foreground">
                  {asciiCopy.horizon.caption}
                </span>
              </figcaption>
            </div>
          </figure>
        </div>
      </SectionShell>

      <footer className="border-t border-rule/60 bg-surface/70">
        <div className="mx-auto flex w-full max-w-shell flex-col gap-3 px-5 py-8 font-mono text-xs text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <span className="numeric inline-flex items-center gap-2">
            <Sprout className="size-3.5 text-moss" aria-hidden />
            <span>
              <span className="text-brand-strong">©</span>{" "}
              {new Date().getFullYear()} {siteCopy.name}
            </span>
          </span>
          <span>
            Built on{" "}
            <span className="text-foreground">Next.js 16</span> ·{" "}
            <span className="text-foreground">Tailwind v4</span> ·{" "}
            <span className="text-foreground">shadcn/ui new-york</span>
          </span>
        </div>
      </footer>
    </>
  );
}

function ContactCell({
  icon: Icon,
  label,
  value,
  href,
  mono = false,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-rule/80 bg-card/50 px-5 py-4 shadow-inset-soft transition-colors duration-base ease-console hover:border-rule-strong/70">
      <Icon className="mt-0.5 size-4 shrink-0 text-moss" aria-hidden />
      <div className="flex min-w-0 flex-col gap-1">
        <dt className="label-mono text-muted-foreground">{label}</dt>
        <dd className="min-w-0">
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "inline-block max-w-full truncate text-sm text-foreground underline decoration-rule-strong underline-offset-4 transition-colors duration-fast ease-console hover:text-brand-strong hover:decoration-brand-strong focus-visible:text-brand-strong",
                mono && "font-mono"
              )}
            >
              {value}
            </a>
          ) : (
            <span className="text-sm text-foreground">{value}</span>
          )}
        </dd>
      </div>
    </div>
  );
}
