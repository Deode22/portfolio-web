const canvas = document.getElementById("stage");
const hint = document.getElementById("hint");
const ctx = canvas.getContext("2d");

const BG = "#0A0B0A";
const BARK = ["#C58A5C", "#B47C52", "#9C6C48", "#886044", "#76573F", "#684F3D", "#5D4839"];
const PINKS = ["#FF9EC4", "#FF78AE", "#FFC2DC", "#FF5E9C", "#F7B7D2", "#FFE3EF"];
const TIP_COLOR = "#F4DCC0";
const FONT_STACK = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

let W = 0;
let H = 0;
let cw = 8;
let ch = 16;
let cols = 0;
let rows = 0;
let radius = 80;
let tree = null;
let startAt = 0;
let lastAt = 0;
let seed = 0x0b10055;
const pointer = { x: -1e4, y: -1e4, active: false, lastMove: -1e9 };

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

function shade(hex, k) {
  const [r, g, b] = hexToRgb(hex);
  const f = (v) => Math.min(255, Math.max(0, Math.round(v * k)));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

function clampUp(angle) {
  return Math.min(-0.45, Math.max(-Math.PI + 0.45, angle));
}

function buildTree(width, height, randomSeed) {
  const rng = mulberry32(randomSeed);
  const branches = [];
  const sites = [];
  const baseX = width * 0.5;
  const baseY = height * 0.92;
  const maxDepth = 7;
  const rootLen = Math.min(height * 0.22, width * 0.32);

  const addSite = (x, y, reveal) => {
    const pink = PINKS[Math.floor(rng() * PINKS.length)];
    const roll = rng();
    const glyph = roll < 0.7 ? "*" : roll < 0.9 ? "o" : "+";
    sites.push({
      x,
      y,
      reveal,
      bloom: 0,
      phase: rng() * Math.PI * 2,
      glyph,
      rgb: hexToRgb(pink),
    });
  };

  const addBranch = (x0, y0, angle, len, depth, t0) => {
    const dur = 0.42 + len * 0.003;
    const t1 = t0 + dur;
    const x1 = x0 + Math.cos(angle) * len;
    const y1 = y0 + Math.sin(angle) * len;
    const thick = depth === 0 ? 2 : depth === 1 ? 1 : 0;
    const tipRoll = rng();
    branches.push({
      x0,
      y0,
      x1,
      y1,
      depth,
      t0,
      t1,
      thick,
      color: shade(BARK[Math.min(depth, BARK.length - 1)], 0.88 + rng() * 0.24),
      tipGlyph: tipRoll < 0.55 ? "*" : tipRoll < 0.85 ? "+" : "o",
      tipColor: shade("#D9B48F", 0.75 + rng() * 0.3),
    });

    if (depth < maxDepth) {
      const kids = depth < 2 ? 2 : depth <= 4 && rng() < 0.25 ? 3 : 2;
      const spread = 0.28 + rng() * 0.24;
      for (let i = 0; i < kids; i++) {
        const k = kids === 1 ? 0 : (i / (kids - 1)) * 2 - 1;
        let a = angle + k * spread + (rng() - 0.5) * 0.22;
        a += (-Math.PI / 2 - a) * 0.12;
        a = clampUp(a);
        const childLen = len * (0.7 + rng() * 0.1);
        addBranch(x1, y1, a, childLen, depth + 1, t0 + dur * (0.72 + rng() * 0.1));
      }

      if (depth >= 2 && depth <= 4 && rng() < 0.28) {
        const frac = 0.45 + rng() * 0.3;
        const sx = x0 + (x1 - x0) * frac;
        const sy = y0 + (y1 - y0) * frac;
        const side = rng() < 0.5 ? -1 : 1;
        const a = clampUp(angle + side * (0.65 + rng() * 0.35));
        const sideLen = len * (0.45 + rng() * 0.16);
        addBranch(sx, sy, a, sideLen, depth + 1, t0 + dur * frac);
      }
    }

    if (depth >= maxDepth - 2) {
      const prob = depth === maxDepth ? 1 : depth === maxDepth - 1 ? 0.85 : 0.5;
      if (rng() < prob) addSite(x1, y1, t1);
      if (depth >= maxDepth - 1 && rng() < 0.45) {
        const frac = 0.35 + rng() * 0.4;
        addSite(x0 + (x1 - x0) * frac, y0 + (y1 - y0) * frac, t0 + dur * frac);
      }
    }
  };

  const addRoot = (angle, len) => {
    const t1 = 0.7;
    const x1 = baseX + Math.cos(angle) * len;
    const y1 = baseY + Math.sin(angle) * len;
    branches.push({
      x0: baseX,
      y0: baseY,
      x1,
      y1,
      depth: 2,
      t0: 0,
      t1,
      thick: 0,
      color: shade(BARK[1], 0.9),
      tipGlyph: null,
      tipColor: null,
    });
  };

  for (const a of [Math.PI * 0.32, Math.PI * 0.38, Math.PI * 0.62, Math.PI * 0.68]) {
    addRoot(a, height * 0.055);
  }

  addBranch(baseX, baseY, -Math.PI / 2 + (rng() - 0.5) * 0.08, rootLen, 0, 0.2);

  let maxTime = 0;
  for (const b of branches) {
    if (b.t1 > maxTime) maxTime = b.t1;
  }

  return { branches, sites, baseY, maxTime };
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const fontPx = Math.max(11, Math.min(16, Math.min(W, H) * 0.019));
  ctx.font = `700 ${fontPx}px ${FONT_STACK}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  cw = ctx.measureText("M").width;
  ch = fontPx * 1.12;
  cols = Math.max(40, Math.floor(W / cw));
  rows = Math.max(20, Math.floor(H / ch));
  radius = Math.max(64, Math.min(W, H) * 0.12);

  tree = buildTree(W, H, seed);
  startAt = performance.now();
  lastAt = startAt;
}

function swayX(x, y, t) {
  const up = Math.max(0, (tree.baseY - y) / (H * 0.8));
  const amp = Math.pow(up, 1.4);
  const w1 = Math.sin(t * 0.75 + (tree.baseY - y) * 0.008);
  const w2 = Math.sin(t * 1.9 + x * 0.004 + 1.3) * 0.35;
  return (w1 + w2) * 16 * amp;
}

function putCell(cells, x, y, glyph, color, priority) {
  const c = Math.floor(x / cw);
  const r = Math.floor(y / ch);
  if (c < 0 || c >= cols || r < 0 || r >= rows) return;
  const key = r * cols + c;
  const prev = cells.get(key);
  if (prev && prev.priority <= priority) return;
  cells.set(key, { ch: glyph, color, priority });
}

function glyphFor(dx, dy) {
  const ax = Math.abs(dx) / cw;
  const ay = Math.abs(dy) / ch;
  if (ay > ax * 1.65) return "|";
  if (ax > ay * 1.65) return "-";
  return dx * dy < 0 ? "/" : "\\";
}

function drawBranch(branch, t, cells) {
  if (t <= branch.t0) return;
  const progress = Math.min(1, (t - branch.t0) / (branch.t1 - branch.t0));
  const eased = 1 - Math.pow(1 - progress, 1.7);
  const dxp = branch.x1 - branch.x0;
  const dyp = branch.y1 - branch.y0;
  const lenPx = Math.hypot(dxp, dyp) || 1;
  const glyph = glyphFor(dxp, dyp);
  const step = Math.max(2, Math.min(cw, ch) * 0.45);
  const steps = Math.max(1, Math.ceil((lenPx * eased) / step));
  const nx = -dyp / lenPx;
  const ny = dxp / lenPx;
  const offsets = branch.thick === 2 ? [-1, -0.5, 0, 0.5, 1] : branch.thick === 1 ? [-0.5, 0.5] : [0];
  const spreadPx = cw * 0.62;

  for (let s = 0; s <= steps; s++) {
    const f = s / steps;
    const bx = branch.x0 + dxp * eased * f;
    const by = branch.y0 + dyp * eased * f;
    const sway = swayX(bx, by, t);
    for (const o of offsets) {
      putCell(cells, bx + nx * o * spreadPx + sway, by + ny * o * spreadPx, glyph, branch.color, branch.depth);
    }
  }

  if (progress < 1) {
    const ex = branch.x0 + dxp * eased;
    const ey = branch.y0 + dyp * eased;
    putCell(cells, ex + swayX(ex, ey, t), ey, "*", TIP_COLOR, -2);
  } else if (branch.tipGlyph) {
    putCell(cells, branch.x1 + swayX(branch.x1, branch.y1, t), branch.y1, branch.tipGlyph, branch.tipColor, -2);
  }
}

function updateBloom(t, dt, now) {
  const since = now - pointer.lastMove;
  const active = pointer.active && since <= 140;
  const drive = active ? Math.min(1, 1.4 * (1 - since / 140)) : 0;
  for (const site of tree.sites) {
    if (active && site.bloom < 1 && t >= site.reveal) {
      const sx = site.x + swayX(site.x, site.y, t);
      const d = Math.hypot(sx - pointer.x, site.y - pointer.y);
      if (d < radius) {
        const speed = (1.4 + (1 - d / radius) * 2.2) * drive;
        site.bloom = Math.min(1, site.bloom + dt * speed);
        continue;
      }
    }
    if (site.bloom > 0) site.bloom = Math.max(0, site.bloom - dt * 0.9);
  }
}

function drawSites(t, cells) {
  for (const site of tree.sites) {
    if (site.bloom <= 0.03 || t < site.reveal) continue;
    const b = site.bloom;
    const x = site.x + swayX(site.x, site.y, t) + Math.sin(t * 1.3 + site.phase) * 0.8 * b;
    const y = site.y + Math.cos(t * 0.9 + site.phase) * 0.6 * b;
    let glyph;
    if (b < 0.2) glyph = ".";
    else if (b < 0.42) glyph = ",";
    else if (b < 0.64) glyph = "+";
    else if (b < 0.86) glyph = "o";
    else glyph = site.glyph;
    const f = 0.55 + 0.45 * b + 0.08 * Math.sin(t * 2.1 + site.phase);
    const color = `rgb(${Math.round(site.rgb[0] * f)},${Math.round(site.rgb[1] * f)},${Math.round(site.rgb[2] * f)})`;
    putCell(cells, x, y, glyph, color, -5);
  }
}

function replant() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  tree = buildTree(W, H, seed);
  startAt = performance.now();
  lastAt = startAt;
  hint.classList.remove("visible");
}

function frame(now) {
  const t = (now - startAt) / 1000;
  const dt = Math.min(0.05, (now - lastAt) / 1000);
  lastAt = now;

  updateBloom(t, dt, now);

  const cells = new Map();
  for (const branch of tree.branches) drawBranch(branch, t, cells);
  drawSites(t, cells);

  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  for (const [key, cell] of cells) {
    const c = key % cols;
    const r = Math.floor(key / cols);
    ctx.fillStyle = cell.color;
    ctx.fillText(cell.ch, (c + 0.5) * cw, (r + 0.5) * ch);
  }

  if (t > Math.min(2.2, tree.maxTime)) hint.classList.add("visible");

  requestAnimationFrame(frame);
}

window.addEventListener("resize", resize);
window.addEventListener("pointermove", (e) => {
  const dist = Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y);
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.active = true;
  if (dist > 0.05) pointer.lastMove = performance.now();
});
window.addEventListener("pointerleave", () => {
  pointer.active = false;
  pointer.lastMove = -1e9;
});
window.addEventListener("pointerdown", replant);
window.addEventListener("keydown", (e) => {
  if (e.key === " " || e.key.toLowerCase() === "r") {
    e.preventDefault();
    replant();
  }
});

resize();
requestAnimationFrame(frame);
