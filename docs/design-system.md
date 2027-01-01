# Design system — "Bosque Vivo"

An organic field console: the straight, hairline-bordered instrument language of
the original site, warmed by a deep forest-ink palette and living ASCII fields
rendered with [`ascii-magic-art`](../DESIGN.md).

The token source of truth lives in `src/app/globals.css` (`.dark` is the default
theme; `:root` is the light fallback). `DESIGN.md` at the repo root records the
design intent and tokens in the copy-any-ui / design.md format.

## Palette

| Token                  | Dark (default) | Used for                                              |
| ---------------------- | -------------- | ----------------------------------------------------- |
| `--background`         | `#0B0F0C`      | deep forest ink canvas                                |
| `--surface`            | `#101611`      | alternating section bands and nested plates           |
| `--card`               | `#141C16`      | cards, panels, map sidebar                            |
| `--surface-raised`     | `#1A241C`      | active / popped surfaces                              |
| `--foreground`         | `#ECE8DC`      | primary bone text (15.8:1)                            |
| `--muted-foreground`   | `#A3AC9F`      | secondary text (8.2:1 over background)                |
| `--primary`            | `#9A5F37`      | clay CTA background (4.8:1 with cream text)           |
| `--primary-foreground` | `#FBF7EE`      | text on clay                                          |
| `--brand-strong`       | `#D9A373`      | warm sand small labels, links, focus ring (8.7:1)     |
| `--moss`               | `#93B07E`      | organic accent: gradients, dots, ASCII ink, readouts  |
| `--rule` / `--rule-strong` | `#222C24` / `#3A4A3F` | quiet hairlines and interactive edges     |
| `--ring`               | `#D9A373`      | global `:focus-visible` outline                       |

Light mode mirrors the same roles on warm paper (`--background: #F3F0E6`,
`--foreground: #16201A`, `--primary: #8A5535`, `--moss: #4F6B44`). Every pairing
clears WCAG AA: main text ≥ 14:1, muted ≥ 5.5:1, sand labels ≥ 7:1, clay CTA
≥ 5.7:1.

Named surfaces (`--surface`, `--surface-raised`, `--rule`, `--rule-strong`) stay
as semantic aliases over the shadcn tokens so components read as intent rather
than as slot names.

## Typography

| Role          | Family                                                          |
| ------------- | --------------------------------------------------------------- |
| Headings      | **Space Grotesk** (`--font-heading`, straight console display)   |
| Body / UI     | **Inter** (`--font-sans`)                                       |
| Data / labels | **JetBrains Mono** (`--font-mono`) for measurements & code      |

All three load via `next/font/google` in `src/app/layout.tsx` with
`display: swap`. Mono is reserved for numbers, labels, code and technical
annotations, never as a costume for body copy.

Tailwind v4 `@utility` helpers in `globals.css`:

- `label-mono` — small uppercase mono with 0.16em tracking, for labels.
- `numeric` — tabular numerals so counters don't jiggle.
- `headline` — Space Grotesk display, balanced wrapping, tight tracking.
- `prose-body` — measure cap (68ch) and `text-wrap: pretty`.
- `phosphor-bleed` — the single ambient effect: a low-opacity moss/clay wash
  behind the hero, over a hairline column grid (`rule-grid`).
- `pressable` — subtle 0.985 active nudge gated on fine pointers.

## Geometry & surfaces

- `--radius: 0.25rem`: straight console corners. Buttons and controls use the
  small built-in radii, cards stay square to hairline-bordered, no pills and no
  large rounded panels.
- Depth is flat: surface steps (`background → surface → card`) plus 1px
  `var(--border)` hairlines; no soft card shadows.
- Portrait, project thumbnails, map frame, ASCII plates and contact cells are
  square plates.
- MapLibre controls, attribution and scale are themed from the palette in
  `globals.css` (unlayered rules, because the vendor CSS is unlayered) and keep
  2px console corners.

## Living ASCII (ascii-magic-art)

`src/components/ascii/ascii-art.tsx` is a client wrapper around the
`ascii-magic-art` runtime player (`runtime/player.js`). It imports each piece
statically by slug so Turbopack bundles it, fits the font size to the container
with a `ResizeObserver`, and remaps the palette to the CSS ink colour when
`mono` is set. Playback pauses off-screen and holds a still frame for
`prefers-reduced-motion`.

Pieces currently on the page (copy/aria in `src/data/ascii.ts`):

| Where             | Piece             | Mode        |
| ----------------- | ----------------- | ----------- |
| Hero under photo  | `satellite-orbit` | full colour |
| Map heading       | `wireframe-globe` | mono moss   |
| Projects heading  | `git-branching`   | mono moss   |
| Experience heading| `timeline`        | mono moss   |
| Pipeline heading  | `data-flow`       | mono moss   |
| Stack heading     | `fern-fractal`    | mono moss   |
| Contact close     | `mountain-sunrise`| full colour |

`SectionAsciiFigure` (`src/components/ascii/section-figure.tsx`) is the shared
heading-side wrapper: a 22rem column, mono moss ink, small 15–16px caption in
mono, hidden below `lg`.

The first-load entrance (`src/components/entrance/`) is the original custom
ASCII canopy bloom written for this site (it lives in `ascii-bloom.js`, shares
the `#0B0F0C` forest-ink background, and plays over a staged hero reveal). The
header's `00 Tree` nav item and the `0` key replay that same intro at any time
(`replayIntro()` dispatches `INTRO_REPLAY_EVENT`). It is skipped on click, any
key, or under `prefers-reduced-motion`.

## Section rhythm

`src/data/sections.ts` remains the single source of truth for section order,
index (`01`–`07`) and label. `SectionShell` renders the clean console rail: a
boxed hairline index chip above the section label, a vertical hairline and
sticky positioning on desktop, followed by the content column. Readout captions
(counts, sites) were removed so the enumerator stays quiet. Sections alternate
`bg-background` and `bg-surface` bands separated by 1px `border-rule`. The shell
stays a Server Component.

The recovered Bosque Vivo layer keeps every panel rectilinear: the frosted
console header uses square active tabs and the unframed favicon brand mark
(extracted to `public/images/brand-mark.png`), stats sit in straight `bg-card/60` hairline
cards, projects/experience/stack/pipeline/contact use straight hairline
surfaces with moss and sand accents, the map chrome is themed from the palette,
and feature cards keep only their soft mist glow behind a square frame. The
hero has no status bar or caption under the portrait: location and coordinates
sit as a quiet meta row directly below the description, the portrait stays in a
square 4:5 plate, and Space Grotesk remains the single display voice.

## Motion

- Tokens: `duration-fast` 120ms, `duration-base` 180ms, `duration-slow` 320ms,
  exponential ease-out `--ease-console` (`cubic-bezier(0.22, 1, 0.36, 1)`).
- Hero stat counters count up once on `useInView` (with reduced-motion bypass).
- Pipeline stroke draws in on `whileInView`; stage cards transition colour.
- Section reveals use only transform/opacity with `once: true`, 0.7s, staggered.
- ASCII pieces animate on canvas only while visible; reduced motion holds the
  first frame. The global reduced-motion block also collapses transitions.

## Accessibility

- `lang="en"`, skip-link to `#main` as first focusable element.
- Global `:focus-visible` outline 2px solid `var(--ring)` with 2px offset.
- ASCII artwork is exposed as `role="img"` with a descriptive `aria-label`;
  its `<pre>`/`<canvas>` internals are `aria-hidden`.
- Map keeps `role="application"` on the MapLibre surface, a labelled
  `ToggleGroup` layer switch, and the plain-HTML `FeatureTable` fallback.
- All palette pairings used for text meet WCAG AA.
- Contrast, focus, reduced motion and no-WebGL paths are preserved.
