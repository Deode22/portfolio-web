# Map sandbox

The `#map` section is an interactive four-layer visualisation — three baked
raster overlays plus the LiDAR tab, a raster with a clickable GeoJSON
overlay — over a selectable basemap. Everything in here lives under
`src/components/map/`, `src/lib/maplibre-style.ts` and
`src/data/map-basemaps.ts`.

## Why MapLibre and not an image or a `<canvas>` snippet

We need real feature querying per click (mouse coords → `properties`),
draw a per-layer legend with paint specs, and serve on no-API-key tiles.
MapLibre is the cheapest open-source choice and exposes the layer / source /
paint API the brief calls for.

## Basemaps

Two basemaps, single-select, defined in `src/data/map-basemaps.ts`:

| id                 | role      | renderer                                      | terrain | pitch |
| ------------------ | --------- | --------------------------------------------- | ------- | ----- |
| `arcgis-3d`        | primary   | ArcGIS World Imagery on a MapLibre 3D mesh    | yes     | 48°   |
| `arcgis-satellite` | secondary | ArcGIS World Imagery, flat north-up plan view | no      | 0°    |

Both share one raster source:

```ts
// src/lib/maplibre-style.ts
const IMAGERY_TEMPLATE =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
```

`server.arcgisonline.com` serves ArcGIS World Imagery as a raw XYZ tile
endpoint — **no API key**. Each basemap carries its own attenuation so the
primary reads as relief and the secondary as a clearer satellite plan view:

```ts
// primary                                       // secondary
"raster-saturation":     -0.45,                  -0.32
"raster-brightness-min":  0.02,                   0
"raster-brightness-max":  0.78,                   0.9
"raster-contrast":        0.08,                   0.05
```

Switching basemap does **not** rebuild the style. `applyBasemap()` in
`src/lib/maplibre-style.ts` swaps the imagery paint, toggles the hillshade
layer, installs/removes the terrain mesh, and eases the camera pitch. Data
layers, feature selection and the camera position survive the switch.

### What "ArcGIS 3D" actually means here

**MapLibre GL JS is not the ArcGIS JS API.** It is a 2.5D WebGL renderer:
it has a real 3D terrain mesh (a displaced surface you can tilt and rotate),
but no ArcGIS `SceneView`, no globe, and no 3D tiles. Do not claim otherwise
in copy or docs.

The ArcGIS elevation service requested by the brief was verified:

```
https://elevation3d.arcgis.com/arcgis/rest/services/WorldElevation3D/Terrain3D/ImageServer
```

- The service is real and global (`minValues: -450`, `maxValues: 8700`,
  `pixelType: F32`).
- Its cache format is **LERC** (`tileInfo.format: "LERC"`), and a tile
  request returns `application/octet-stream` LERC bytes.
- MapLibre's `raster-dem` source only decodes **Mapbox Terrain-RGB** and
  **Mapzen Terrarium** PNG tiles. It cannot read LERC, so this service cannot
  feed the mesh without a custom decode/proxy layer.
- ArcGIS World Hillshade
  (`server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade/MapServer`)
  is a shaded 8-bit image, not elevation data; it cannot drive `setTerrain`
  either.

So the primary basemap uses the honest closest equivalent:

1. **ArcGIS World Imagery** is the drape.
2. The mesh comes from **Mapzen Terrain Tiles** (Terrarium PNG, keyless,
   global) served from AWS Open Data:
   `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png`.
   `encoding: "terrarium"`, `maxzoom: 13` (see below).
3. A MapLibre **hillshade layer** from a second, identical DEM source adds
   relief shading. The two layers must not share one `raster-dem` source:
   terrain rescales that source's tiles, and MapLibre both warns about it and
   renders the hillshade at the wrong zoom.
4. The camera opens at 48° pitch with 1.35× vertical exaggeration;
   `NavigationControl` is configured with `visualizePitch: true` and the map
   allows up to 75° pitch.

**Why the DEM stops at z13.** The Terrarium archive returns a solid black
270-byte "no data" tile at z14–z15 over the tiles straddling 0°E — exactly the
RUSLE footprint. A black tile decodes to −32768 m, so feeding it to
`setTerrain` collapses the mesh towards the floor and drags the drape with it,
which looks like corrupt, unusable tiles as soon as you zoom past z13. The same
area is complete at z13, so the source clamps there and MapLibre overzooms the
mesh; the 404s at z16+ therefore never happen either. Verified against the
four raster footprints: z13 is complete for all of them, z14+ only for RUSLE.
If a denser mesh is ever needed over that site, swap the source for a DEM
without the gap (MapTiler Terrain-RGB needs a key) and re-check `maxzoom`.

When the DEM tiles are unreachable, MapLibre still draws the ArcGIS imagery
(and the error event raises the "map degraded" badge). The basemap does not
disappear.

If a true ArcGIS scene is ever required, swap this section for the ArcGIS JS
API (`@arcgis/core` + `SceneView`) behind the same data-layer contract. That
is a different renderer, not a style tweak.

### Attribution (required)

ArcGIS World Imagery:

> Imagery © Esri, Maxar, Earthstar Geographics, USDA FSA, USGS, Aerogrid,
> IGN, GIS User Community

Mapzen Terrain Tiles (Terrarium), required European/global credits include:

> Elevation © Mapzen Terrain Tiles (AWS Open Data) · Europe terrain data
> produced using Copernicus data and information funded by the European
> Union — EU-DEM layers · SRTM and 3DEP/GMTED2010 data courtesy of the U.S.
> Geological Survey.

The full per-source list is at
<https://github.com/tilezen/joerd/blob/master/docs/attribution.md>. The
compact line above is wired into the MapLibre source `attribution` strings
and therefore appears in the map's compact attribution control; keep the
longer list in this document and in any print/redistribution build.

### Switcher UI

`src/components/map/map-basemap-toggle.tsx` is a compact floating control at
the map's top-left (navigation is top-right, scale bottom-left, attribution
bottom-right). It is a Radix `ToggleGroup` with `type="single"` — the canonical
primitive for a 2–7 mutually exclusive set — kept deliberately small (~60 × 30
px) so it reads as chrome over the imagery:

- two 28 px icon-only segments (`Mountain` / `Satellite`) separated by a
  hairline; no header row and no duplicate active label;
- surface `bg-background/85` + `backdrop-blur-md`, hairline `border-rule`,
  sharp corners, a soft inset highlight and a low drop shadow;
- active segment filled `bg-primary` with `text-primary-foreground`; the fill
  is painted by an `aria-hidden` span rather than a `data-[state=on]:bg-*`
  utility, because `toggleVariants` already styles the pressed state and the
  two utilities would race in the cascade;
- full name + one-line description in a shadcn `Tooltip`, copy from
  `src/data/map-basemaps.ts`;
- the control sits **outside** the MapLibre node's `role="application"`, so
  the screen reader meets a normal labelled group.

All copy (labels, descriptions) lives in `src/data/map-basemaps.ts`; the
per-basemap credit lines sit there too for reference, while the strings that
reach the attribution control are wired into the sources in
`src/lib/maplibre-style.ts`. Changing a basemap means editing the data file;
changing how it renders means editing `buildMapStyle()` / `applyBasemap()`.

Every map in the app uses `MapCanvas`, so the switcher ships with each one.
There is currently a single instance (`MapSandboxSection` → `MapSandbox` →
`MapCanvas`); do not add a second map implementation.

## Worker URL

MapLibre GL JS v6 ships its worker as a prebuilt ESM file:

```
node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs
```

It imports `./maplibre-gl-shared.mjs` relative to itself, so on the server
you can't pass a `?url` import like you would in Vite. Instead:

1. `scripts/sync-assets.mjs` copies both files into `public/maplibre/`.
2. `src/components/map/map-canvas.tsx` calls
   `setWorkerUrl("/maplibre/maplibre-gl-worker.mjs")` at **module scope**, so
   the URL is set before the first `new MLMap(...)`. The module is only ever
   imported from a mount-gated effect, so it never runs during SSR.

If you change the location of either file, update both the script and
`map-canvas.tsx`.

## Layer toggle

Four layers, single-select. `MapLayer` is a **discriminated union** on
`kind`, so consumers narrow instead of guessing:

| id           | kind    | source                                                     |
| ------------ | ------- | ---------------------------------------------------------- |
| `hydric`     | raster  | `/rasters/hydric-anomaly-10m.png` (ΔNDMI, GEE)             |
| `disturbance`| raster  | `/rasters/disturbance-severity-10m.png` (dNBR, GEE)        |
| `erosion`    | raster  | `/rasters/a-rusle-actual.png` (built GeoTIFF)              |
| `lidar`      | raster+overlay | `/rasters/pnoa-chm-2m.png` **+** `/geojson/lidar-canopy-metrics.geojson` |

The default tab is `hydric`; the camera seeds from its footprint.

**Composite layers.** A raster layer may declare an `overlay` — a GeoJSON
wired above the image as its own source plus zero-opacity fill/line layers.
The overlay is **invisible by design** (the raster is the visual; hit-testing
works on geometry, not painted pixels). The LiDAR tab uses it so the CHM is
the only thing drawn, while clicks still resolve to stands and open the
inspector, feature table and pointer cursor. Consumers ask
`vectorViewOf(layer)` for the per-feature view instead of branching on
`kind`.

`MapLayerToggle` is a Radix `ToggleGroup` with `type="single"`. This is the
canonical Radix primitive for a 2–7 mutually exclusive set per the shadcn
skill. Click a tile → active layer changes → `map-canvas.tsx` swaps the source
and re-adds the right layer(s) (the previous layers are removed first to keep
MapLibre's caches happy).

Every tab also **frames its own data**: vector layers via `geojsonBounds()` on
the fetched features, the raster via its generated `bounds`, both through
`map.fitBounds(..., fitBoundsOptions)`.

## The baked rasters

MapLibre cannot read a GeoTIFF and there is no tile service behind these
datasets, so `scripts/build-*.mjs` bake each one once at build time
(`predev` / `prebuild`, also `npm run rasters:build`):

| script                       | source                        | output                         |
| ---------------------------- | ----------------------------- | ------------------------------ |
| `build-rusle-raster.mjs`     | `A_rusle_actual.tif`          | `a-rusle-actual.png`           |
| `build-hydric-raster.mjs`    | hydric anomaly GeoTIFF        | `hydric-anomaly-10m.png`       |
| `build-disturbance-raster.mjs` | disturbance severity GeoTIFF  | `disturbance-severity-10m.png` |
| `build-lidar-raster.mjs`     | `pnoa-chm-2m.tif` (2 m CHM)   | `pnoa-chm-2m.png`              |

All four share `scripts/lib/geotiff.mjs` (classic TIFF parsing) and
`scripts/lib/bake.mjs` (PNG encoding, ramps, ticks, UTM inverse) and emit a
typed `src/data/*-raster.generated.ts` with bounds, ramp, ticks and stats.
The RUSLE bake, in short:

1. Parse the classic TIFF directory (little-endian, float32, LZW, 11 strips).
2. Decode each strip. `RowsPerStrip` does not have to divide `ImageLength` —
   the last strip here is a single row — so each strip is asked for exactly
   the rows it actually holds.
3. Recover the WGS84 footprint by inverse-projecting the tiepoint with the
   UTM inverse transverse Mercator. The GeoKeys carry no EPSG, so the zone is
   the single documented assumption in the script; the CHM source **does**
   declare EPSG:25830, so that script parses the zone from the file instead.
4. Map values onto a palette and write an RGBA PNG (nodata → alpha 0) plus
   the generated manifest.

Two decisions worth keeping:

- **The display ramp is logarithmic.** RUSLE is a product of factors
  (R·K·LS·C·P), so the distribution is log-normal (here: p50 56, p98 722). On a
  linear ramp ~75% of cells collapse into the first two colour stops.
- **Only true nodata becomes transparent.** A "low values are empty" cutoff
  looks reasonable and silently hides a quarter of the grid.

The LiDAR CHM bake differs deliberately: canopy height is linear, trimmed to
the 2nd–98th percentile snapped to a 5 m step (so the legend lands on round
metres), while ground cells at 0 m are real data and stay painted.

`raster-opacity` is driven by the shadcn `Slider` in `map-legend.tsx`, applied
with `setPaintProperty` so dragging it does not re-add the layer.

## Click → feature panel

`map-canvas.tsx` queries rendered features at the click point, filtered to the
layers whose `source` is the active one. (Querying `SOURCE_ID` directly — as an
earlier version did — matches nothing, because that is the *source* id and never
a layer id, so clicks silently did nothing.) On hit it calls back to the
`MapSandbox` orchestrator with the feature and a `{lng, lat}`, which surfaces
the `properties` keys declared in `map-layers.ts`.

Raster layers without an overlay have no per-feature attributes, so they
render no feature panel; their summary rows stand in for the table. A
raster **with** an overlay (LiDAR) behaves like a vector layer: clicks are
hit-tested against the overlay's layers and open the same panel.

The empty state (no feature selected) hides the panel via `hidden`.

## Fallbacks (no WebGL / no JS / no tiles)

Three layers of graceful degradation:

1. **`detectWebGL()`** runs once on mount. If false, `MapSandbox` renders a
   text notice in the canvas area and skips MapLibre entirely.
2. **`<noscript>`** inside the canvas frame keeps the page usable when JS
   is off — the screenshot only shows a notice, but the feature tables
   below still load.
3. **`<FeatureTable activeLayerId={...}>`** is always rendered beneath
   the map; it fetches every layer's GeoJSON and renders plain HTML
   tables. Screen readers, browsers without WebGL, and print-mode all
   reach this.

## Swapping mock GeoJSON for real data

The single file in `public/geojson/` (`lidar-canopy-metrics.geojson`) is
**mock data** — it exists so `npm run dev` renders something interesting, but
it is not a real campaign output. See [assets.md](./assets.md) for the
placeholder rules.

To swap a layer:

1. Drop the real `.geojson` file at the same path (or update the
   `geojson` field in `src/data/map-layers.ts`).
2. Make sure each feature has the `properties` keys declared in the layer
   definition (`map-layers.ts`), or extend the layer definition to add
   more columns.
3. Bump the `attribution` field if the source requires credit.

Coordinate reference system: MapLibre's default style `version: 8` expects
`EPSG:4326` (lon, lat). If your source is `EPSG:3857`, add a
`promoteId` / `attribution` / set the source with a
`coordinates: [lng, lat]` bbox and MapLibre will project for you — but for
vector data the GeoJSON spec requires `Feature.geometry.coordinates` to be
in WGS-84.
