"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import type { AsciiSlug } from "@/data/ascii";
import type { AsciiPieceModule } from "ascii-magic-art/runtime/player.js";

/**
 * Client wrapper around ascii-magic-art's canvas player.
 *
 * - Pieces are imported statically per slug so Turbopack can bundle them.
 * - The font size is fitted to the container width with a ResizeObserver, so
 *   the canvas always lands edge-to-edge inside its frame.
 * - `mono` remaps the piece palette to the CSS ink colour, letting the living
 *   artwork share the site's sand / moss palette while keeping its motion.
 * - Playback pauses off screen and holds a still frame for reduced motion
 *   (handled inside the player runtime itself).
 */
const CELL_W = 0.602;

const PIECES: Record<
  AsciiSlug,
  { cols: number; rows: number; load: () => Promise<AsciiPieceModule> }
> = {
  "growing-tree": {
    cols: 90,
    rows: 36,
    load: () => import("ascii-magic-art/pieces/growing-tree.js"),
  },
  "wireframe-globe": {
    cols: 60,
    rows: 30,
    load: () => import("ascii-magic-art/pieces/wireframe-globe.js"),
  },
  "fern-fractal": {
    cols: 90,
    rows: 38,
    load: () => import("ascii-magic-art/pieces/fern-fractal.js"),
  },
  "mountain-sunrise": {
    cols: 96,
    rows: 36,
    load: () => import("ascii-magic-art/pieces/mountain-sunrise.js"),
  },
};

type Props = {
  piece: AsciiSlug;
  /** Accessible name for the artwork. */
  label: string;
  /** Optional DOM id for the artwork wrapper (scroll targets). */
  id?: string;
  /** Window event name that restarts playback from frame zero. */
  replayEvent?: string;
  /** Force a single ink colour (remaps the piece palette to CSS `color`). */
  mono?: boolean;
  /** Colouring class used for the ink, e.g. `text-moss`. */
  inkClassName?: string;
  /** Re-draw the piece in another character set (dots, dense, binary…). */
  look?: string;
  /** Playback speed multiplier. */
  speed?: number;
  /** Largest font size in px. The piece scales down to fit its container. */
  maxSize?: number;
  className?: string;
};

export function AsciiArt({
  piece,
  label,
  id,
  replayEvent,
  mono = false,
  inkClassName = "text-brand-strong",
  look,
  speed = 1,
  maxSize = 12,
  className,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const def = PIECES[piece];
  const [session, setSession] = useState(0);

  useEffect(() => {
    if (!replayEvent) return;
    const onReplay = () => setSession((n) => n + 1);
    window.addEventListener(replayEvent, onReplay);
    return () => window.removeEventListener(replayEvent, onReplay);
  }, [replayEvent]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const pre = preRef.current;
    if (!wrap || !pre) return;

    let cancelled = false;
    let stop: (() => void) | undefined;

    const fit = () => {
      const width = wrap.clientWidth;
      if (!width) return;
      const size = Math.min(maxSize, Math.max(2.5, width / (def.cols * CELL_W)));
      pre.style.fontSize = `${size}px`;
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(wrap);

    void Promise.all([def.load(), import("ascii-magic-art/runtime/player.js")])
      .then(([mod, runtime]) => {
        if (cancelled) return;

        let playable: AsciiPieceModule = mod;
        if (mono && mod.meta.palette) {
          const ink = getComputedStyle(pre).color;
          const palette = Object.fromEntries(
            Object.keys(mod.meta.palette).map((key) => [key, ink])
          );
          playable = { ...mod, meta: { ...mod.meta, palette } };
        }

        stop = runtime.play(pre, playable, {
          speed,
          look: {
            look,
            mono: mono || undefined,
          },
        });
      })
      .catch(() => {
        // Decorative artwork: if the chunk fails, the frame stays empty.
      });

    return () => {
      cancelled = true;
      observer.disconnect();
      stop?.();
    };
  }, [def, look, maxSize, mono, speed, session]);

  return (
    <div
      ref={wrapRef}
      id={id}
      role="img"
      aria-label={label}
      style={{
        maxWidth: `${Math.round(def.cols * CELL_W * maxSize)}px`,
        aspectRatio: `${(def.cols * CELL_W) / def.rows}`,
      }}
      className={cn("mx-auto w-full overflow-hidden", className)}
    >
      <pre
        ref={preRef}
        aria-hidden="true"
        className={cn(
          "m-0 select-none whitespace-pre font-mono leading-none",
          inkClassName
        )}
      />
    </div>
  );
}
