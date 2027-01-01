import { Suspense } from "react";
import { ArrowDownToLine, ArrowUpRight, Code, Briefcase, MapPin } from "lucide-react";

import { asciiCopy } from "@/data/ascii";
import { siteCopy } from "@/data/profile";
import { stats } from "@/data/stats";
import { highlights } from "@/data/highlights";
import { assetUrl, resolveAsset } from "@/lib/assets";
import { Button } from "@/components/ui/button";
import { AssetImage } from "@/components/ui/asset-image";
import { AsciiArt } from "@/components/ascii/ascii-art";
import { StatCounter } from "@/components/sections/hero-stat";
import { HighlightCard } from "@/components/sections/highlight-card";

export function HeroSection() {
  /**
   * Resolved by preferred filename, then by kind. A zero-byte PDF does not
   * count, so an empty placeholder file can never put a live download link on
   * the page, and renaming the file inside public/ does not require a code
   * change.
   */
  const cv = resolveAsset(siteCopy.cvPath, "pdf");
  const [firstName, ...rest] = siteCopy.name.split(" ");

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="skip-target relative isolate overflow-hidden border-b border-rule/60"
    >
      {/* Soft living mist behind the opening: moss above, clay below. */}
      <div aria-hidden className="mist-moss absolute inset-0 -z-10 opacity-80" />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-64 bg-gradient-to-t from-background to-transparent"
      />

      <div className="mx-auto w-full max-w-shell px-5 sm:px-6 lg:px-8">
        <div className="grid gap-12 pb-16 pt-12 sm:pt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16 lg:pb-24 lg:pt-24">
          <div className="flex min-w-0 flex-col">
            <h1
              id="hero-heading"
              data-reveal
              style={{ transitionDelay: "120ms" }}
              className="headline text-[clamp(2.9rem,8.5vw,5.75rem)] leading-[0.94] text-foreground"
            >
              {firstName}
              <br />
              <span className="text-brand-strong italic">{rest.join(" ")}</span>
            </h1>

            <p
              data-reveal
              style={{ transitionDelay: "190ms" }}
              className="mt-7 max-w-[26ch] font-heading text-xl leading-snug text-foreground whitespace-pre-line md:text-2xl"
            >
              {siteCopy.title}
            </p>

            <p
              data-reveal
              style={{ transitionDelay: "250ms" }}
              className="prose-body mt-6 text-lg leading-relaxed text-foreground/90 md:text-xl"
            >
              {siteCopy.valueProp}.
            </p>

            <p
              data-reveal
              style={{ transitionDelay: "310ms" }}
              className="prose-body mt-4 text-sm leading-relaxed text-muted-foreground md:text-base"
            >
              {siteCopy.description}
            </p>

            <div
              data-reveal
              style={{ transitionDelay: "370ms" }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <Button asChild size="lg">
                <a href={siteCopy.github} target="_blank" rel="noopener noreferrer">
                  <Code data-icon="inline-start" />
                  GitHub
                  <ArrowUpRight data-icon="inline-end" />
                </a>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <a
                  href={siteCopy.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Briefcase data-icon="inline-start" />
                  LinkedIn
                </a>
              </Button>
              {cv ? (
                <Button variant="ghost" size="lg" asChild>
                  <a href={assetUrl(cv.path)} target="_blank" rel="noopener noreferrer">
                    <ArrowDownToLine data-icon="inline-start" />
                    Download CV
                  </a>
                </Button>
              ) : null}
            </div>

            <div
              data-reveal
              style={{ transitionDelay: "430ms" }}
              className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-muted-foreground"
            >
              <span className="label-mono inline-flex items-center gap-2">
                <MapPin className="size-3.5 text-moss" aria-hidden />
                {siteCopy.locationShort}
              </span>
              <span aria-hidden className="hidden h-px w-6 bg-rule-strong sm:block" />
              <span className="numeric label-mono">{siteCopy.coordinates}</span>
            </div>
          </div>

          {/* Living specimen card: the ascii-magic tree grows through the
              seasons beside the portrait, echoing the entrance bloom. */}
          <div
            data-reveal="clip"
            style={{ transitionDelay: "220ms" }}
            className="relative mx-auto w-full max-w-md lg:mx-0 lg:max-w-none lg:justify-self-end"
          >
            <div
              aria-hidden
              className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-br from-moss/20 via-transparent to-primary/25 blur-2xl"
            />
            <figure className="relative overflow-hidden rounded-[2rem] border border-rule-strong/70 bg-card/80 p-4 shadow-lift backdrop-blur-sm sm:p-5">
              <div className="relative overflow-hidden rounded-[1.4rem] border border-rule bg-background/85">
                <div
                  aria-hidden
                  className="mist-clay pointer-events-none absolute inset-0 opacity-70"
                />
                <AsciiArt
                  piece={asciiCopy.hero.slug}
                  label={asciiCopy.hero.aria}
                  maxSize={8}
                  className="relative px-2 py-4 sm:px-4"
                />
              </div>

              <figcaption className="mt-4 flex flex-col gap-3 px-1 pb-1">
                <div className="flex items-center gap-3">
                  <span className="relative size-11 shrink-0 overflow-hidden rounded-full border border-rule-strong bg-surface">
                    <AssetImage
                      path={siteCopy.avatarPath}
                      alt={`${siteCopy.name}, ${siteCopy.title}`}
                      fill
                      preload
                      sizes="44px"
                      className="bg-surface"
                    />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="font-heading text-lg leading-tight text-foreground">
                      {asciiCopy.hero.title}
                    </span>
                    <span className="label-mono mt-1 text-moss">
                      {siteCopy.locationShort}
                    </span>
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {asciiCopy.hero.caption}
                </p>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Instrument readout — three measured figures on soft cards. */}
        <Suspense>
          <div
            data-reveal
            style={{ transitionDelay: "500ms" }}
            className="border-t border-rule/60 pt-8"
          >
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {stats.map((s) => (
                <StatCounter key={s.id} stat={s} />
              ))}
            </dl>
          </div>
        </Suspense>

        {/* About feature — the CartoCanvas flashcard lives inside About
            rather than as a separate section in the nav. */}
        <div
          data-reveal
          style={{ transitionDelay: "560ms" }}
          className="pb-16 pt-12 sm:pb-20 sm:pt-14 lg:pb-24 lg:pt-20"
        >
          <div className="flex flex-col gap-6">
            {highlights.map((highlight) => (
              <HighlightCard key={highlight.id} highlight={highlight} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
