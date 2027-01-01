import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { sectionMeta, type SectionId } from "@/data/sections";
import { Reveal } from "@/components/sections/section-reveal";
import { SectionDrift } from "@/components/sections/section-drift";

/**
 * Shared section chrome. A calm left rail carries the index, label and live
 * readout, and becomes sticky on desktop so the reader always knows where
 * they are without a loud console strip.
 *
 * Stays a Server Component: `SectionHeading` receives the section id
 * explicitly instead of reading it from a React context, and `Reveal` is a
 * client leaf that renders server-rendered children without pulling this
 * module across the boundary.
 */

export function sectionHeadingId(id: SectionId): string {
  return `${id}-heading`;
}

type ShellProps = {
  id: SectionId;
  /** Live readout rendered under the label, e.g. "4 repos". */
  readout?: ReactNode;
  /** Band surface. Alternating bands break the page up without nesting cards. */
  tone?: "base" | "surface";
  className?: string;
  children: ReactNode;
};

export function SectionShell({
  id,
  readout,
  tone = "base",
  className,
  children,
}: ShellProps) {
  const meta = sectionMeta(id);

  return (
    <section
      id={id}
      aria-labelledby={sectionHeadingId(id)}
      className={cn(
        "skip-target relative border-b border-rule/60",
        tone === "surface" ? "bg-surface/80" : "bg-transparent",
        className
      )}
    >
      <div className="mx-auto w-full max-w-shell px-5 sm:px-6 lg:px-8">
        <div className="grid gap-x-12 gap-y-8 py-20 sm:py-24 lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-x-14 lg:gap-y-0 lg:py-28">
          <div className="lg:sticky lg:top-28 lg:self-start lg:border-r lg:border-rule lg:pr-8">
            <SectionDrift range={14}>
              <Reveal index={0}>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="numeric label-mono text-brand-strong">
                      {meta.index}
                    </span>
                    <span aria-hidden className="h-px w-6 bg-rule-strong" />
                    <span className="label-mono text-muted-foreground">
                      {meta.label}
                    </span>
                  </div>
                  {readout ? (
                    <p className="numeric label-mono text-muted-foreground">
                      {readout}
                    </p>
                  ) : null}
                </div>
              </Reveal>
            </SectionDrift>
          </div>
          <Reveal index={1} className="flex min-w-0 flex-col gap-8 lg:gap-10">
            {children}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/** One heading scale for every section — fluid so it never wraps badly. */
export function SectionHeading({
  id,
  children,
  className,
}: {
  id: SectionId;
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2
      id={sectionHeadingId(id)}
      className={cn(
        "headline max-w-[20ch] text-[clamp(2rem,4.6vw,3rem)] leading-[1.05] text-foreground",
        className
      )}
    >
      {children}
    </h2>
  );
}

/** Supporting line under a section heading. */
export function SectionLede({ children }: { children: ReactNode }) {
  return (
    <p className="prose-body text-base leading-relaxed text-muted-foreground md:text-lg">
      {children}
    </p>
  );
}
