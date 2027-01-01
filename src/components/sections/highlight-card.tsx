import { ArrowUpRight, BookOpen, Code, Package, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AssetImage } from "@/components/ui/asset-image";
import type { Highlight, HighlightLink } from "@/data/highlights";

/**
 * Featured flashcard used inside the About section. One soft rounded panel
 * carries the release, with a single map-sheet plate beside it. No rail, no
 * index, no badges or spec lists.
 */

const LINK_ICONS: Record<NonNullable<HighlightLink["icon"]>, LucideIcon> = {
  docs: BookOpen,
  package: Package,
  code: Code,
};

export function HighlightCard({ highlight }: { highlight: Highlight }) {
  const [primary, ...secondary] = highlight.links;
  const PrimaryIcon = primary?.icon ? LINK_ICONS[primary.icon] : null;

  return (
    <div className="relative isolate">
      <div
        aria-hidden
        className="absolute -inset-3 -z-10 rounded-[2.6rem] bg-gradient-to-br from-primary/12 via-transparent to-moss/15 blur-2xl"
      />
      <article className="relative grid overflow-hidden rounded-[2rem] border border-rule-strong/60 bg-card shadow-lift lg:grid-cols-[minmax(0,1fr)_27rem]">
        <div className="flex min-w-0 flex-col justify-center gap-5 p-7 sm:p-10 lg:p-12">
          <div className="flex flex-col gap-2.5">
            <h2 className="headline text-[clamp(2.5rem,5.5vw,4rem)] leading-[0.95] text-foreground">
              {highlight.title}
            </h2>
            <p className="font-heading text-lg leading-snug text-brand-strong sm:text-xl">
              {highlight.tagline}
            </p>
          </div>

          <p className="prose-body text-base leading-relaxed text-foreground/85">
            {highlight.blurb}
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-1">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              {primary ? (
                <Button size="lg" asChild>
                  <a
                    href={primary.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {PrimaryIcon ? <PrimaryIcon data-icon="inline-start" /> : null}
                    {primary.label}
                    <ArrowUpRight data-icon="inline-end" />
                  </a>
                </Button>
              ) : null}

              {secondary.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable group/link inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground underline decoration-rule-strong underline-offset-4 transition-colors duration-fast ease-console hover:text-brand-strong hover:decoration-brand-strong focus-visible:text-brand-strong"
                >
                  {link.label}
                  <ArrowUpRight
                    className="size-3.5 transition-transform duration-base ease-console group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover/link:translate-x-0 motion-reduce:group-hover/link:-translate-y-0"
                    aria-hidden
                  />
                </a>
              ))}
            </div>

            {highlight.install ? (
              <code className="rounded-full border border-rule bg-background/70 px-3 py-1.5 font-mono text-xs text-muted-foreground">
                <span aria-hidden className="text-moss">
                  $
                </span>{" "}
                {highlight.install}
              </code>
            ) : null}
          </div>
        </div>

        <div className="flex items-center justify-center border-t border-rule/70 bg-surface/60 p-5 sm:p-7 lg:border-l lg:border-t-0">
          <div className="relative aspect-[1600/1131] w-full overflow-hidden rounded-2xl border border-rule bg-background shadow-soft">
            <AssetImage
              path={highlight.image.src}
              alt={highlight.image.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 27rem"
              className="bg-background"
            />
          </div>
        </div>
      </article>
    </div>
  );
}
