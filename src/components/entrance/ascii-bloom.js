let canvas = null;
let container = null;
let ctx = null;
let glowCanvas = null;
let glowCtx = null;
let timeScale = 1;
let onProgress = null;
let onGrown = null;
let grown = false;
let running = false;
let rafId = 0;

const BG = "#0B0F0C";
const FONT_STACK = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';
const FONT_WEIGHT = 700;
let REDUCED = false;

const RAMP = ".,:;-~=+*oxX%#&@";
const CHARSET = [];
for (const ch of RAMP + "/\\|_") {
  if (!CHARSET.includes(ch)) CHARSET.push(ch);
}
const CHAR_IDX = {};
CHARSET.forEach((ch, i) => {
  CHAR_IDX[ch] = i + 1;
});
const RAMP_IDX = [...RAMP].map((ch) => CHAR_IDX[ch]);
const G_SLASH = CHAR_IDX["/"];
const G_BSLASH = CHAR_IDX["\\"];
const G_PIPE = CHAR_IDX["|"];
const G_DASH = CHAR_IDX["-"];
const G_STAR = CHAR_IDX["*"];
const G_PLUS = CHAR_IDX["+"];
const G_O = CHAR_IDX["o"];
const G_DOT = CHAR_IDX["."];

const PALETTE_DEFS = [
  { start: 0, steps: 40, stops: ["#2f2014", "#4f3520", "#7a5332", "#a87045", "#d08f58", "#efb27c", "#ffe4c0"] },
  { start: 40, steps: 14, stops: ["#273a1c", "#43592a", "#637a3a", "#8aa557"] },
  { start: 54, steps: 36, stops: ["#5f1f38", "#932e5c", "#ce4384", "#f260a0", "#ff84b8", "#ffb7d3", "#ffe8f2"] },
  { start: 90, steps: 20, stops: ["#5c3f1e", "#9c6d31", "#dba150", "#ffe6b0"] },
  { start: 110, steps: 26, stops: ["#162a13", "#243f1b", "#365b27", "#4d7330", "#67893b", "#8ea34d", "#c2cb78"] },
];
const BARK_START = 0;
const BARK_STEPS = 40;
const MOSS_START = 40;
const MOSS_STEPS = 14;
const PINK_START = 54;
const PINK_STEPS = 36;
const GOLD_START = 90;
const GOLD_STEPS = 20;
const LEAF_START = 110;
const LEAF_STEPS = 26;
const PALETTE_SIZE = 136;

const LIGHT = vnorm([-0.45, 0.62, 0.72]);
const LIGHT_X = LIGHT[0];
const LIGHT_Y = LIGHT[1];
const LIGHT_Z = LIGHT[2];

let W = 0;
let H = 0;
let DPR = 1;
let cw = 8;
let ch = 16;
let gwDev = 8;
let ghDev = 16;
let cols = 0;
let rows = 0;
let radius = 90;
let tree = null;
let motes = [];
let particles = [];
let palette = [];
let paletteHex = [];
let atlases = [];
let bgGrad = null;
let vignetteGrad = null;

let depthBuf = null;
let glyphBuf = null;
let colorBuf = null;
let kindBuf = null;
let dither = null;

let startAt = 0;
let lastAt = 0;
let seed = 0x0b10055;

const pointer = { x: -1e4, y: -1e4, active: false, lastMove: -1e9 };

let camX = 0;
let camY = 0;
let camZ = 0;
let rX = 1;
let rY = 0;
let rZ = 0;
let uX = 0;
let uY = 1;
let uZ = 0;
let fX = 0;
let fY = -1;
let fZ = 0;
let toCamX = 0;
let toCamY = 1;
let toCamZ = 0;
let halfX = 0;
let halfY = 0;
let halfZ = 0;
let focal = 1000;
let frontLight = 0.5;

function vnorm(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

function vcross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function buildPalette() {
  palette = [];
  paletteHex = [];
  for (const def of PALETTE_DEFS) {
    const stops = def.stops.map(hexToRgb);
    for (let i = 0; i < def.steps; i++) {
      const t = (i / (def.steps - 1)) * (stops.length - 1);
      const i0 = Math.min(stops.length - 2, Math.floor(t));
      const f = t - i0;
      const a = stops[i0];
      const b = stops[i0 + 1];
      const r = Math.round(a[0] + (b[0] - a[0]) * f);
      const g = Math.round(a[1] + (b[1] - a[1]) * f);
      const bl = Math.round(a[2] + (b[2] - a[2]) * f);
      palette.push([r, g, bl]);
      paletteHex.push(`rgb(${r},${g},${bl})`);
    }
  }
}

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function hash3(x, y, z) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

function noise2(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function rampIndex(lum) {
  const i = Math.min(RAMP_IDX.length - 1, Math.max(0, Math.floor(lum * RAMP_IDX.length)));
  return RAMP_IDX[i];
}

function palIdx(start, steps, lum) {
  return start + Math.min(steps - 1, Math.max(0, Math.round(lum * (steps - 1))));
}

function buildTree3D(randomSeed) {
  const rng = mulberry32(randomSeed);
  const branches = [];
  const sites = [];
  const buds = [];
  const maxDepth = 5;
  const MAX_SITES = 500;
  const TRUNK_LEN = 4.0;
  const CROWN_START = 0.45; // la copa empieza casi a la mitad del tronco: la base queda desnuda

  function perpBasis(dir) {
    const ref = Math.abs(dir[0]) > 0.75 ? [0, 1, 0] : [1, 0, 0];
    const u = vnorm(vcross(dir, ref));
    const v = vcross(dir, u);
    return [u, v];
  }

  // Direccion de una rama hija respecto a la tangente del padre.
  function childDir(tan, a, spread, depth) {
    const [tu, tv] = perpBasis(tan);
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const cs = Math.cos(spread);
    const ss = Math.sin(spread);
    const up = depth <= 2 ? 0.16 : depth === 3 ? 0.06 : -0.02;
    let d = vnorm([
      tan[0] * cs + (tu[0] * ca + tv[0] * sa) * ss,
      tan[1] * cs + (tu[1] * ca + tv[1] * sa) * ss,
      tan[2] * cs + (tu[2] * ca + tv[2] * sa) * ss + up,
    ]);
    const floor = depth >= 3 ? -0.12 : 0.0;
    if (d[2] < floor) d = vnorm([d[0], d[1], floor]);
    return d;
  }

  function addSite(pos, tangent, reveal) {
    const radial = vnorm([pos[0], pos[1], pos[2] - 3.2]);
    const rnd = vnorm([rng() * 2 - 1, rng() * 2 - 1, rng() * 2 - 1]);
    const normal = vnorm([
      radial[0] * 0.55 + rnd[0] * 0.45 + tangent[0] * 0.25,
      radial[1] * 0.55 + rnd[1] * 0.45 + tangent[1] * 0.25,
      radial[2] * 0.35 + rnd[2] * 0.45 + 0.38 + tangent[2] * 0.25,
    ]);
    sites.push({
      x: pos[0],
      y: pos[1],
      z: pos[2],
      nx: normal[0],
      ny: normal[1],
      nz: normal[2],
      reveal,
      bloom: 0,
      leaf: 0,
      autoBloom: rng() < 0.09,
      blossomSize: 0.82 + rng() * 0.4,
      size: 0.15 + rng() * 0.11,
      tint: rng(),
      petals: rng() < 0.28 ? 6 : 5,
      hasFlower: rng() < 0.55,
      leaves: 4 + ((rng() * 2) | 0),
      leafSpread: rng() * Math.PI * 2,
      greenTint: 0.82 + rng() * 0.36,
      rot: rng() * Math.PI * 2,
      phase: rng() * Math.PI * 2,
      wx: pos[0],
      wy: pos[1],
      wz: pos[2],
      sx: 0,
      sy: 0,
      zc: 1,
    });
  }

  // role: 0 = rama normal, 1 = raiz, 2 = tronco.
  // isLat: rama lateral (nace del costado del padre; recibe oclusion en la union).
  function addBranch(origin, dir, len, rad, depth, t0, role, tropBias, isLat) {
    const isRoot = role === 1;
    const isTrunk = role === 2;
    const dur = isRoot ? 0.55 : 0.46 + len * 0.19;
    const t1 = t0 + dur;
    const nodes = isTrunk ? 16 : isRoot ? 8 : depth <= 1 ? 11 : depth <= 3 ? 8 : 6;
    const seg = len / (nodes - 1);
    const wob = isTrunk ? 0.05 : isRoot ? 0.14 : 0.08 + depth * 0.022;
    const trop = tropBias !== undefined ? tropBias : isRoot ? 0 : depth <= 2 ? 0.035 : depth === 3 ? 0.012 : -0.015;
    const [u, v] = perpBasis(dir);
    const az = rng() * Math.PI * 2;
    const ca = Math.cos(az);
    const sa = Math.sin(az);
    const bendX = u[0] * ca + v[0] * sa;
    const bendY = u[1] * ca + v[1] * sa;
    const bendZ = u[2] * ca + v[2] * sa;
    const bendTot = (isTrunk ? 0.25 : 0.5) * (0.4 + rng() * 0.9) * (rng() < 0.5 ? -1 : 1);
    const bendStep = bendTot / (nodes - 1);

    // Polilinea que se va curvando: curvatura base + ruido + tropismo (hacia la luz / gravedad)
    const pts = [[origin[0], origin[1], origin[2]]];
    let dx = dir[0];
    let dy = dir[1];
    let dz = dir[2];
    let px = origin[0];
    let py = origin[1];
    let pz = origin[2];
    for (let i = 1; i < nodes; i++) {
      dx += bendX * bendStep + (rng() - 0.5) * wob;
      dy += bendY * bendStep + (rng() - 0.5) * wob;
      dz += bendZ * bendStep + (rng() - 0.5) * wob + trop;
      const dl = Math.hypot(dx, dy, dz) || 1;
      dx /= dl;
      dy /= dl;
      dz /= dl;
      px += dx * seg;
      py += dy * seg;
      pz += dz * seg;
      if (!isTrunk && pz < 0.01) {
        pz = 0.01;
        if (dz < 0) dz = 0;
      }
      pts.push([px, py, pz]);
    }

    const branch = {
      pts,
      radius0: rad,
      radius1: rad * (isRoot ? 0.35 : isTrunk ? 0.4 : depth >= 4 ? 0.5 : 0.58),
      taper: isRoot ? 0.7 : isTrunk ? 1.15 : 1.0,
      flare: isTrunk ? 0.75 : 0,
      len,
      off: rng() * 100,
      mossSeed: (rng() * 256) | 0,
      depth,
      t0,
      t1,
      dur,
      isRoot,
      isTrunk,
      isLat: !!isLat,
    };
    branches.push(branch);
    const end = pts[nodes - 1];
    const prev = pts[nodes - 2];
    const tangent = vnorm([end[0] - prev[0], end[1] - prev[1], end[2] - prev[2]]);

    if (role === 0) {
      // yemas doradas
      if (depth === maxDepth ? rng() < 0.32 : depth === maxDepth - 1 && rng() < 0.12) {
        const roll = rng();
        buds.push({
          x: end[0],
          y: end[1],
          z: end[2],
          glyph: roll < 0.42 ? G_STAR : roll < 0.76 ? G_PLUS : G_O,
          lum: 0.46 + rng() * 0.38,
          reveal: t1,
        });
      }
      if (depth === maxDepth && rng() < 0.1) {
        const frac = 0.35 + rng() * 0.5;
        const p = branchPointAt(branch, frac);
        const roll = rng();
        buds.push({
          x: p[0],
          y: p[1],
          z: p[2],
          glyph: roll < 0.42 ? G_STAR : roll < 0.76 ? G_PLUS : G_O,
          lum: 0.44 + rng() * 0.36,
          reveal: timeAt(branch, frac),
        });
      }

      if (depth < maxDepth) {
        // ramas laterales repartidas a lo largo del tallo (filotaxis), no solo en la punta
        const nLat =
          depth === 1
            ? 3 + (rng() < 0.3 ? 1 : 0)
            : depth === 2
              ? 2 + (rng() < 0.2 ? 1 : 0)
              : depth === 3
                ? 1 + (rng() < 0.2 ? 1 : 0)
                : rng() < 0.55
                  ? 1
                  : 0;
        let a = rng() * Math.PI * 2;
        for (let i = 0; i < nLat; i++) {
          const s = 0.2 + ((i + 0.15 + rng() * 0.7) / nLat) * 0.68;
          a += 2.4 + (rng() - 0.5) * 0.8;
          const tan = branchTangentAt(branch, s);
          const pos = branchPointAt(branch, s);
          const spread = (depth === 1 ? 0.85 : 0.6) + rng() * 0.35;
          const cd = childDir(tan, a, spread, depth);
          const clen = len * (0.46 + rng() * 0.2) * (1.12 - 0.5 * s);
          const crad = branchRadiusAt(branch, s) * (0.42 + rng() * 0.12);
          addBranch(pos, cd, clen, crad, depth + 1, timeAt(branch, s) + 0.02, 0, undefined, true);
        }
        // prolongacion terminal: continua el eje, un poco mas corta y fina
        const cdT = childDir(tangent, rng() * Math.PI * 2, 0.1 + rng() * 0.2, depth);
        addBranch(end, cdT, len * (0.6 + rng() * 0.1), branch.radius1 * 0.95, depth + 1, t1 - 0.03, 0, undefined, false);
      }

      // Follaje: racimos de hojas a lo largo de las ramas finas, no solo en la punta
      if (depth >= 3) {
        const endProb = depth === maxDepth ? 0.92 : depth === maxDepth - 1 ? 0.64 : 0.36;
        if (rng() < endProb) addSite(end, tangent, t1);
        const midCount = depth === maxDepth ? 3 : depth === maxDepth - 1 ? 2 : 1;
        for (let j = 0; j < midCount; j++) {
          if (rng() < 0.72) {
            const frac = 0.2 + ((j + 0.3 + rng() * 0.5) / midCount) * 0.68;
            const p = branchPointAt(branch, frac);
            addSite(p, branchTangentAt(branch, frac), timeAt(branch, frac));
          }
        }
      }
      // Flores extra para racimos que florecen al pasar el puntero
      if (depth >= maxDepth - 1 && rng() < (depth === maxDepth ? 0.25 : 0.12)) {
        const frac = 0.36 + rng() * 0.45;
        const p = branchPointAt(branch, frac);
        addSite(p, branchTangentAt(branch, frac), timeAt(branch, frac));
      }
    }
    return branch;
  }

  // Raices: salen de los costados de la base ensanchada y se hunden en el suelo
  const rootCount = 8;
  for (let i = 0; i < rootCount; i++) {
    const a = (i / rootCount) * Math.PI * 2 + rng() * 0.6;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    addBranch([ca * 0.3, sa * 0.3, 0.14], vnorm([ca, sa, -0.2]), 1.0 + rng() * 0.9, 0.17, 2, 0.04, 1);
  }

  const trunk = addBranch([0, 0, 0], vnorm([0.05, -0.04, 1]), TRUNK_LEN, 0.46, 0, 0.14, 2);

  // Ramas principales: solo desde CROWN_START hacia arriba; abajo, tronco limpio.
  const boughCount = 14;
  let azB = rng() * Math.PI * 2;
  for (let i = 0; i < boughCount; i++) {
    const uu = (i + rng() * 0.6) / boughCount; // 0 (abajo de la copa) .. 1 (arriba)
    const frac = CROWN_START + uu * 0.42;
    const p = branchPointAt(trunk, frac);
    const tdir = branchTangentAt(trunk, frac);
    const [tu, tv] = perpBasis(tdir);
    azB += 2.399963 + (rng() - 0.5) * 0.5; // angulo aureo
    const ca = Math.cos(azB);
    const sa = Math.sin(azB);
    let ox = tu[0] * ca + tv[0] * sa;
    let oy = tu[1] * ca + tv[1] * sa;
    const ol = Math.hypot(ox, oy) || 1;
    ox /= ol;
    oy /= ol;
    const elev = 0.3 + uu * 0.75 + (rng() - 0.5) * 0.25;
    const ce = Math.cos(elev);
    const se = Math.sin(elev);
    const dir = vnorm([ox * ce, oy * ce, se]);
    const profile = Math.sin(Math.PI * (0.14 + 0.76 * uu)); // copa ovoide
    const len = 0.7 + 1.85 * profile;
    const rad = branchRadiusAt(trunk, frac) * (0.42 + rng() * 0.08);
    // las bajas caen un poco por su peso, las altas buscan la luz
    addBranch(p, dir, len, rad, 1, timeAt(trunk, frac) - 0.02, 0, 0.0 + 0.05 * uu, true);
  }

  // Lider central + ramas altas
  const topP = branchPointAt(trunk, 1);
  const topDir = branchTangentAt(trunk, 1);
  const [tuTop, tvTop] = perpBasis(topDir);
  for (let i = 0; i < 5; i++) {
    const az = i * ((Math.PI * 2) / 4) + rng() * 0.6;
    const ca = Math.cos(az);
    const sa = Math.sin(az);
    const ox = tuTop[0] * ca + tvTop[0] * sa;
    const oy = tuTop[1] * ca + tvTop[1] * sa;
    const ol = Math.hypot(ox, oy) || 1;
    const central = i === 4;
    const elev = central ? 1.3 : 0.85 + (rng() - 0.5) * 0.2;
    const dir = vnorm([(ox / ol) * Math.cos(elev), (oy / ol) * Math.cos(elev), Math.sin(elev)]);
    const llen = central ? 0.7 + rng() * 0.2 : 0.95 + rng() * 0.3;
    addBranch(topP, dir, llen, trunk.radius1 * 0.7, 1, timeAt(trunk, 0.9), 0, 0.03, true);
  }

  while (sites.length > MAX_SITES) sites.splice((rng() * sites.length) | 0, 1);

  // Silueta mas esbelta: estrecha en horizontal, alarga en vertical y afina ramas
  const SLENDER_XY = 0.96;
  const SLENDER_Z = 1.0;
  const RADIUS_SCALE = 0.9;
  for (const b of branches) {
    for (const p of b.pts) {
      p[0] *= SLENDER_XY;
      p[1] *= SLENDER_XY;
      p[2] *= SLENDER_Z;
    }
    b.radius0 *= RADIUS_SCALE;
    b.radius1 *= RADIUS_SCALE;
    b.len *= SLENDER_Z;
  }
  for (const s of sites) {
    s.x *= SLENDER_XY;
    s.y *= SLENDER_XY;
    s.z *= SLENDER_Z;
    s.wx = s.x;
    s.wy = s.y;
    s.wz = s.z;
    const snx = s.nx * SLENDER_XY;
    const sny = s.ny * SLENDER_XY;
    const snz = s.nz * SLENDER_Z;
    const snl = Math.hypot(snx, sny, snz) || 1;
    s.nx = snx / snl;
    s.ny = sny / snl;
    s.nz = snz / snl;
  }
  for (const b of buds) {
    b.x *= SLENDER_XY;
    b.y *= SLENDER_XY;
    b.z *= SLENDER_Z;
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let maxTime = 0;
  for (const b of branches) {
    if (b.t1 > maxTime) maxTime = b.t1;
    for (const p of b.pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
      if (p[2] < minZ) minZ = p[2];
      if (p[2] > maxZ) maxZ = p[2];
    }
  }
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  let maxR = 0;
  for (const b of branches) {
    for (const p of b.pts) {
      const d = Math.hypot(p[0] - cx, p[1] - cy, p[2] - cz);
      if (d > maxR) maxR = d;
    }
  }
  const height = Math.max(1, maxZ - Math.min(0, minZ));
  return {
    branches,
    sites,
    buds,
    cx,
    cy,
    cz,
    radius: maxR * 1.04,
    height,
    maxTime,
    groundRadius: Math.min(5.0, maxR * 1.05),
  };
}

function buildMotes(randomSeed) {
  const rng = mulberry32(randomSeed ^ 0x9e3779b9);
  const out = [];
  for (let i = 0; i < 64; i++) {
    const a = rng() * Math.PI * 2;
    const rr = 1.0 + rng() * tree.radius * 1.15;
    out.push({
      x: Math.cos(a) * rr,
      y: Math.sin(a) * rr,
      z: 0.3 + rng() * tree.height * 1.02,
      phase: rng() * Math.PI * 2,
      rise: 0.04 + rng() * 0.1,
      lum: 0.18 + rng() * 0.24,
    });
  }
  return out;
}

function measureFont() {
  // Higher-resolution glyph grid: roughly 42k cells at any desktop size, with
  // smaller monospace cells (down to ~4.6px on small screens).
  const area = window.innerWidth * window.innerHeight;
  const targetCells = 42000;
  let fontPx = Math.sqrt(area / (0.69 * targetCells));
  fontPx = Math.max(4.6, Math.min(8.0, fontPx));
  ctx.font = `${FONT_WEIGHT} ${fontPx}px ${FONT_STACK}`;
  const advance = ctx.measureText("M").width;
  return { fontPx, advance };
}

function buildAtlases(fontPx, advance) {
  gwDev = Math.max(4, Math.ceil(advance * DPR));
  ghDev = Math.max(6, Math.round(fontPx * 1.2 * DPR));
  cw = gwDev / DPR;
  ch = ghDev / DPR;
  atlases = new Array(PALETTE_SIZE);
  for (let ci = 0; ci < PALETTE_SIZE; ci++) {
    const cv = document.createElement("canvas");
    cv.width = CHARSET.length * gwDev;
    cv.height = ghDev;
    const c2 = cv.getContext("2d");
    c2.font = `${FONT_WEIGHT} ${fontPx * DPR}px ${FONT_STACK}`;
    c2.textAlign = "center";
    c2.textBaseline = "middle";
    c2.fillStyle = paletteHex[ci];
    for (let gi = 0; gi < CHARSET.length; gi++) {
      c2.save();
      c2.beginPath();
      c2.rect(gi * gwDev, 0, gwDev, ghDev);
      c2.clip();
      c2.fillText(CHARSET[gi], gi * gwDev + gwDev * 0.5, ghDev * 0.52);
      c2.restore();
    }
    atlases[ci] = cv;
  }
}

function allocateGrid() {
  cols = Math.max(30, Math.floor(W / cw));
  rows = Math.max(18, Math.floor(H / ch));
  const n = cols * rows;
  depthBuf = new Float32Array(n);
  glyphBuf = new Uint8Array(n);
  colorBuf = new Uint8Array(n);
  kindBuf = new Uint8Array(n);
  dither = new Uint8Array(n);
  const rng = mulberry32(0x51a7);
  for (let i = 0; i < n; i++) dither[i] = (rng() * 256) | 0;
}

function resize() {
  const nextW = (container && container.clientWidth) || window.innerWidth;
  const nextH = (container && container.clientHeight) || window.innerHeight;
  const nextDPR = Math.min(window.devicePixelRatio || 1, 2);
  if (tree && nextW === W && nextH === H && nextDPR === DPR) return;
  const now = performance.now();
  const hadTree = !!tree;
  const prevT = hadTree && !REDUCED ? ((now - startAt) / 1000) * timeScale : 0;
  const prevBlooms = hadTree ? tree.sites.map((s) => s.bloom) : null;
  const prevLeaves = hadTree ? tree.sites.map((s) => s.leaf) : null;
  W = nextW;
  H = nextH;
  DPR = nextDPR;
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const { fontPx, advance } = measureFont();
  buildAtlases(fontPx, advance);
  allocateGrid();

  glowCanvas.width = Math.max(1, Math.round(canvas.width / 4));
  glowCanvas.height = Math.max(1, Math.round(canvas.height / 4));

  bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.47, 0, W * 0.5, H * 0.47, Math.hypot(W, H) * 0.62);
  bgGrad.addColorStop(0, "#231c15");
  bgGrad.addColorStop(0.5, "#13110e");
  bgGrad.addColorStop(1, "#0b0f0c");
  vignetteGrad = ctx.createRadialGradient(
    W * 0.5,
    H * 0.47,
    Math.min(W, H) * 0.3,
    W * 0.5,
    H * 0.5,
    Math.hypot(W, H) * 0.58
  );
  vignetteGrad.addColorStop(0, "rgba(0,0,0,0)");
  vignetteGrad.addColorStop(0.62, "rgba(0,0,0,0.12)");
  vignetteGrad.addColorStop(1, "rgba(0,0,0,0.52)");

  radius = Math.max(48, Math.min(W, H) * 0.08);
  tree = buildTree3D(seed);
  if (prevBlooms) {
    const count = Math.min(prevBlooms.length, tree.sites.length);
    for (let i = 0; i < count; i++) tree.sites[i].bloom = prevBlooms[i];
  }
  if (prevLeaves) {
    const count = Math.min(prevLeaves.length, tree.sites.length);
    for (let i = 0; i < count; i++) tree.sites[i].leaf = prevLeaves[i];
  }
  motes = buildMotes(seed);
  particles = [];
  if (REDUCED) startAt = now - 20000;
  else startAt = hadTree ? now - (prevT / timeScale) * 1000 : now;
  lastAt = now;
}

function setupCamera(t) {
  const motion = REDUCED ? 0 : 1;
  const yaw = 0.3 + t * 0.17 * motion + Math.sin(t * 0.23) * 0.04 * motion;
  const elev = 0.21 + Math.sin(t * 0.09 + 1.2) * 0.025 * motion;
  const dist = tree.radius * 3.35;
  const ce = Math.cos(elev);
  const se = Math.sin(elev);
  const sy = Math.sin(yaw);
  const cy = Math.cos(yaw);

  camX = tree.cx + sy * ce * dist;
  camY = tree.cy + cy * ce * dist;
  camZ = tree.cz + se * dist;

  fX = (tree.cx - camX) / dist;
  fY = (tree.cy - camY) / dist;
  fZ = (tree.cz - camZ) / dist;

  const rx = -fY;
  const ry = fX;
  const rl = Math.hypot(rx, ry) || 1;
  rX = rx / rl;
  rY = ry / rl;
  rZ = 0;

  uX = fY * rZ - fZ * rY;
  uY = fZ * rX - fX * rZ;
  uZ = fX * rY - fY * rX;

  focal = (Math.min(W, H) * 0.48 * dist) / tree.radius;
  toCamX = -fX;
  toCamY = -fY;
  toCamZ = -fZ;

  halfX = LIGHT_X + toCamX;
  halfY = LIGHT_Y + toCamY;
  halfZ = LIGHT_Z + toCamZ;
  const hl = Math.hypot(halfX, halfY, halfZ) || 1;
  halfX /= hl;
  halfY /= hl;
  halfZ /= hl;
  frontLight = Math.max(0, LIGHT_X * toCamX + LIGHT_Y * toCamY + LIGHT_Z * toCamZ);
}

const P = { x: 0, y: 0, z: 0, s: 0 };

function projectPoint(x, y, z) {
  const dx = x - camX;
  const dy = y - camY;
  const dz = z - camZ;
  const xc = dx * rX + dy * rY + dz * rZ;
  const yc = dx * uX + dy * uY + dz * uZ;
  const zc = dx * fX + dy * fY + dz * fZ;
  P.z = zc;
  const inv = focal / zc;
  P.s = inv;
  P.x = W * 0.5 + xc * inv;
  P.y = H * 0.5 - yc * inv;
}

function swayXAt(x, y, z, t) {
  if (z <= 0) return 0;
  const h = Math.min(1, z / tree.height);
  const amp = Math.pow(h, 1.55) * 0.26;
  return amp * (Math.sin(t * 0.85 + x * 0.32 + y * 0.24) + 0.35 * Math.sin(t * 1.7 + y * 0.5 - z * 0.18 + 1.3));
}

function swayYAt(x, y, z, t) {
  if (z <= 0) return 0;
  const h = Math.min(1, z / tree.height);
  const amp = Math.pow(h, 1.55) * 0.26;
  return amp * 0.75 * Math.sin(t * 1.05 + x * 0.4 + 0.7);
}

function branchPointAt(branch, s) {
  // Interpolacion Catmull-Rom: curvas suaves en vez de tramos rectos
  const pts = branch.pts;
  const n = pts.length - 1;
  const f = Math.min(0.999999, Math.max(0, s)) * n;
  const i = Math.floor(f);
  const k = f - i;
  const p0 = pts[i > 0 ? i - 1 : 0];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[i + 2 <= n ? i + 2 : n];
  const k2 = k * k;
  const k3 = k2 * k;
  return [
    0.5 * (2 * p1[0] + (p2[0] - p0[0]) * k + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * k2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * k3),
    0.5 * (2 * p1[1] + (p2[1] - p0[1]) * k + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * k2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * k3),
    0.5 * (2 * p1[2] + (p2[2] - p0[2]) * k + (2 * p0[2] - 5 * p1[2] + 4 * p2[2] - p3[2]) * k2 + (3 * p1[2] - p0[2] - 3 * p2[2] + p3[2]) * k3),
  ];
}

const BP = [0, 0, 0];
function branchPointInto(branch, s, out) {
  const pts = branch.pts;
  const n = pts.length - 1;
  const f = Math.min(0.999999, Math.max(0, s)) * n;
  const i = Math.floor(f);
  const k = f - i;
  const p0 = pts[i > 0 ? i - 1 : 0];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[i + 2 <= n ? i + 2 : n];
  const k2 = k * k;
  const k3 = k2 * k;
  out[0] = 0.5 * (2 * p1[0] + (p2[0] - p0[0]) * k + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * k2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * k3);
  out[1] = 0.5 * (2 * p1[1] + (p2[1] - p0[1]) * k + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * k2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * k3);
  out[2] = 0.5 * (2 * p1[2] + (p2[2] - p0[2]) * k + (2 * p0[2] - 5 * p1[2] + 4 * p2[2] - p3[2]) * k2 + (3 * p1[2] - p0[2] - 3 * p2[2] + p3[2]) * k3);
  return out;
}

function branchTangentAt(branch, s) {
  const a = branchPointAt(branch, Math.max(0, s - 0.045));
  const b = branchPointAt(branch, Math.min(1, s + 0.045));
  return vnorm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
}

function branchRadiusAt(branch, s) {
  const base = branch.radius0 + (branch.radius1 - branch.radius0) * Math.pow(s, branch.taper);
  return branch.flare ? base * (1 + branch.flare * Math.exp(-s * 9)) : base;
}

// Instante en que el frente de crecimiento de la rama llega a la posicion s
function timeAt(branch, s) {
  return branch.t0 + branch.dur * (1 - Math.pow(1 - Math.min(0.999, Math.max(0, s)), 1 / 1.8));
}

function putMarker(sx, sy, depth, glyph, pal) {
  const c = Math.floor(sx / cw);
  const r = Math.floor(sy / ch);
  if (c < 0 || c >= cols || r < 0 || r >= rows) return;
  const idx = r * cols + c;
  if (depth < depthBuf[idx]) {
    depthBuf[idx] = depth;
    glyphBuf[idx] = glyph;
    colorBuf[idx] = pal;
    kindBuf[idx] = 2;
  }
}

function drawGround(t) {
  const R = tree.groundRadius;
  const horizon = -0.006;
  for (let r = 0; r < rows; r++) {
    const sy = (r + 0.5) * ch;
    const ndcY = -(sy - H * 0.5) / focal;
    for (let c = 0; c < cols; c++) {
      const sx = (c + 0.5) * cw;
      const ndcX = (sx - W * 0.5) / focal;
      const rdx = rX * ndcX + uX * ndcY + fX;
      const rdy = rY * ndcX + uY * ndcY + fY;
      const rdz = rZ * ndcX + uZ * ndcY + fZ;
      if (rdz > horizon) continue;
      const tHit = -camZ / rdz;
      if (tHit <= 0 || tHit > 45) continue;
      const wx = camX + rdx * tHit;
      const wy = camY + rdy * tHit;
      const rad = Math.hypot(wx, wy);
      if (rad > R) continue;
      const idx = r * cols + c;
      const low = noise2(wx * 1.15 + t * 0.03 + 4.2, wy * 1.15 - 1.7);
      const fine = noise2(wx * 5.1 + 9.1, wy * 5.1 + 2.3);
      const fade = 1 - rad / R;
      const dens = (low * 0.68 + fine * 0.32) * (0.35 + 0.65 * fade);
      if (dens < 0.55) continue;
      if (tHit > depthBuf[idx]) continue;
      const baseShadow = Math.min(1, rad / 1.3);
      const sdx = (wx - 0.85) / (R * 0.62);
      const sdy = (wy + 0.55) / (R * 0.5);
      const cast = Math.max(0, 1 - Math.hypot(sdx, sdy));
      const dapple = 0.62 + 0.38 * noise2(wx * 2.7 + 3.1, wy * 2.7 + 8.4);
      const castShade = 1 - 0.52 * Math.pow(cast, 1.35) * dapple;
      const lum =
        (0.08 + (dens - 0.55) * 1.65) *
        (0.5 + 0.5 * baseShadow) *
        (0.85 + 0.3 * (dither[idx] / 255)) *
        castShade;
      if (lum < 0.03) continue;
      const gi = rampIndex(Math.min(0.55, lum * 0.85));
      const useMoss = fine > 0.58;
      const pal = useMoss
        ? palIdx(MOSS_START, MOSS_STEPS, Math.min(0.75, 0.25 + lum * 1.1))
        : palIdx(BARK_START, BARK_STEPS, Math.min(0.5, lum * 0.8));
      depthBuf[idx] = tHit;
      glyphBuf[idx] = gi;
      colorBuf[idx] = pal;
      kindBuf[idx] = 4;
    }
  }
}

function drawBranch(branch, t) {
  if (t <= branch.t0) return;
  const p = Math.min(1, (t - branch.t0) / branch.dur);
  const prog = 1 - Math.pow(1 - p, 1.8);

  const startPt = branchPointAt(branch, 0);
  const endPt = branchPointAt(branch, prog);
  projectPoint(startPt[0] + swayXAt(startPt[0], startPt[1], startPt[2], t), startPt[1] + swayYAt(startPt[0], startPt[1], startPt[2], t), startPt[2]);
  const x0 = P.x;
  const y0 = P.y;
  const midPt = branchPointAt(branch, prog * 0.5);
  projectPoint(midPt[0] + swayXAt(midPt[0], midPt[1], midPt[2], t), midPt[1] + swayYAt(midPt[0], midPt[1], midPt[2], t), midPt[2]);
  const midZ = P.z;
  projectPoint(endPt[0] + swayXAt(endPt[0], endPt[1], endPt[2], t), endPt[1] + swayYAt(endPt[0], endPt[1], endPt[2], t), endPt[2]);
  const x1 = P.x;
  const y1 = P.y;
  const chordPx = Math.hypot(x1 - x0, y1 - y0) * 1.18;
  const midWorldRad = branchRadiusAt(branch, prog * 0.5);
  const midRpx = midZ > 0.2 ? midWorldRad * (focal / midZ) : 2;
  const minCell = Math.min(cw, ch);
  const stepPx = Math.min(14, Math.max(1.5, midRpx < 0.66 ? minCell * 0.7 : Math.max(minCell * 0.42, midRpx * 0.45)));
  const steps = Math.min(170, Math.max(2, Math.ceil(chordPx / stepPx)));
  const baseLumScale = branch.isRoot ? 0.72 : 1;
  let cdx = x1 - x0;
  let cdy = y1 - y0;
  const cdl = Math.hypot(cdx, cdy);
  if (cdl > 1e-3) {
    cdx /= cdl;
    cdy /= cdl;
  } else {
    cdx = 0;
    cdy = 1;
  }
  let psx = 0;
  let psy = 0;
  let havePrev = false;

  for (let i = 0; i <= steps; i++) {
    const s = (prog * i) / steps;
    const pos = branchPointInto(branch, s, BP);
    const wx = pos[0];
    const wy = pos[1];
    const wz = pos[2];
    let px = wx;
    let py = wy;
    if (wz > 0) {
      const hh = wz >= tree.height ? 1 : wz / tree.height;
      const amp = Math.pow(hh, 1.55) * 0.26;
      px += amp * (Math.sin(t * 0.85 + wx * 0.32 + wy * 0.24) + 0.35 * Math.sin(t * 1.7 + wy * 0.5 - wz * 0.18 + 1.3));
      py += amp * 0.75 * Math.sin(t * 1.05 + wx * 0.4 + 0.7);
    }
    const pz = wz;
    const dx = px - camX;
    const dy = py - camY;
    const dz = pz - camZ;
    const xc = dx * rX + dy * rY + dz * rZ;
    const yc = dx * uX + dy * uY + dz * uZ;
    const zc = dx * fX + dy * fY + dz * fZ;
    if (zc < 0.2) continue;
    const inv = focal / zc;
    const sx = W * 0.5 + xc * inv;
    const sy = H * 0.5 - yc * inv;
    if (sx < -40 || sx > W + 40 || sy < -40 || sy > H + 40) continue;
    const rw = branchRadiusAt(branch, s);
    const rpx = Math.max(0.32, rw * inv);
    let useMoss;
    let grain;
    if (rpx < 0.66) {
      const sq = Math.floor(s * 20);
      useMoss = ((sq * 97 + branch.mossSeed) & 255) > 190;
      grain = 0.93 + 0.14 * (((sq * 61 + branch.mossSeed * 3) & 15) / 15);
    } else {
      useMoss = noise2(wx * 0.8 + wz * 0.55 + 13.1, wy * 0.8 - wz * 0.4) > 0.61;
      grain = 0.86 + 0.28 * hash3(wx * 6.3, wy * 6.3, wz * 6.3);
    }
    const fog = Math.max(0, Math.min(1, (zc - tree.radius * 2.15) / (tree.radius * 2.05)));

    // direccion de la rama en pantalla (para orientar las grietas de la corteza)
    let tdx = cdx;
    let tdy = cdy;
    if (havePrev) {
      const ddx = sx - psx;
      const ddy = sy - psy;
      const dl = Math.hypot(ddx, ddy);
      if (dl > 0.5) {
        tdx = ddx / dl;
        tdy = ddy / dl;
      }
    }
    psx = sx;
    psy = sy;
    havePrev = true;
    const sw = s * branch.len + branch.off;
    // oclusion ambiental: union con el padre y contacto con el suelo
    const aoJ = branch.isLat ? 0.64 + 0.36 * Math.min(1, s * 4.5) : 1;
    const aoG = branch.isRoot ? 1 : 0.72 + 0.28 * Math.min(1, wz / 0.7);
    let aoCanopy = 1;
    if (!branch.isTrunk && !branch.isRoot && wz > 0.5) {
      const rr =
        Math.hypot(wx - tree.cx, wy - tree.cy, (wz - tree.cz) * 0.55) /
        Math.max(0.001, tree.radius);
      aoCanopy = 0.64 + 0.36 * Math.min(1, rr * 1.12);
    }
    const aoAll = aoJ * aoG * aoCanopy;

    if (rpx < 0.66) {
      const c = Math.floor(sx / cw);
      const r = Math.floor(sy / ch);
      if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
      const idx = r * cols + c;
      let lum = (0.12 + 0.46 * frontLight) * grain * (1 - 0.62 * fog) * baseLumScale * aoAll;
      lum *= 0.9 + 0.22 * (dither[idx] / 255);
      lum = Math.min(0.95, Math.max(0.05, lum));
      const gi = rampIndex(lum * (1 - 0.22 * fog));
      const pal = useMoss
        ? palIdx(MOSS_START, MOSS_STEPS, Math.min(0.85, 0.28 + lum * 0.75))
        : palIdx(BARK_START, BARK_STEPS, lum);
      if (zc < depthBuf[idx]) {
        depthBuf[idx] = zc;
        glyphBuf[idx] = gi;
        colorBuf[idx] = pal;
        kindBuf[idx] = 1;
      }
      continue;
    }

    const c0 = Math.max(0, Math.floor((sx - rpx) / cw));
    const c1 = Math.min(cols - 1, Math.floor((sx + rpx) / cw));
    const r0 = Math.max(0, Math.floor((sy - rpx) / ch));
    const r1 = Math.min(rows - 1, Math.floor((sy + rpx) / ch));
    const rpx2 = rpx * rpx;
    for (let r = r0; r <= r1; r++) {
      const pyc = (r + 0.5) * ch - sy;
      for (let c = c0; c <= c1; c++) {
        const pxc = (c + 0.5) * cw - sx;
        const rr2 = (pxc * pxc + pyc * pyc) / rpx2;
        if (rr2 > 1) continue;
        const nzs = Math.sqrt(1 - rr2);
        const ox = pxc / rpx;
        const oy = pyc / rpx;
        const nwx = rX * ox - uX * oy + toCamX * nzs;
        const nwy = rY * ox - uY * oy + toCamY * nzs;
        const nwz = rZ * ox - uZ * oy + toCamZ * nzs;
        const diff = Math.max(0, nwx * LIGHT_X + nwy * LIGHT_Y + nwz * LIGHT_Z);
        const spec = Math.pow(Math.max(0, nwx * halfX + nwy * halfY + nwz * halfZ), 18);
        const hemi = 0.5 + 0.5 * nwz;
        const rim = Math.pow(1 - nzs, 2.3) * 0.2;
        let lum = (0.1 + 0.68 * diff + 0.1 * hemi + 0.38 * spec + rim) * grain;
        lum *= (1 - 0.66 * fog) * baseLumScale * aoAll;
        if (rpx > 2.3) {
          // corteza: grietas longitudinales con dos octavas de ruido
          const across = (pxc * -tdy + pyc * tdx) / rpx;
          const f1 = noise2(across * rw * 7 + branch.off, sw * 1.7);
          const f2 = noise2(across * rw * 15 + branch.off * 1.3 + 7.1, sw * 3.6 + 3.3);
          const fiss = f1 * 0.65 + f2 * 0.35;
          lum *= (0.58 + 0.72 * fiss) * (fiss < 0.32 ? 0.8 : 1);
        }
        const idx = r * cols + c;
        const lumD = Math.min(1, Math.max(0.03, lum + (dither[idx] / 255 - 0.5) * 0.16));
        const gi = rampIndex(lumD * (1 - 0.22 * fog));
        const pal = useMoss
          ? palIdx(MOSS_START, MOSS_STEPS, Math.min(0.95, 0.22 + lumD * 0.8))
          : palIdx(BARK_START, BARK_STEPS, lumD);
        const depth = zc - rw * nzs * 0.85;
        if (depth < depthBuf[idx]) {
          depthBuf[idx] = depth;
          glyphBuf[idx] = gi;
          colorBuf[idx] = pal;
          kindBuf[idx] = 1;
        }
      }
    }
  }

  if (p < 1) {
    const tip = branchPointAt(branch, prog);
    const tx = tip[0] + swayXAt(tip[0], tip[1], tip[2], t);
    const ty = tip[1] + swayYAt(tip[0], tip[1], tip[2], t);
    projectPoint(tx, ty, tip[2]);
    if (P.z > 0.2) {
      const lum = 0.75 + 0.2 * Math.sin(t * 9 + branch.t0 * 13);
      putMarker(P.x, P.y, P.z - 0.18, G_STAR, palIdx(GOLD_START, GOLD_STEPS, lum));
    }
  }
}

function drawBuds(t) {
  for (const b of tree.buds) {
    if (t < b.reveal) continue;
    const wx = b.x + swayXAt(b.x, b.y, b.z, t);
    const wy = b.y + swayYAt(b.x, b.y, b.z, t);
    projectPoint(wx, wy, b.z);
    if (P.z < 0.2) continue;
    const fog = Math.max(0, Math.min(1, (P.z - tree.radius * 2.15) / (tree.radius * 2.05)));
    const lum = Math.min(1, Math.max(0.12, b.lum * (1 - 0.55 * fog)));
    putMarker(P.x, P.y, P.z - 0.05, b.glyph, palIdx(GOLD_START, GOLD_STEPS, lum));
  }
}

function drawFlowers(t) {
  for (const s of tree.sites) {
    if (t < s.reveal || s.leaf <= 0.02) continue;
    const b = s.bloom;
    const open = 1 - Math.pow(1 - s.leaf, 2.2);
    const nx = s.nx;
    const ny = s.ny;
    const nz = s.nz;

    let ax = 0;
    let az = 1;
    if (Math.abs(nz) > 0.85) {
      ax = 1;
      az = 0;
    }
    let e1x = ny * az - nz * 0;
    let e1y = nz * ax - nx * az;
    let e1z = nx * 0 - ny * ax;
    const l1 = Math.hypot(e1x, e1y, e1z) || 1;
    e1x /= l1;
    e1y /= l1;
    e1z /= l1;
    const e2x = ny * e1z - nz * e1y;
    const e2y = nz * e1x - nx * e1z;
    const e2z = nx * e1y - ny * e1x;

    const rot = s.rot + Math.sin(t * 0.5 + s.phase) * 0.07;
    const cr = Math.cos(rot);
    const sr = Math.sin(rot);
    const b1x = e1x * cr + e2x * sr;
    const b1y = e1y * cr + e2y * sr;
    const b1z = e1z * cr + e2z * sr;
    const b2x = -e1x * sr + e2x * cr;
    const b2y = -e1y * sr + e2y * cr;
    const b2z = -e1z * sr + e2z * cr;

    const invZ = focal / s.zc;
    const minCell = Math.min(cw, ch);
    const fog = Math.max(0, Math.min(1, (s.zc - tree.radius * 2.15) / (tree.radius * 2.05)));
    const radial = Math.min(
      1,
      (Math.hypot(s.wx - tree.cx, s.wy - tree.cy, (s.wz - tree.cz) * 0.55) /
        Math.max(0.001, tree.radius)) *
        1.12
    );
    const canopyAO = 0.58 + 0.42 * radial;
    const skyLight = 0.82 + 0.18 * Math.min(1, s.wz / Math.max(1, tree.height));

    // Follaje verde: se abre solo en cuanto la rama alcanza el racimo
    const leafScale = s.size * (0.34 + 0.92 * open);
    const leafPx = leafScale * invZ;
    const leafU = Math.max(2, Math.min(6, Math.ceil(leafPx / (minCell * 0.5)) + 1));
    const leafV = Math.max(1, Math.min(3, Math.ceil(leafPx * 0.36 / (minCell * 0.6)) + 1));
    for (let k = 0; k < s.leaves; k++) {
      const ang = s.leafSpread + (k / s.leaves) * Math.PI * 2 + Math.sin(t * 0.7 + s.phase + k) * 0.08;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const rdx = b1x * ca + b2x * sa;
      const rdy = b1y * ca + b2y * sa;
      const rdz = b1z * ca + b2z * sa;
      const adx = -b1x * sa + b2x * ca;
      const ady = -b1y * sa + b2y * ca;
      const adz = -b1z * sa + b2z * ca;
      const len = leafScale * (k % 2 ? 0.82 : 1) * (0.88 + 0.18 * (k / s.leaves));
      const halfW = len * 0.34;
      for (let iu = 0; iu <= leafU; iu++) {
        const u = iu / leafU;
        const wHalf = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.78)), 0.7) * halfW;
        const rho = 0.06 * leafScale + u * len;
        const lift = (0.1 + 0.35 * (1 - open)) * len * Math.sin(u * Math.PI * 0.85);
        for (let iv = -leafV; iv <= leafV; iv++) {
          const v = iv / leafV;
          const off = v * wHalf;
          const pw = s.wx + rdx * rho + adx * off + nx * lift;
          const pyw = s.wy + rdy * rho + ady * off + ny * lift;
          const pzw = s.wz + rdz * rho + adz * off + nz * lift;
          const dx = pw - camX;
          const dy = pyw - camY;
          const dz = pzw - camZ;
          const xc = dx * rX + dy * rY + dz * rZ;
          const yc = dx * uX + dy * uY + dz * uZ;
          const zc = dx * fX + dy * fY + dz * fZ;
          if (zc < 0.2) continue;
          const inv = focal / zc;
          const sx = W * 0.5 + xc * inv;
          const sy = H * 0.5 - yc * inv;
          let nnx = nx + adx * (v * 0.3) + rdx * (0.3 * (0.5 - u));
          let nny = ny + ady * (v * 0.3) + rdy * (0.3 * (0.5 - u));
          let nnz = nz + adz * (v * 0.3) + rdz * (0.3 * (0.5 - u));
          const nl = Math.hypot(nnx, nny, nnz) || 1;
          nnx /= nl;
          nny /= nl;
          nnz /= nl;
          if (nnx * toCamX + nny * toCamY + nnz * toCamZ < 0) {
            nnx = -nnx;
            nny = -nny;
            nnz = -nnz;
          }
          const diff = Math.max(0, nnx * LIGHT_X + nny * LIGHT_Y + nnz * LIGHT_Z);
          const facing = Math.abs(nnx * toCamX + nny * toCamY + nnz * toCamZ);
          const rim = (1 - facing) * (1 - facing) * 0.24;
          const grain = 0.84 + 0.32 * hash2(pw * 3.7 + k * 2.3, pzw * 3.7 + pyw * 2.1 + s.phase);
          let lum = 0.16 + 0.6 * diff + 0.12 * (0.5 + 0.5 * nnz) + rim;
          lum *= s.greenTint * canopyAO * skyLight * (0.76 + 0.26 * open) * (1 - 0.55 * fog) * grain;
          const c = Math.floor(sx / cw);
          const r = Math.floor(sy / ch);
          if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
          const idx = r * cols + c;
          const lumD = Math.min(1, Math.max(0.05, lum + (dither[idx] / 255 - 0.5) * 0.16));
          const depth = zc - 0.015;
          if (depth < depthBuf[idx]) {
            depthBuf[idx] = depth;
            glyphBuf[idx] = rampIndex(lumD);
            colorBuf[idx] = palIdx(LEAF_START, LEAF_STEPS, lumD);
            kindBuf[idx] = 3;
          }
        }
      }
    }

    // Motitas rosas: solo algunas ramas florecen, mas pequenas y brillantes
    if (!s.hasFlower || b <= 0.22) continue;
    const fb = Math.min(1, (b - 0.22) / 0.55);
    const openF = 1 - Math.pow(1 - fb, 2);
    const fScale = s.size * (0.28 + 0.46 * openF) * s.blossomSize;
    const fPx = fScale * invZ;
    const uSteps = Math.max(2, Math.min(5, Math.ceil(fPx / (minCell * 0.48)) + 1));
    const vSteps = Math.max(1, Math.min(3, Math.ceil(fPx * 0.34 / (minCell * 0.58)) + 1));
    const petLen = fScale;
    const petHalfW = fScale * 0.3;
    const fCup = (1 - openF) * 0.5;

    for (let k = 0; k < s.petals; k++) {
      const ang = (k / s.petals) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const rdx = b1x * ca + b2x * sa;
      const rdy = b1y * ca + b2y * sa;
      const rdz = b1z * ca + b2z * sa;
      const adx = -b1x * sa + b2x * ca;
      const ady = -b1y * sa + b2y * ca;
      const adz = -b1z * sa + b2z * ca;

      for (let iu = 0; iu <= uSteps; iu++) {
        const u = iu / uSteps;
        const wHalf = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.82)), 0.72) * petHalfW;
        const rho = 0.12 * petLen + u * petLen;
        const lift = fCup * petLen * Math.sin(u * Math.PI * 0.85);
        for (let iv = -vSteps; iv <= vSteps; iv++) {
          const v = iv / vSteps;
          const off = v * wHalf;
          const pw = s.wx + rdx * rho + adx * off + nx * lift;
          const pyw = s.wy + rdy * rho + ady * off + ny * lift;
          const pzw = s.wz + rdz * rho + adz * off + nz * lift;
          const dx = pw - camX;
          const dy = pyw - camY;
          const dz = pzw - camZ;
          const xc = dx * rX + dy * rY + dz * rZ;
          const yc = dx * uX + dy * uY + dz * uZ;
          const zc = dx * fX + dy * fY + dz * fZ;
          if (zc < 0.2) continue;
          const inv = focal / zc;
          const sx = W * 0.5 + xc * inv;
          const sy = H * 0.5 - yc * inv;
          let nnx = nx + adx * (v * 0.35) + rdx * (0.35 * (0.5 - u));
          let nny = ny + ady * (v * 0.35) + rdy * (0.35 * (0.5 - u));
          let nnz = nz + adz * (v * 0.35) + rdz * (0.35 * (0.5 - u));
          const nl = Math.hypot(nnx, nny, nnz) || 1;
          nnx /= nl;
          nny /= nl;
          nnz /= nl;
          if (nnx * toCamX + nny * toCamY + nnz * toCamZ < 0) {
            nnx = -nnx;
            nny = -nny;
            nnz = -nnz;
          }
          const diff = Math.max(0, nnx * LIGHT_X + nny * LIGHT_Y + nnz * LIGHT_Z);
          const facing = Math.abs(nnx * toCamX + nny * toCamY + nnz * toCamZ);
          const rim = (1 - facing) * (1 - facing) * 0.2;
          let lum = 0.3 + 0.6 * diff + 0.1 * (0.5 + 0.5 * nnz) + rim;
          lum *= (0.86 + 0.26 * s.tint) * (1 - 0.45 * fog);
          const c = Math.floor(sx / cw);
          const r = Math.floor(sy / ch);
          if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
          const idx = r * cols + c;
          const lumD = Math.min(1, Math.max(0.05, lum + (dither[idx] / 255 - 0.5) * 0.15));
          const depth = zc - 0.05;
          if (depth < depthBuf[idx]) {
            depthBuf[idx] = depth;
            glyphBuf[idx] = rampIndex(lumD);
            colorBuf[idx] = palIdx(PINK_START, PINK_STEPS, Math.min(1, lumD * 1.12 + 0.1));
            kindBuf[idx] = 3;
          }
        }
      }
    }

    if (fb > 0.55) {
      const cxw = s.wx + nx * (fScale * 0.16);
      const cyw = s.wy + ny * (fScale * 0.16);
      const czw = s.wz + nz * (fScale * 0.16);
      projectPoint(cxw, cyw, czw);
      if (P.z > 0.2) {
        const pul = 0.72 + 0.16 * Math.sin(t * 3 + s.phase);
        putMarker(P.x, P.y, P.z - 0.12, s.petals % 2 ? G_STAR : G_O, palIdx(GOLD_START, GOLD_STEPS, pul));
      }
    }
  }
}

function updateSites(t, dt, now) {
  const since = now - pointer.lastMove;
  const active = pointer.active && since <= 140;
  const drive = active ? Math.min(1, 1.4 * (1 - since / 140)) : 0;
  const r2 = radius * radius;
  for (const s of tree.sites) {
    s.wx = s.x + swayXAt(s.x, s.y, s.z, t);
    s.wy = s.y + swayYAt(s.x, s.y, s.z, t);
    s.wz = s.z;
    projectPoint(s.wx, s.wy, s.wz);
    s.sx = P.x;
    s.sy = P.y;
    s.zc = P.z;
    if (t >= s.reveal) {
      if (s.leaf < 1) s.leaf = Math.min(1, s.leaf + dt * 1.9);
      if (s.autoBloom && s.bloom < 1) s.bloom = Math.min(1, s.bloom + dt * 0.6);
    }
    let inZone = false;
    if (active && t >= s.reveal && s.zc > 0.2) {
      const dx = s.sx - pointer.x;
      const dy = s.sy - pointer.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < r2) {
        inZone = true;
        const d = Math.sqrt(d2);
        const speed = (1.25 + (1 - d / radius) * 2.1) * drive;
        s.bloom = Math.min(1, s.bloom + dt * speed);
        if (s.hasFlower && Math.random() < dt * 1.1) spawnPetal(s);
      }
    }
    if (!inZone && s.bloom > 0) {
      const floor = s.autoBloom ? 1 : 0;
      if (s.bloom > floor) s.bloom = Math.max(floor, s.bloom - dt * 0.85);
    }
  }
}

function spawnPetal(s) {
  if (particles.length >= 150) return;
  const a = Math.random() * Math.PI * 2;
  const sp = 0.12 + Math.random() * 0.32;
  particles.push({
    x: s.wx,
    y: s.wy,
    z: s.wz + (Math.random() - 0.5) * 0.12,
    vx: Math.cos(a) * sp + s.nx * 0.2,
    vy: Math.sin(a) * sp + s.ny * 0.2,
    vz: 0.1 + Math.random() * 0.32,
    life: 1.5 + Math.random() * 1.5,
    maxLife: 3,
    kind: 0,
  });
}

function spawnSpark(x, y, z) {
  if (particles.length >= 150) return;
  const a = Math.random() * Math.PI * 2;
  const sp = 0.08 + Math.random() * 0.22;
  particles.push({
    x,
    y,
    z,
    vx: Math.cos(a) * sp,
    vy: Math.sin(a) * sp,
    vz: 0.18 + Math.random() * 0.34,
    life: 0.5 + Math.random() * 0.8,
    maxLife: 1.3,
    kind: 1,
  });
}

function updateParticles(t, dt) {
  let spawned = 0;
  for (const b of tree.branches) {
    if (spawned >= 2) break;
    if (b.isRoot) continue;
    if (t > b.t0 && t < b.t1 && Math.random() < dt * 4) {
      const p = Math.min(1, (t - b.t0) / b.dur);
      const prog = 1 - Math.pow(1 - p, 1.8);
      const pos = branchPointAt(b, prog);
      spawnSpark(pos[0], pos[1], pos[2]);
      spawned++;
    }
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    if (p.kind === 0) p.vz -= 0.17 * dt;
    else p.vz -= 0.05 * dt;
    p.vx += Math.sin(t * 1.3 + p.x * 0.7) * 0.16 * dt;
    p.vy += Math.cos(t * 1.1 + p.y * 0.7) * 0.16 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    if (p.z < 0.03) {
      p.z = 0.03;
      p.vz = Math.abs(p.vz) * 0.2;
      p.vx *= 0.65;
      p.vy *= 0.65;
    }
  }
}

function drawParticles() {
  for (const p of particles) {
    const wx = p.x + swayXAt(p.x, p.y, p.z, 0);
    const wy = p.y + swayYAt(p.x, p.y, p.z, 0);
    projectPoint(wx, wy, p.z);
    if (P.z < 0.2) continue;
    const frac = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.7)));
    if (p.kind === 0) {
      const glyph = frac > 0.62 ? G_STAR : frac > 0.32 ? CHAR_IDX[","] : G_DOT;
      const lum = 0.28 + frac * 0.5;
      putMarker(P.x, P.y, P.z - 0.04, glyph, palIdx(PINK_START, PINK_STEPS, lum));
    } else {
      const glyph = frac > 0.5 ? G_STAR : frac > 0.25 ? G_PLUS : G_DOT;
      const lum = 0.35 + frac * 0.55;
      putMarker(P.x, P.y, P.z - 0.04, glyph, palIdx(GOLD_START, GOLD_STEPS, lum));
    }
  }
}

function drawMotes(t) {
  const span = tree.height * 1.05;
  for (const m of motes) {
    const z = 0.25 + ((((m.z + t * m.rise) % span) + span) % span);
    const x = m.x + Math.sin(t * 0.33 + m.phase) * 0.45;
    const y = m.y + Math.cos(t * 0.26 + m.phase * 1.3) * 0.4;
    projectPoint(x, y, z);
    if (P.z < 0.2) continue;
    if (P.x < 0 || P.x > W || P.y < 0 || P.y > H) continue;
    const c = Math.floor(P.x / cw);
    const r = Math.floor(P.y / ch);
    if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
    const idx = r * cols + c;
    const tw = 0.6 + 0.4 * Math.sin(t * 1.7 + m.phase * 3);
    const lum = Math.max(0.05, m.lum * tw);
    const glyph = (dither[idx] & 3) === 0 ? CHAR_IDX[","] : G_DOT;
    putMarker(P.x, P.y, P.z + 0.2, glyph, palIdx(GOLD_START, GOLD_STEPS, lum * 0.7));
  }
}

function postEdges() {
  for (let r = 0; r < rows; r++) {
    const rowBase = r * cols;
    for (let c = 0; c < cols; c++) {
      const idx = rowBase + c;
      if (kindBuf[idx] !== 1 || glyphBuf[idx] === 0) continue;
      const filledL = c > 0 && kindBuf[idx - 1] === 1;
      const filledR = c < cols - 1 && kindBuf[idx + 1] === 1;
      const filledU = r > 0 && kindBuf[idx - cols] === 1;
      const filledD = r < rows - 1 && kindBuf[idx + cols] === 1;
      let edge = !filledL || !filledR || !filledU || !filledD;
      if (!edge) {
        const dC = -depthBuf[idx];
        const maxJump = Math.max(
          Math.abs(dC + depthBuf[idx - 1]),
          Math.abs(dC + depthBuf[idx + 1]),
          Math.abs(dC + depthBuf[idx - cols]),
          Math.abs(dC + depthBuf[idx + cols]),
        );
        if (maxJump > 0.42) edge = true;
      }
      if (!edge) continue;

      const dC = -depthBuf[idx];
      const dL = filledL ? -depthBuf[idx - 1] : dC;
      const dR = filledR ? -depthBuf[idx + 1] : dC;
      const dU = filledU ? -depthBuf[idx - cols] : dC;
      const dD = filledD ? -depthBuf[idx + cols] : dC;
      const gx = dR - dL;
      const gy = dD - dU;
      let glyph = 0;
      if (Math.abs(gx) + Math.abs(gy) > 0.002) {
        const tx = -gy;
        const ty = gx;
        if (Math.abs(tx) > 1.7 * Math.abs(ty)) glyph = G_DASH;
        else if (Math.abs(ty) > 1.7 * Math.abs(tx)) glyph = G_PIPE;
        else glyph = tx * ty > 0 ? G_BSLASH : G_SLASH;
      } else {
        const r0 = Math.max(0, r - 1);
        const r1 = Math.min(rows - 1, r + 1);
        const c0 = Math.max(0, c - 1);
        const c1 = Math.min(cols - 1, c + 1);
        const fUL = r0 < r && c0 < c && kindBuf[(r - 1) * cols + c - 1] === 1;
        const fUR = r0 < r && c1 > c && kindBuf[(r - 1) * cols + c + 1] === 1;
        const fDL = r1 > r && c0 < c && kindBuf[(r + 1) * cols + c - 1] === 1;
        const fDR = r1 > r && c1 > c && kindBuf[(r + 1) * cols + c + 1] === 1;
        if ((filledL || filledR) && !(filledU || filledD)) glyph = G_DASH;
        else if ((filledU || filledD) && !(filledL || filledR)) glyph = G_PIPE;
        else if ((fUR || fDL) && !(fUL || fDR)) glyph = G_SLASH;
        else if ((fUL || fDR) && !(fUR || fDL)) glyph = G_BSLASH;
        else glyph = G_PLUS;
      }
      glyphBuf[idx] = glyph;
      const pal = colorBuf[idx];
      const zcEdge = depthBuf[idx];
      const fogEdge = Math.max(0, Math.min(1, (zcEdge - tree.radius * 2.15) / (tree.radius * 2.05)));
      const boost = Math.round(9 * (1 - fogEdge));
      if (pal < BARK_STEPS) colorBuf[idx] = Math.min(BARK_START + BARK_STEPS - 1, pal + boost);
      else if (pal < MOSS_START + MOSS_STEPS) colorBuf[idx] = Math.min(MOSS_START + MOSS_STEPS - 1, pal + Math.round(boost * 0.7));
    }
  }
}

function drawScene() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.fillStyle = bgGrad || BG;
  ctx.fillRect(0, 0, W, H);

  for (let r = 0; r < rows; r++) {
    const base = r * cols;
    const dy = r * ch;
    for (let c = 0; c < cols; c++) {
      const idx = base + c;
      const g = glyphBuf[idx];
      if (!g) continue;
      const atlas = atlases[colorBuf[idx]];
      ctx.drawImage(atlas, (g - 1) * gwDev, 0, gwDev, ghDev, c * cw, dy, cw, ch);
    }
  }

  glowCtx.clearRect(0, 0, glowCanvas.width, glowCanvas.height);
  glowCtx.globalCompositeOperation = "source-over";
  glowCtx.drawImage(canvas, 0, 0, glowCanvas.width, glowCanvas.height);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = 0.2;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(glowCanvas, 0, 0, canvas.width, canvas.height);
  ctx.restore();
  if (vignetteGrad) {
    ctx.fillStyle = vignetteGrad;
    ctx.fillRect(0, 0, W, H);
  }
}

function frame(now) {
  if (!running) return;
  const t = Math.max(0, ((now - startAt) / 1000) * timeScale);
  const dt = Math.min(0.05, Math.max(0.001, (now - lastAt) / 1000));
  lastAt = now;

  setupCamera(t);
  updateSites(t, dt, now);
  updateParticles(t, dt);

  depthBuf.fill(1e9);
  glyphBuf.fill(0);

  drawGround(t);
  for (const branch of tree.branches) drawBranch(branch, t);
  drawBuds(t);
  drawFlowers(t);
  drawParticles();
  drawMotes(t);
  postEdges();
  drawScene();

  if (onProgress) onProgress(Math.min(1, t / (tree.maxTime + 0.25)));
  if (!grown && t >= tree.maxTime + 0.25) {
    grown = true;
    if (onGrown) onGrown();
  }

  rafId = requestAnimationFrame(frame);
}

export function createAsciiBloom(options = {}) {
  canvas = options.canvas;
  container = options.container ?? options.canvas?.parentElement ?? null;
  ctx = canvas.getContext("2d");
  glowCanvas = document.createElement("canvas");
  glowCtx = glowCanvas.getContext("2d");
  REDUCED = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  timeScale = options.timeScale ?? 1;
  onProgress = options.onProgress ?? null;
  onGrown = options.onGrown ?? null;
  seed = options.seed ?? 0x0b10055;
  tree = null;
  W = 0;
  H = 0;
  grown = false;
  running = true;
  pointer.x = -1e4;
  pointer.y = -1e4;
  pointer.active = false;
  pointer.lastMove = -1e9;

  buildPalette();
  resize();

  const onPointerMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const dist = Math.hypot(px - pointer.x, py - pointer.y);
    pointer.x = px;
    pointer.y = py;
    pointer.active = true;
    if (dist > 0.05) pointer.lastMove = performance.now();
  };
  const onPointerLeave = () => {
    pointer.active = false;
    pointer.lastMove = -1e9;
  };
  const onResize = () => resize();
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerleave", onPointerLeave);

  let ro = null;
  if (typeof ResizeObserver !== "undefined" && container) {
    ro = new ResizeObserver(onResize);
    ro.observe(container);
  } else {
    window.addEventListener("resize", onResize);
  }

  rafId = requestAnimationFrame(frame);

  return {
    destroy() {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      if (ro) ro.disconnect();
      else window.removeEventListener("resize", onResize);
      canvas = null;
      container = null;
      ctx = null;
      glowCanvas = null;
      glowCtx = null;
      tree = null;
    },
  };
}
