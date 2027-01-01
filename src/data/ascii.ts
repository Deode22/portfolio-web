/**
 * Copy and catalogue for every ascii-magic-art piece on the page. The
 * component reads these slugs; no piece name is hard-coded in JSX.
 */
export type AsciiSlug =
  | "satellite-orbit"
  | "wireframe-globe"
  | "git-branching"
  | "timeline"
  | "data-flow"
  | "fern-fractal"
  | "mountain-sunrise";

export type AsciiEntry = {
  slug: AsciiSlug;
  /** Spoken description for assistive tech. */
  aria: string;
  title: string;
  caption: string;
};

export const asciiCopy: Record<
  "hero" | "map" | "projects" | "experience" | "pipeline" | "stack" | "horizon",
  AsciiEntry
> = {
  hero: {
    slug: "satellite-orbit",
    aria: "Satellite orbiting a cloudy planet drawn in ASCII",
    title: "Orbital pass",
    caption: "Earth observation in motion.",
  },
  map: {
    slug: "wireframe-globe",
    aria: "Slow-turning wireframe globe drawn in ASCII",
    title: "Planetary view",
    caption: "One parcel of a turning world.",
  },
  projects: {
    slug: "git-branching",
    aria: "Commit graph drawing feature branches in ASCII",
    title: "Commit graph",
    caption: "Small tools, branched and shipped.",
  },
  experience: {
    slug: "timeline",
    aria: "Timeline marker revealing milestones drawn in ASCII",
    title: "Milestones",
    caption: "The route so far.",
  },
  pipeline: {
    slug: "data-flow",
    aria: "Animated data pipeline diagram drawn in ASCII",
    title: "Data flow",
    caption: "From source to delivery.",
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
