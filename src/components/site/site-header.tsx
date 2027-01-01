"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useMotionValueEvent, useScroll } from "motion/react";
import { Code, Briefcase } from "lucide-react";

import { entranceCopy } from "@/data/entrance";
import { siteCopy } from "@/data/profile";
import { sections } from "@/data/sections";
import { replayIntro } from "@/components/entrance/intro-events";
import { cn } from "@/lib/utils";

/**
 * Sticky field-notebook header. The section indices are not decoration: they
 * match the per-section rail, and the nav tracks which section owns the
 * viewport so the index doubles as a position readout. The leading `00` entry
 * replays the intro bloom and is not part of the scroll-spy set.
 */
export function SiteHeader() {
  const [activeId, setActiveId] = useState<string>(sections[0].id);
  const { scrollY } = useScroll();

  /**
   * The active index is derived from scroll position, so it reads Motion's
   * scroll value instead of subscribing to `scroll` directly. A raw scroll
   * listener runs on every frame of the gesture; `useScroll` batches to its own
   * frame loop and hands us the position already, which is also the value the
   * rest of the page animates from. `resize` is still needed on its own because
   * the viewport line below is measured in pixels.
   */
  useEffect(() => {
    const compute = () => {
      const line = window.innerHeight * 0.28;
      let current = sections[0].id;
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top - line <= 0) current = s.id;
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
      if (atBottom) current = sections[sections.length - 1].id;
      setActiveId(current);
    };

    const initial = requestAnimationFrame(compute);
    window.addEventListener("resize", compute);

    return () => {
      cancelAnimationFrame(initial);
      window.removeEventListener("resize", compute);
    };
  }, []);

  useMotionValueEvent(scrollY, "change", () => {
    const line = window.innerHeight * 0.28;
    let current = sections[0].id;
    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el && el.getBoundingClientRect().top - line <= 0) current = s.id;
    }
    const atBottom =
      window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
    if (atBottom) current = sections[sections.length - 1].id;
    setActiveId(current);
  });

  return (
    <>
      <header
        data-reveal
        style={{ transitionDelay: "40ms" }}
        className="sticky top-0 z-30 border-b border-rule/60 bg-background/75 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60"
      >
        <div className="mx-auto flex h-16 w-full max-w-shell items-center gap-6 px-5 sm:px-6 lg:px-8">
          <a
            href="#hero"
            className="pressable group inline-flex shrink-0 items-center gap-2.5 rounded-none text-foreground transition-colors duration-fast ease-console hover:text-brand-strong focus-visible:text-brand-strong"
          >
            <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden border border-rule-strong/70 bg-background transition-colors duration-fast ease-console group-hover:border-moss/50">
              <Image
                src="/images/brand-mark.png"
                alt=""
                width={32}
                height={32}
                className="size-full object-cover"
              />
            </span>
            <span className="label-mono">
              DFV<span className="text-brand-strong">.field</span>
            </span>
          </a>

          <nav className="ml-auto hidden lg:block" aria-label="Sections">
            <ul className="flex items-center gap-1">
              <li>
                <button
                  type="button"
                  onClick={replayIntro}
                  aria-label={entranceCopy.replayAria}
                  aria-keyshortcuts={entranceCopy.replayKey}
                  title={entranceCopy.replayAria}
                  className="label-mono pressable group inline-flex items-baseline gap-1.5 rounded-none px-3 py-2 text-muted-foreground transition-colors duration-fast ease-console hover:bg-accent hover:text-foreground focus-visible:text-foreground"
                >
                  <span className="numeric text-brand-strong">
                    {entranceCopy.replayIndex}
                  </span>
                  {entranceCopy.replayLabel}
                </button>
              </li>
              {sections.map((s) => {
                const isActive = activeId === s.id;
                return (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "label-mono pressable inline-flex items-baseline gap-1.5 rounded-none px-3 py-2 transition-colors duration-fast ease-console",
                        isActive
                          ? "bg-accent text-foreground"
                          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                      )}
                    >
                      <span className="numeric text-brand-strong">
                        {s.index}
                      </span>
                      {s.navLabel}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <nav
            className="ml-auto flex items-center gap-1.5 lg:ml-0"
            aria-label="Social"
          >
            <a
              href={siteCopy.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="pressable inline-flex size-9 items-center justify-center rounded-none border border-rule/70 bg-card/50 text-muted-foreground transition-colors duration-fast ease-console hover:border-brand-strong/50 hover:text-foreground focus-visible:text-foreground"
            >
              <Code className="size-4" aria-hidden />
            </a>
            <a
              href={siteCopy.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="pressable inline-flex size-9 items-center justify-center rounded-none border border-rule/70 bg-card/50 text-muted-foreground transition-colors duration-fast ease-console hover:border-brand-strong/50 hover:text-foreground focus-visible:text-foreground"
            >
              <Briefcase className="size-4" aria-hidden />
            </a>
          </nav>
        </div>
      </header>

      {/* Below `lg` the section index becomes its own scrollable strip rather
          than a second overlay. */}
      <nav
        data-reveal
        style={{ transitionDelay: "80ms" }}
        className="sticky top-16 z-30 border-b border-rule/60 bg-background/80 backdrop-blur-xl lg:hidden"
        aria-label="Sections"
      >
        <ul className="mx-auto flex w-full max-w-shell items-center gap-1 overflow-x-auto px-5 py-2 [scrollbar-width:none] sm:px-6 lg:px-8 [&::-webkit-scrollbar]:hidden">
          <li>
            <button
              type="button"
              onClick={replayIntro}
              aria-label={entranceCopy.replayAria}
              aria-keyshortcuts={entranceCopy.replayKey}
              className="label-mono pressable flex items-baseline gap-1.5 rounded-none px-2.5 py-1.5 whitespace-nowrap text-muted-foreground transition-colors duration-fast ease-console hover:bg-accent hover:text-foreground focus-visible:text-foreground"
            >
              <span className="numeric text-brand-strong">
                {entranceCopy.replayIndex}
              </span>
              {entranceCopy.replayLabel}
            </button>
          </li>
          {sections.map((s) => {
            const isActive = activeId === s.id;
            return (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "label-mono pressable flex items-baseline gap-1.5 rounded-none px-2.5 py-1.5 whitespace-nowrap transition-colors duration-fast ease-console",
                    isActive
                      ? "bg-accent text-foreground"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                  )}
                >
                  <span className="numeric text-brand-strong">{s.index}</span>
                  {s.navLabel}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
