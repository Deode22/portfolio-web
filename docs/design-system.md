# Design system — "Bosque Vivo"

An organic field notebook that came alive. The site keeps the forestry-science
clarity of the earlier console identity, but trades hard hairlines and mono
noise for soft rounded panels, generous space, warm serif headlines, and living
ASCII fields rendered with [`ascii-magic-art`](../DESIGN.md).

The token source of truth lives in `src/app/globals.css` (`.dark` is the default
theme; `:root` is the light fallback). `DESIGN.md` at the repo root records the
design intent and tokens in the copy-any-ui / design.md format.

## Palette

| Token                  | Dark (default) | Used for                                              |
| ---------------------- | -------------- | ----------------------------------------------------- |
| `--background`         | `#0B0F0C`      | deep forest ink canvas                                |
| `--surface`            | `#101611`      | alternating section bands                             |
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

| Role          | Family                                                        |
| ------------- | ------------------------------------------------------------- |
| Headings      | **Fraunces** (`--font-heading`, organic serif display)        |
| Body / UI     | **Inter** (`--font-sans`)                                     |
| Data / labels | **JetBrains Mono** (`--font-mono`) for measurements & code    |

All three load via `next/font/google` in `src/app/layout.tsx` with
`display: swap`. Fraunces is loaded with its `SOFT`, `WONK` and `opsz` axes so
headings keep an organic, editorial warmth. Mono is reserved for numbers,
labels, code and technical annotations, never as a costume for body copy.

Tailwind v4 `@utility` helpers in `globals.css`:

- `label-mono` — small uppercase mono with 0.16em tracking, for labels.
- `numeric` — tabular numerals so counters don't jiggle.
- `headline` — Fraunces display, weight 500, balanced wrapping.
- `prose-body` — measure cap (68ch) and `text-wrap: pretty`.
- `shadow-soft` / `shadow-lift` / `shadow-inset-soft` — layered soft elevation
  (offset + blur), never hard offset shadows.
- `mist-moss` / `mist-clay` — radial moss-and-clay washes behind the hero,
  specimen panels and closing horizon.
- `pressable` — subtle 0.985 active nudge gated on fine pointers.

## Geometry & surfaces

- `--radius: 0.75rem`; buttons are pills (`rounded-full`), cards `rounded-2xl`,
  feature panels `rounded-[2rem]`, map frame `rounded-2xl`.
- Borders are 1px `--rule` (or low-alpha `--rule/60`) with soft layered shadows
  carrying depth.
- No boxed-in hairline grids: features live in soft cards or open layouts.
- MapLibre controls, attribution and scale are themed from the palette in
  `globals.css` (unlayered rules, because the vendor CSS is unlayered).

## Living ASCII (ascii-magic-art)

`src/components/ascii/ascii-art.tsx` is a client wrapper around the
`ascii-magic-art` runtime player (`runtime/player.js`). It imports each piece
statically by slug so Turbopack bundles it, fits the font size to the container
with a `ResizeObserver`, and remaps the palette to the CSS ink colour when
`mono` is set. Playback pauses off-screen and holds a still frame for
`prefers-reduced-motion`.

Pieces currently on the page (copy/aria in `src/data/ascii.ts`):

| Where        | Piece             | Mode                |
| ------------ | ----------------- | ------------------- |
| Hero card    | `growing-tree`    | full colour         |
| Map heading  | `wireframe-globe` | mono moss           |
| Stack heading| `fern-fractal`    | mono moss           |
| Contact close| `mountain-sunrise`| full colour         |

The first-load entrance (`src/components/entrance/`) still runs its own custom
ASCII canopy bloom and shares the forest-ink background `#0B0F0C`.

## Section rhythm

`src/data/sections.ts` remains the single source of truth for section order,
index (`01`–`07`) and label. `SectionShell` renders a calm left rail (index,
hairline dash, label, optional readout) that becomes sticky on desktop, plus the
content column and section heading. Sections alternate `bg-transparent` and
`bg-surface/80` bands with quiet `border-rule/60` separators. The shell stays a
Server Component.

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
- All palette pairings used for text meet WCAG AA (see palette table above).
- Contrast, focus, reduced motion and no-WebGL paths are unchanged in intent
  from the previous system.
