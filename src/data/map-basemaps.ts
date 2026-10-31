/**
 * Basemap definitions.
 *
 * All copy for the basemap switcher lives here so the control components stay
 * free of hard-coded labels (see AGENTS.md). The style builder in
 * `src/lib/maplibre-style.ts` consumes `paint` / `terrain` / `pitch`, and the
 * toggle in `src/components/map/map-basemap-toggle.tsx` consumes the copy.
 *
 * Why two options:
 *   - `arcgis-3d` is the primary view: ArcGIS World Imagery draped over a real
 *     MapLibre terrain mesh, tilted and hillshaded.
 *   - `arcgis-satellite` is the secondary, flat plan view of the same imagery.
 *
 * MapLibre GL JS is a 2D/2.5D renderer: it has a real 3D terrain mesh, but no
 * globe or ArcGIS scene service. ArcGIS Terrain3D is LERC-encoded and cannot
 * feed MapLibre's `raster-dem` source, so the mesh comes from a keyless
 * Terrain-RGB DEM (Mapzen Terrain Tiles on AWS). The limitation is documented
 * in `docs/map.md`.
 */

export const basemapRasterPaintKeys = [
  "raster-saturation",
  "raster-brightness-min",
  "raster-brightness-max",
  "raster-contrast",
] as const;

export type BasemapRasterPaintKey = (typeof basemapRasterPaintKeys)[number];

export type BasemapRasterPaint = Record<BasemapRasterPaintKey, number>;

export type BasemapId = "arcgis-3d" | "arcgis-satellite";

export type MapBasemap = {
  id: BasemapId;
  /** Full name used by `aria-label` and the tooltip heading. */
  label: string;
  /** One-sentence description for the tooltip. */
  description: string;
  /** Credit line required by the tile providers. */
  attribution: string;
  /** Whether this basemap enables the MapLibre 3D terrain mesh. */
  terrain: boolean;
  /** Camera pitch in degrees while this basemap is active. */
  pitch: number;
  /** Vertical exaggeration of the terrain mesh (terrain basemaps only). */
  exaggeration?: number;
  /** Attenuation applied to the ArcGIS raster so it fits the palette. */
  paint: BasemapRasterPaint;
};

export const mapBasemaps: readonly MapBasemap[] = [
  {
    id: "arcgis-3d",
    label: "ArcGIS 3D terrain",
    description:
      "ArcGIS imagery over a tilted MapLibre terrain mesh. Rotate and tilt to read relief.",
    attribution:
      "Imagery © Esri, Maxar, Earthstar Geographics · Elevation © Mapzen Terrain Tiles (AWS Open Data)",
    terrain: true,
    pitch: 48,
    exaggeration: 1.35,
    paint: {
      "raster-saturation": -0.45,
      "raster-brightness-min": 0.02,
      "raster-brightness-max": 0.78,
      "raster-contrast": 0.08,
    },
  },
  {
    id: "arcgis-satellite",
    label: "ArcGIS satellite",
    description:
      "Flat, north-up ArcGIS imagery for reading position and context without terrain.",
    attribution:
      "Imagery © Esri, Maxar, Earthstar Geographics, USDA FSA, USGS, Aerogrid, IGN, GIS User Community",
    terrain: false,
    pitch: 0,
    paint: {
      "raster-saturation": -0.32,
      "raster-brightness-min": 0,
      "raster-brightness-max": 0.9,
      "raster-contrast": 0.05,
    },
  },
];

export const defaultBasemapId: BasemapId = "arcgis-3d";

export function isBasemapId(value: string): value is BasemapId {
  return mapBasemaps.some((basemap) => basemap.id === value);
}

export function basemapById(id: string): MapBasemap {
  return mapBasemaps.find((basemap) => basemap.id === id) ?? mapBasemaps[0];
}

/**
 * UI microcopy for the switcher. Kept beside the definitions so the component
 * has zero literal labels in JSX.
 */
export const basemapControlCopy = {
  groupLabel: "Basemap",
} as const;
