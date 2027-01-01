---
version: alpha
name: Bosque Vivo
description: An organic, calm field console for a forestry and geospatial engineer. Deep forest ink, warm bone text, clay and sage accents, straight hairline panels and living ASCII fields.
colors:
  canvas: "#0B0F0C"
  surface: "#141C16"
  surface-soft: "#18211A"
  ink: "#ECE8DC"
  ink-muted: "#A3AC9F"
  hairline: "#222C24"
  primary: "#9A5F37"
  on-primary: "#FBF7EE"
  error: "#C4563F"
  canvas-light: "#F3F0E6"
  surface-light: "#FBF9F2"
  surface-soft-light: "#E9E4D6"
  ink-light: "#16201A"
  ink-muted-light: "#58635A"
  hairline-light: "#D3CEBF"
  primary-light: "#8A5535"
  on-primary-light: "#FBF7EE"
  error-light: "#A33B28"
typography:
  display-lg:
    fontFamily: Space Grotesk
    fontSize: 64px
    fontWeight: 500
    lineHeight: 0.92
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Space Grotesk
    fontSize: 36px
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: -0.02em
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0.16em
  code:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 2px
  md: 4px
  lg: 8px
  xl: 12px
  full: 999px
spacing:
  sm: 8px
  md: 16px
  lg: 32px
motion:
  fast:
    duration: 120ms
    timingFunction: ease-out
  base:
    duration: 180ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  slow:
    duration: 320ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 44px
    padding: 0 24px
    shadow: none
  input:
    height: 40px
    padding: 0 14px
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: 24px
    shadow: none
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  badge:
    rounded: "{rounded.md}"
    padding: 3px 11px
---

## Overview
Bosque Vivo keeps the forestry-science clarity of a field console: straight
hairline panels, small corners, mono labels and Space Grotesk headlines, warmed
by deep forest ink, bone text and clay/sage accents. Living ASCII artwork from
the ascii-magic-art library gives the page its memorable moments without
softening the rectilinear instrument language.

## Colors
Deep forest ink canvas, warm bone ink, clay primary actions and a sage moss tint
used for gradients and living artwork. Muted text stays AA on both canvas and
surface. Line colour is a quiet green-tinted hairline, never pure grey.

## Typography
Space Grotesk gives headings the straight technical voice of the console. Inter
carries body copy and UI at a comfortable measure. JetBrains Mono is reserved
for measurements, data and small technical annotations.

## Layout
One 80rem shell, a calm left rail with a vertical hairline for section labels,
straight 1px ruled panels and generous vertical rhythm. Density varies: a wide
hero, a dense map workbench, quiet lists, then an open closing horizon.

## Elevation & Depth
Flat console depth: surfaces step from background to surface to card, separated
by 1px hairlines. No soft card shadows or large rounded corners; hover states
are subtle colour and border shifts.

## Shapes
Straight and restrained: 2–4px corners on buttons and controls, square plates
for portrait, map, images and ASCII frames. No pills and no large radii.

## Motion
Calm and smooth. Content settles on an exponential ease-out; living ASCII pieces
play only while in view and hold a still frame for reduced motion. The first-load
entrance is the original custom ASCII canopy bloom, replayable from `00 Tree` or
the `0` key, and skipped on interaction or reduced motion.

## Components
Primary actions are clay rectangles with cream text and small corners. Cards are
forest-green surfaces with hairline borders and no shadow. Labels are quiet mono
or small caps in warm sand.

## Do's and Don'ts
Do let the Space Grotesk headings and hairline panels carry the structure, keep
copy in data files, and use ASCII art as a living accent. Don't reintroduce
rounded pill cards, soft drop shadows or serif displays, and don't replace the
site's original ASCII canopy intro with a generated tree piece.
