---
version: alpha
name: Bosque Vivo
description: An organic, calm field-notebook interface for a forestry and geospatial engineer. Deep forest ink, warm bone text, clay and sage accents, soft paper-like surfaces and living ASCII fields.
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
    fontFamily: Fraunces
    fontSize: 64px
    fontWeight: 500
    lineHeight: 0.95
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Fraunces
    fontSize: 36px
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: -0.015em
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
    letterSpacing: 0.14em
  code:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 6px
  md: 12px
  lg: 20px
  xl: 28px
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
    duration: 200ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  slow:
    duration: 420ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: 999px
    height: 44px
    padding: 0 22px
    shadow: none
  input:
    height: 40px
    padding: 0 14px
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: 24px
    shadow: 0 1px 2px rgba(0, 0, 0, 0.24), 0 18px 40px -24px rgba(0, 0, 0, 0.55)
    borderWidth: 1px
    borderColor: "{colors.hairline}"
  badge:
    rounded: 999px
    padding: 3px 11px
---

## Overview
Bosque Vivo is a field notebook that came alive: calm, organic and professional.
It keeps the forestry-science clarity of the previous console identity, but trades
harsh hairlines and mono noise for soft rounded panels, generous space, warm serif
headlines and living ASCII fields rendered with the ascii-magic-art library.

## Colors
Deep forest ink canvas, warm bone ink, clay primary actions and a sage moss tint
used for gradients and living artwork. Muted text stays AA on both canvas and
surface. Line colour is a quiet green-tinted hairline, never pure grey.

## Typography
Fraunces gives headings an organic, editorial warmth. Inter carries body copy and
UI at a comfortable measure. JetBrains Mono is reserved for measurements, data
and the small technical annotations where it does real work.

## Layout
One 80rem shell, a calm left rail for section labels, generous vertical rhythm
and softer bands. Density varies: a wide hero, a dense map workbench, quiet
lists, then an open closing horizon.

## Elevation & Depth
Depth comes from soft layered shadows plus one-step surface changes. Borders
are hairline and low contrast; hover lifts are subtle and never hard-offset.

## Shapes
Rounded, organic corners: 12px controls, 20px cards, 28px feature panels and
pill buttons. Images and map surfaces share the same radius family.

## Motion
Calm and smooth. Content settles on an exponential ease-out; living ASCII pieces
play only while in view and hold a still frame for reduced motion.

## Components
Primary actions are clay pills with cream text. Cards are forest-green surfaces
with hairline borders and soft shadows. Labels are quiet mono or small caps in
warm sand, not loud console prefixes.

## Do's and Don'ts
Do let the serif headings lead, keep copy in data files, and use ASCII art as a
living accent. Don't reintroduce "//" console noise, stacked hairlines, pure
black, or hard offset shadows.
