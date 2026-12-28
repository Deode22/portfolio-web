import { siteCopy } from "./profile";

export type HighlightLink = {
  label: string;
  href: string;
  icon?: "docs" | "package" | "code";
};

export type Highlight = {
  id: string;
  title: string;
  tagline: string;
  blurb: string;
  /** Shell command shown inline as a quiet mono note. */
  install?: string;
  /** First link is the primary action; the rest render as quiet text links. */
  links: HighlightLink[];
  image: {
    src: string;
    alt: string;
  };
};

export const highlights: Highlight[] = [
  {
    id: "cartocanvas",
    title: "CartoCanvas",
    tagline: "Print-ready cartographic sheets as code.",
    blurb:
      "A pure-Python layout engine that turns rasters, vector geometries and basemaps into complete A4/A3 map sheets. Vector PDF and high-DPI PNG come from one measured composition — with ISO 5457 / ISO 7200 templates, real font metrics and no ArcPy or PyQGIS.",
    install: "pip install cartocanvas",
    links: [
      {
        label: "Documentation",
        href: "https://cartocanvas.nemoralis.dev",
        icon: "docs",
      },
      { label: "PyPI", href: "https://pypi.org/project/cartocanvas/" },
      { label: "GitHub", href: `${siteCopy.github}/cartocanvas` },
    ],
    image: {
      src: "about/cartocanvas.jpg",
      alt: "CartoCanvas ISO 7200 map sheet showing terrain ruggedness index over satellite imagery",
    },
  },
];
