"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { entranceCopy } from "@/data/entrance";
import { siteCopy } from "@/data/profile";
import type { AsciiBloomController } from "./ascii-bloom";
import { INTRO_REPLAY_EVENT } from "./intro-events";

type Phase = "growing" | "ready" | "exiting" | "done";

const TIME_SCALE = 1.28;
const HOLD_MS = 900;
const EXIT_MS = 900;

/**
 * First-load canopy sequence. The overlay is server-rendered visible so there
 * is no flash of the hero before the canvas boots; the bloom engine itself is
 * imported on the client only, exactly like the MapLibre canvas.
 *
 * Motion rules:
 * - The document gets `data-intro="active"` while the overlay is up so the
 *   hero stays staged underneath, then `data-intro="done"` when the wipe starts.
 *   Hero reveals are pure CSS transitions on transform/opacity/clip-path.
 * - Reduced-motion visitors never see the overlay (CSS hides it on the first
 *   paint and the effect exits without booting the engine).
 * - Any key or click skips immediately; the overlay never traps the visitor.
 */
export function EntranceIntro() {
  const [phase, setPhase] = useState<Phase>("growing");
  const [visible, setVisible] = useState(true);
  const [session, setSession] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const controllerRef = useRef<AsciiBloomController | null>(null);
  const timersRef = useRef<number[]>([]);
  const exitingRef = useRef(false);
  const mountedRef = useRef(true);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const beginExit = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    clearTimers();
    document.documentElement.style.overflow = "";
    document.documentElement.dataset.intro = "done";
    setPhase("exiting");
    const id = window.setTimeout(() => {
      if (!mountedRef.current) return;
      controllerRef.current?.destroy();
      controllerRef.current = null;
      setVisible(false);
      setPhase("done");
    }, EXIT_MS);
    timersRef.current.push(id);
  }, [clearTimers]);

  const startReplay = useCallback(() => {
    clearTimers();
    exitingRef.current = false;
    document.documentElement.style.overflow = "";
    window.scrollTo(0, 0);
    setPhase("growing");
    setVisible(true);
    setSession((n) => n + 1);
  }, [clearTimers]);

  useEffect(() => {
    window.addEventListener(INTRO_REPLAY_EVENT, startReplay);
    return () => window.removeEventListener(INTRO_REPLAY_EVENT, startReplay);
  }, [startReplay]);

  useEffect(() => {
    if (visible) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== entranceCopy.replayKey) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      startReplay();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, startReplay]);

  useEffect(() => {
    mountedRef.current = true;
    exitingRef.current = false;
    clearTimers();

    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const reduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (reduced) {
      document.documentElement.dataset.intro = "done";
      const id = window.setTimeout(() => {
        setVisible(false);
        setPhase("done");
      }, 0);
      return () => {
        mountedRef.current = false;
        window.clearTimeout(id);
        clearTimers();
      };
    }

    document.documentElement.dataset.intro = "active";
    document.documentElement.style.overflow = "hidden";

    let cancelled = false;
    void import("./ascii-bloom")
      .then((mod) => {
        if (cancelled || exitingRef.current) return;
        controllerRef.current = mod.createAsciiBloom({
          canvas,
          container: root,
          timeScale: TIME_SCALE,
          onProgress: (progress) => {
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${progress})`;
            }
          },
          onGrown: () => {
            if (cancelled || exitingRef.current) return;
            setPhase("ready");
            if (session === 0) {
              const id = window.setTimeout(() => beginExit(), HOLD_MS);
              timersRef.current.push(id);
            }
          },
        });
      })
      .catch(() => {
        if (!cancelled) beginExit();
      });

    return () => {
      cancelled = true;
      mountedRef.current = false;
      controllerRef.current?.destroy();
      controllerRef.current = null;
      clearTimers();
      if (document.documentElement.dataset.intro === "active") {
        document.documentElement.dataset.intro = "done";
        document.documentElement.style.overflow = "";
      }
    };
  }, [session, beginExit, clearTimers]);

  useEffect(() => {
    if (!visible) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Tab" || event.key.startsWith("F")) return;
      if (
        event.key === " " ||
        event.key.startsWith("Arrow") ||
        event.key === "PageDown" ||
        event.key === "PageUp" ||
        event.key === "Home" ||
        event.key === "End"
      ) {
        event.preventDefault();
      }
      beginExit();
    };
    const blockScroll = (event: Event) => {
      if (!exitingRef.current) event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", blockScroll, { passive: false });
    window.addEventListener("touchmove", blockScroll, { passive: false });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", blockScroll);
      window.removeEventListener("touchmove", blockScroll);
    };
  }, [visible, beginExit]);

  if (!visible) return null;

  const ready = phase === "ready" || phase === "exiting";

  return (
    <div
      ref={rootRef}
      data-entrance
      data-phase={phase}
      onClick={beginExit}
      className="fixed inset-0 z-40 overflow-hidden bg-background"
    >
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 block h-full w-full" />

      <div className="entrance-ui pointer-events-none absolute inset-0 flex flex-col justify-between p-5 sm:p-6 lg:px-8">
        <div className="flex items-center gap-4 border-b border-rule/80 pb-3">
          <span className="label-mono text-foreground">
            {entranceCopy.brand}
            <span className="text-brand-strong">{entranceCopy.brandSuffix}</span>
          </span>
          <span className="label-mono hidden text-muted-foreground sm:inline">
            {entranceCopy.sector}
          </span>
          <span aria-hidden className="h-px flex-1 bg-rule/70" />
          <span className="numeric label-mono text-muted-foreground">
            {siteCopy.coordinates}
          </span>
        </div>

        <div className="flex items-end justify-between gap-6 pb-1">
          <div className="flex min-w-0 flex-col gap-3">
            <p className="label-mono flex items-center gap-2 text-brand-strong">
              <span>{ready ? entranceCopy.ready : entranceCopy.growing}</span>
              <span
                aria-hidden
                className="entrance-caret inline-block h-3 w-1.5 bg-brand-strong"
              />
            </p>
            <div className="h-px w-36 overflow-hidden bg-rule sm:w-56">
              <div
                ref={progressRef}
                className="h-full w-full origin-left bg-brand-strong"
                style={{ transform: "scaleX(0)" }}
              />
            </div>
            <p className="label-mono max-w-[32ch] text-muted-foreground sm:max-w-none">
              {entranceCopy.hint}
            </p>
          </div>

          <button
            ref={skipRef}
            type="button"
            onClick={beginExit}
            className="label-mono pointer-events-auto shrink-0 border-b border-rule pb-1 text-foreground transition-colors duration-fast ease-console hover:border-brand-strong hover:text-brand-strong focus-visible:border-brand-strong focus-visible:text-brand-strong"
          >
            {entranceCopy.skipLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
