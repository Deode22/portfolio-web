/**
 * Copy and catalogue for every ascii-magic-art piece on the page. The
 * component reads these slugs; no piece name is hard-coded in JSX.
 */
export type AsciiSlug =
  | "growing-tree"
  | "wireframe-globe"
  | "fern-fractal"
  | "mountain-sunrise";

export type AsciiEntry = {
  slug: AsciiSlug;
  /** Spoken description for assistive tech. */
  aria: string;
  title: string;
  caption: string;
};

export const treeReplay = {
  index: "00",
  label: "Tree",
  aria: "Scroll to the living canopy and replay its animation",
  key: "0",
} as const;

export const asciiCopy: Record<"hero" | "map" | "stack" | "horizon", AsciiEntry> = {
  hero: {
    slug: "growing-tree",
    aria: "Animated ASCII tree growing from a seed through the seasons",
    title: "Living canopy",
    caption:
      "A field specimen read through the seasons — seed, leaf, gold, then back to soil.",
  },
  map: {
    slug: "wireframe-globe",
    aria: "Slow-turning wireframe globe drawn in ASCII",
    title: "Planetary view",
    caption: "One parcel of a turning world.",
  },
  stack: {
    slug: "fern-fractal",
    aria: "Self-similar ASCII fern fronds unrolling from fiddleheads",
    title: "Field flora",
    caption: "Pattern that repeats from frond to field.",
  },
  horizon: {
    slug: "mountain-sunrise",
    aria: "Sunrise climbing behind layered mountain ranges drawn in ASCII",
    title: "Next ridge",
    caption: "Every dataset ends at a horizon — there is always another ridge to read.",
  },
};
