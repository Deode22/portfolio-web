import type { Map as MLMap, StyleSpecification } from "maplibre-gl";

import {
  basemapById,
  basemapRasterPaintKeys,
  defaultBasemapId,
  type BasemapId,
} from "@/data/map-basemaps";

/**
 * Basemap architecture
 * -------------------
 * Both basemaps share one ArcGIS World Imagery source. The primary basemap
 * additionally drapes that imagery over a MapLibre `raster-dem` terrain mesh
 * (tilted, hillshaded); the secondary basemap is the same raster flat.
 *
 * ArcGIS Terrain3D is LERC-encoded, so it cannot feed MapLibre's PNG
 * `raster-dem` decoder. The mesh therefore comes from the keyless Mapzen
 * Terrain Tiles (Terrarium encoding) on AWS Open Data. See docs/map.md for the
 * full limitation note and attribution requirements.
 *
 * Coordinates — bbox of Spain-continental roughly fits our mock data
 * (Madrid / Sierra de Guadarrama / El Pardo).
 *
 * The imagery is attenuated via raster paint settings to drop into the
 * Terminal de campo palette: satellite imagery is warm/bright, which would
 * fight the burnt-oxide typography. Each basemap carries its own attenuation
 * (see `src/data/map-basemaps.ts`).
 */

const IMAGERY_SOURCE_ID = "arcgis-imagery";
const DEM_SOURCE_ID = "basemap-terrain";
/**
 * MapLibre warns (and renders worse) when one `raster-dem` source feeds both
 * the terrain mesh and a hillshade layer: the terrain path rescales the
 * source's tiles, so the hillshade would sample them at the wrong zoom. The
 * two layers therefore get identical sources with independent tile caches.
 */
const HILLSHADE_DEM_SOURCE_ID = "basemap-hillshade-dem";

export const BASEMAP_LAYER_ID = "basemap-imagery";
export const BASEMAP_HILLSHADE_LAYER_ID = "basemap-hillshade";

const IMAGERY_TEMPLATE =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

/**
 * Mapzen Terrain Tiles / AWS Open Data, Terrarium encoding.
 * `encoding: "terrarium"` decodes elevation as (R * 256 + G + B / 256) - 32768.
 */
const DEM_TEMPLATE =
  "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";

/**
 * The Terrarium archive has a hole at z14–z15 exactly over the RUSLE
 * footprint (the tiles straddling 0°E return a solid black 270-byte PNG, i.e.
 * "-32768 m"). Fed to `setTerrain`, a black tile collapses the mesh to the
 * floor and drags the imagery with it — which reads as corrupt tiles as soon
 * as the camera zooms past z13. The same area is complete at z13, so the
 * source stops there and MapLibre overzooms the mesh. Terrain is decorative;
 * a coarser mesh beats a broken one.
 */
const DEM_MAX_ZOOM = 13;

const IMAGERY_ATTRIBUTION =
  "Imagery © Esri, Maxar, Earthstar Geographics, USDA FSA, USGS, Aerogrid, IGN, GIS User Community";

const DEM_ATTRIBUTION =
  "Elevation © Mapzen Terrain Tiles (AWS Open Data) · EU-DEM / SRTM / USGS";

export function buildMapStyle(
  basemapId: BasemapId = defaultBasemapId
): StyleSpecification {
  const basemap = basemapById(basemapId);

  return {
    version: 8,
    sources: {
      [IMAGERY_SOURCE_ID]: {
        type: "raster",
        tiles: [IMAGERY_TEMPLATE],
        tileSize: 256,
        attribution: IMAGERY_ATTRIBUTION,
        maxzoom: 19,
      },
      [DEM_SOURCE_ID]: {
        type: "raster-dem",
        tiles: [DEM_TEMPLATE],
        tileSize: 256,
        encoding: "terrarium",
        attribution: DEM_ATTRIBUTION,
        maxzoom: DEM_MAX_ZOOM,
      },
      [HILLSHADE_DEM_SOURCE_ID]: {
        type: "raster-dem",
        tiles: [DEM_TEMPLATE],
        tileSize: 256,
        encoding: "terrarium",
        attribution: DEM_ATTRIBUTION,
        maxzoom: DEM_MAX_ZOOM,
      },
    },
    layers: [
      {
        id: BASEMAP_LAYER_ID,
        type: "raster",
        source: IMAGERY_SOURCE_ID,
        paint: {
          ...basemap.paint,
          // Paint is swapped in place by `applyBasemap`, so a fade would just
          // flash the same image on every basemap switch.
          "raster-fade-duration": 0,
        },
      },
      {
        id: BASEMAP_HILLSHADE_LAYER_ID,
        type: "hillshade",
        source: HILLSHADE_DEM_SOURCE_ID,
        layout: {
          visibility: basemap.terrain ? "visible" : "none",
        },
        paint: {
          // Subtle: the imagery already carries some tone, so the hillshade
          // is here to read relief, not to become a second basemap.
          "hillshade-exaggeration": 0.35,
          "hillshade-shadow-color": "#0A0B0A",
          "hillshade-highlight-color": "#E8E6DF",
          "hillshade-accent-color": "#8C5A3A",
          "hillshade-illumination-direction": 315,
        },
      },
    ],
  };
}

/**
 * Switches an already-loaded map between basemaps without rebuilding the
 * style (which would drop every data layer and reset the camera).
 *
 * - imagery attenuation is a paint swap;
 * - hillshade visibility follows the basemap;
 * - terrain is enabled only for the 3D basemap;
 * - the camera tilts to the basemap's pitch (or flattens for the plan view).
 *
 * Reduced-motion users get an instant switch instead of a camera animation.
 */
export function applyBasemap(
  map: MLMap,
  basemapId: BasemapId,
  { animate = true }: { animate?: boolean } = {}
) {
  const basemap = basemapById(basemapId);

  for (const key of basemapRasterPaintKeys) {
    map.setPaintProperty(BASEMAP_LAYER_ID, key, basemap.paint[key]);
  }

  if (map.getLayer(BASEMAP_HILLSHADE_LAYER_ID)) {
    map.setLayoutProperty(
      BASEMAP_HILLSHADE_LAYER_ID,
      "visibility",
      basemap.terrain ? "visible" : "none"
    );
  }

  if (basemap.terrain) {
    map.setTerrain({
      source: DEM_SOURCE_ID,
      exaggeration: basemap.exaggeration ?? 1,
    });
  } else {
    map.setTerrain(null);
  }

  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  map.easeTo({
    pitch: basemap.pitch,
    duration: animate && !reduceMotion ? 900 : 0,
  });
}

/**
 * Per-layer paint specs to compose into an active style. Returns the flat
 * `paint` object for the layer type, so callers assign it directly to
 * `layer.paint` — an earlier nested `{ fill: {...} }` shape was spread into
 * the layer spec, which silently left `paint` unset and MapLibre fell back
 * to its default black fill.
 */
export function layerPaint(layerType: "fill"): { "fill-color": string; "fill-opacity": number };
export function layerPaint(layerType: "line"): { "line-color": string; "line-width": number };
export function layerPaint(layerType: "circle"): {
  "circle-color": string;
  "circle-radius": number;
  "circle-stroke-color": string;
  "circle-stroke-width": number;
};
export function layerPaint(layerType: "fill" | "line" | "circle") {
  switch (layerType) {
    case "fill":
      return { "fill-color": "#8C5A3A", "fill-opacity": 0.45 };
    case "line":
      return { "line-color": "#C08050", "line-width": 2 };
    case "circle":
      return {
        "circle-color": "#C08050",
        "circle-radius": 6,
        "circle-stroke-color": "#0A0B0A",
        "circle-stroke-width": 1.5,
      };
  }
}
