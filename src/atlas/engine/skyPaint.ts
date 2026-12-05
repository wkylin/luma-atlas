import { createStarChart } from "@/atlas/data/starChart";
/**
 * Paints tonight's sky onto two canvases: the back one holds the night itself (its colour, the glow along the horizon,
 * the Milky Way, the faint stars, nebulae, and the land), the front one the constellation
 * figures and their stars, so the figures always move as one. The brightest stars come back as a list for the caller to
 * draw as twinkling sprites. Dark is the night; light is an observer's chart in ink on pale paper. Everything random is
 * seeded, so a sky paints the same way every time.
 */
import { SKY_FIGURES, SKY_GLOWS, SKY_STARS, type SkyClass } from "@/atlas/data/skyCatalogue";
import { mountainTop, paintLand } from "@/atlas/engine/skyLand";
import { moonAt, planetsAt } from "@/atlas/engine/skyBodies";
import {
  galacticPlane,
  groundVector,
  horizonLine,
  project,
  siderealHours,
  skyCamera,
  skyVector,
  type SkyCamera,
  type SkyPlace,
  type Vec3,
} from "@/atlas/engine/skyMath";

const TAU = Math.PI * 2, D2R = Math.PI / 180;
type Rgb = [number, number, number];
type Ctx = CanvasRenderingContext2D;

export interface SkyPaintOptions {
  /** The sky's area in CSS px; `bleedY` more is painted above and below so the layers can drift. */
  width: number;
  height: number;
  bleedY: number;
  /** Device pixels per CSS px on each canvas. */
  backScale: number;
  frontScale: number;
  light: boolean;
  place: SkyPlace;
  /** UTC instant of the sky. */
  at: number;
  faces: number;
  land: boolean;
  seed: number;
  backgroundOnly?: boolean;
}

/** A twinkling star for the caller to draw: centre in CSS px, size, colour. */
export type SkySprite = [x: number, y: number, size: number, colour: string];
export type SkyCanvas = HTMLCanvasElement;

/** Sizes a layer `width` x (`height` + 2 `bleed`) CSS px at `scale` device px each, its origin at the sky's top. */
export function sizeSkyCanvas(cv: SkyCanvas, width: number, height: number, bleed: number, scale: number): CanvasRenderingContext2D {
  cv.width = Math.round(width * scale);
  cv.height = Math.round((height + 2 * bleed) * scale);
  cv.style.width = `${width}px`;
  cv.style.height = `${height + 2 * bleed}px`;
  cv.style.top = `${-bleed}px`;
  const c = cv.getContext("2d")!;
  c.setTransform(scale, 0, 0, scale, 0, bleed * scale);
  return c;
}

// ── seeded randomness and noise ──
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function noise2(seed: number): (x: number, y: number) => number {
  const r = seededRandom(seed), perm = new Uint8Array(512), a: number[] = [];
  for (let i = 0; i < 256; i++) a[i] = i;
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  for (let i = 0; i < 512; i++) perm[i] = a[i & 255];
  const GX = [1, -1, 0, 0, 0.7071, -0.7071, 0.7071, -0.7071], GY = [0, 0, 1, -1, 0.7071, 0.7071, -0.7071, -0.7071];
  return (x, y) => {
    let X = Math.floor(x), Y = Math.floor(y);
    x -= X; y -= Y; X &= 255; Y &= 255;
    const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10);
    const aa = perm[perm[X] + Y] & 7, ab = perm[perm[X] + Y + 1] & 7, ba = perm[perm[X + 1] + Y] & 7, bb = perm[perm[X + 1] + Y + 1] & 7;
    const g00 = GX[aa] * x + GY[aa] * y, g10 = GX[ba] * (x - 1) + GY[ba] * y;
    const g01 = GX[ab] * x + GY[ab] * (y - 1), g11 = GX[bb] * (x - 1) + GY[bb] * (y - 1);
    const x1 = g00 + u * (g10 - g00), x2 = g01 + u * (g11 - g01);
    return x1 + v * (x2 - x1);
  };
}
function fbm(n: (x: number, y: number) => number, x: number, y: number, oct: number): number {
  let s = 0, amp = 0.5, f = 1, norm = 0;
  for (let o = 0; o < oct; o++) { s += amp * n(x * f + o * 17.3, y * f - o * 9.1); norm += amp; amp *= 0.52; f *= 2.03; }
  return s / norm;
}

// ── colours ──
const hex = (h: string): Rgb => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgba = (c: Rgb, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
/** A star's colour by its class: the real temperatures at night, ink by brightness on the chart. */
const STAR_LIGHT: Record<SkyClass, string> = { O: "#b9caff", B: "#c4d2ff", A: "#e4ebff", F: "#f8f7ff", G: "#fff1de", K: "#ffd5a6", M: "#ffb57a" };
const FIELD_DARK: [string, number][] = [["#a9bcff", 0.15], ["#c8d5ff", 0.25], ["#f3f5ff", 0.31], ["#fff1de", 0.16], ["#ffd5a6", 0.09], ["#ffb48a", 0.04]];
const FIELD_INK: [string, number][] = [["#312e81", 0.34], ["#3730a3", 0.3], ["#4c1d95", 0.22], ["#5b21b6", 0.14]];
function pick(r: () => number, table: [string, number][]): string {
  const x = r();
  let s = 0;
  for (const [c, w] of table) { s += w; if (x <= s) return c; }
  return table[table.length - 1][0];
}

// ── drawing helpers ──
function wash(c: Ctx, x: number, y: number, rx: number, ry: number, col: Rgb, a: number): void {
  if (a <= 0 || rx <= 0 || ry <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, rgba(col, a));
  g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, rx, 0, TAU);
  c.fill();
  c.restore();
}
interface FieldOpts { n: number; x0: number; y0: number; w: number; h: number; px: number; light: boolean; pow: number; base: number; size: number; minA: number; maxA: number; dens?: (x: number, y: number) => number }
function field(c: Ctx, r: () => number, o: FieldOpts): void {
  let tries = 0, made = 0;
  const table = o.light ? FIELD_INK : FIELD_DARK;
  while (made < o.n && tries < o.n * 40) {
    tries++;
    const x = o.x0 + r() * o.w, y = o.y0 + r() * o.h;
    if (o.dens && r() > o.dens(x, y)) continue;
    made++;
    const b = Math.pow(r(), o.pow);
    c.globalAlpha = o.minA + b * (o.maxA - o.minA);
    c.fillStyle = pick(r, table);
    c.beginPath();
    c.arc(x, y, o.base * o.px + b * o.size * o.px, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
}

/** A procedural Milky Way backdrop. This is an artistic layer, separate from the projected catalogue. */
function paintGalacticDust(c: Ctx, width: number, height: number, seed: number): void {
  const cell = 5;
  const w = Math.max(1, Math.ceil(width / cell)), h = Math.max(1, Math.ceil(height / cell));
  const texture = document.createElement("canvas");
  texture.width = w; texture.height = h;
  const ctx = texture.getContext("2d");
  if (!ctx) return;
  const pixels = ctx.createImageData(w, h), n = noise2(seed + 120);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x / w, v = y / h;
    const centre = 0.74 - 0.58 * u + 0.035 * n(u * 4, 2.5);
    const distance = (v - centre) / 0.19;
    const band = Math.exp(-distance * distance * 1.4);
    const cloud = Math.max(0, Math.min(1, 0.48 + fbm(n, u * 7, v * 9, 4) * 2.1));
    const lane = Math.exp(-(((v - centre - 0.035 - n(u * 7, 0.8) * 0.05) / 0.028) ** 2));
    const warm = Math.max(0, Math.min(1, (u - 0.38) * 1.5));
    const a = band * (0.16 + cloud * 0.65) * (1 - lane * 0.76);
    const i = (y * w + x) * 4;
    pixels.data[i] = 132 + warm * 92;
    pixels.data[i + 1] = 151 + warm * 50;
    pixels.data[i + 2] = 207 - warm * 55;
    pixels.data[i + 3] = Math.round(a * 220);
  }
  ctx.putImageData(pixels, 0, 0);
  c.save(); c.globalCompositeOperation = "screen"; c.imageSmoothingEnabled = true;
  c.drawImage(texture, 0, 0, width, height); c.restore();
  const random = seededRandom(seed + 211);
  field(c, random, {
    n: Math.min(12000, Math.round(width * height / 55)), x0: 0, y0: 0, w: width, h: height,
    px: 1, light: false, pow: 5, base: 0.16, size: 0.65, minA: 0.12, maxA: 0.8,
    dens: (x, y) => {
      const u = x / width, v = y / height, centre = 0.74 - 0.58 * u;
      return Math.exp(-(((v - centre) / 0.18) ** 2) * 1.3) * (0.35 + 0.5 * random());
    },
  });
}

/** Decorative constellation clusters inspired by a deep-space star chart. Coordinates are not astronomical. */
function paintStarChart(c: Ctx, width: number, height: number): SkySprite[] {
  const groups = createStarChart(width, height);
  const sprites: SkySprite[] = [];
  let starIndex = 0;
  const scale = Math.max(0.48, Math.min(0.85, Math.min(width / 1000, height / 950)));
  c.save(); c.lineCap = "round"; c.lineWidth = 1;
  for (const group of groups) {
    for (const [from, to] of group.edges) {
      const a = group.stars[from], b = group.stars[to];
      const x = a.x * width, y = a.y * height, dx = (b.x - a.x) * width, dy = (b.y - a.y) * height;
      const length = Math.hypot(dx, dy);
      if (length < 4) continue;
      const gap = Math.min(5, length * .2);
      c.strokeStyle = "rgba(201, 172, 112, .36)";
      c.beginPath(); c.moveTo(x + dx / length * gap, y + dy / length * gap);
      c.lineTo(x + dx - dx / length * gap, y + dy - dy / length * gap); c.stroke();
    }
    for (const star of group.stars) {
      const i = ++starIndex, x = star.x * width, y = star.y * height;
      const bright = star.magnitude < 1.8;
      const warm = star.spectralClass === "K" || star.spectralClass === "M" || star.spectralClass === "G";
      const colour: Rgb = warm ? [255, 216, 166] : [219, 232, 255];
      const radius = (bright ? 4.8 : 2.7) * scale;
      const animated = bright || i % 3 === 0;
      c.globalAlpha = animated ? .32 : 1;
      wash(c, x, y, radius * 7, radius * 7, colour, bright ? .34 : .22);
      wash(c, x, y, radius * 2.4, radius * 2.4, colour, .64);
      const glow = c.createLinearGradient(x - radius * 10, y, x + radius * 10, y);
      glow.addColorStop(0, rgba(colour, 0)); glow.addColorStop(.5, rgba(colour, bright ? .55 : .32)); glow.addColorStop(1, rgba(colour, 0));
      c.strokeStyle = glow; c.lineWidth = .75; c.beginPath(); c.moveTo(x - radius * 10, y); c.lineTo(x + radius * 10, y); c.stroke();
      const vertical = c.createLinearGradient(x, y - radius * 10, x, y + radius * 10);
      vertical.addColorStop(0, rgba(colour, 0)); vertical.addColorStop(.5, rgba(colour, bright ? .55 : .3)); vertical.addColorStop(1, rgba(colour, 0));
      c.strokeStyle = vertical; c.beginPath(); c.moveTo(x, y - radius * 10); c.lineTo(x, y + radius * 10); c.stroke();
      c.fillStyle = "#fffdf6"; c.beginPath(); c.arc(x, y, radius, 0, TAU); c.fill();
      c.globalAlpha = 1;
      if (animated) sprites.push([x, y, radius * (bright ? 3 : 2.2), warm ? "#ffddb1" : "#e1edff"]);
    }
  }
  c.restore();
  return sprites;
}

// ── soft deep-sky light: nebulae and clusters ──
function glow(c: Ctx, cam: SkyCamera, lst: number, lat: number, g: (typeof SKY_GLOWS)[number], light: boolean): void {
  const [ra, dec, size, ratio, , kind] = g;
  const v = skyVector(ra, dec, lst, lat);
  if (v[2] < 0.02) return;
  const q = project(cam, v), q2 = project(cam, skyVector(ra, dec + 1, lst, lat));
  if (!q || !q2) return;
  const s = Math.hypot(q2[0] - q[0], q2[1] - q[1]), R = size * s * 0.5;
  if (kind === "nebula") {
    const radius = Math.max(R, 3);
    wash(c, q[0], q[1], radius * 2.4, radius * 2.4 * ratio, hex(light ? "#c4b5fd" : "#df81bc"), light ? 0.35 : 0.4);
    wash(c, q[0] + radius * 0.3, q[1] - radius * 0.15, radius * 1.3, radius * 1.4 * ratio, hex(light ? "#8b8ee6" : "#a78bfa"), light ? 0.3 : 0.35);
    wash(c, q[0], q[1], radius * 0.7, radius * 0.7 * ratio, hex(light ? "#7c3aed" : "#fde7ff"), light ? 0.4 : 0.55);
    return;
  }
  if (kind === "cluster") {
    wash(c, q[0], q[1], Math.max(R, 4), Math.max(R * ratio, 4), hex(light ? "#6d28d9" : "#dbe7ff"), light ? 0.4 : 0.55);
    return;
  }

}

/** Paints both layers; returns the brightest stars as sprites. */
export function paintSky(back: Ctx, front: Ctx, o: SkyPaintOptions): SkySprite[] {
  const { width: W, height: H, bleedY: B, light } = o;
  const k = H / 868; // the design's phone is 868 px tall
  const hyAt = H - 108 * k;
  const cam = skyCamera(W, H, o.faces, hyAt);
  const hz = horizonLine(cam), hy = hz(W / 2);
  const lst = siderealHours(o.at, o.place.lon), lat = o.place.lat;
  const r = seededRandom(o.seed), n1 = noise2(o.seed + 41);
  const pxB = 1 / o.backScale, pxF = 1 / o.frontScale;
  const x0 = 0, y0 = -B, w = W, h = H + 2 * B;

  // The dark preview is a decorative full-frame star chart, without a horizon or ground.
  if (!light) {
    back.fillStyle = "#030304"; back.fillRect(x0, y0, w, h);
    paintGalacticDust(back, W, H, o.seed);
    const stars = seededRandom(o.seed + 521);
    field(back, stars, { n: Math.min(5000, Math.round(W * H / 320)), x0, y0, w, h,
      px: pxB, light: false, pow: 4, base: .25, size: .95, minA: .12, maxA: .82 });
    return o.backgroundOnly ? [] : paintStarChart(front, W, H);
  }

  // the night
  const base = back.createLinearGradient(0, y0, 0, y0 + h);
  base.addColorStop(0, light ? "#fbfbff" : "#02040f");
  base.addColorStop(1, light ? "#f1f1ff" : "#070d28");
  back.fillStyle = base;
  back.fillRect(x0, y0, w, h);
  const glowG = back.createLinearGradient(0, hy - 200 * k, 0, hy + 10 * k);
  glowG.addColorStop(0, light ? "rgba(196,181,253,0)" : "rgba(40,60,150,0)");
  glowG.addColorStop(1, light ? "rgba(196,181,253,.3)" : "rgba(52,78,180,.26)");
  back.fillStyle = glowG;
  back.fillRect(x0, hy - 200 * k, w, h);

  // A textured, illustrative galaxy adds depth independently of celestial positions.
  if (!light) paintGalacticDust(back, W, H, o.seed);

  // the observer's chart, in the light only: rings of altitude and bearings every 15°, and the horizon
  const path = (pts: Vec3[], col: string, lw: number) => {
    back.strokeStyle = col;
    back.lineWidth = lw;
    back.beginPath();
    let on = false;
    for (const p of pts) {
      const q = project(cam, p);
      if (!q) { on = false; continue; }
      if (on) back.lineTo(q[0], q[1]);
      else { back.moveTo(q[0], q[1]); on = true; }
    }
    back.stroke();
  };
  if (light) {
    for (let al = 15; al <= 75; al += 15) { const pts: Vec3[] = []; for (let a = o.faces - 80; a <= o.faces + 80; a++) pts.push(groundVector(al, a)); path(pts, "rgba(99,102,241,.13)", pxB); }
    for (let b = Math.round((o.faces - 90) / 15) * 15; b <= o.faces + 90; b += 15) { const pts: Vec3[] = []; for (let al = 0; al <= 88; al++) pts.push(groundVector(al, b)); path(pts, "rgba(99,102,241,.11)", pxB); }
  }

  // the Milky Way along the galactic plane, brightest towards its heart in Sagittarius
  back.globalCompositeOperation = light ? "source-over" : "lighter";
  for (let l = 0; l < 360; l += 2.2) {
    const [ra, dec] = galacticPlane(l), v = skyVector(ra, dec, lst, lat);
    if (v[2] < -0.05) continue;
    const q = project(cam, v);
    if (!q || q[0] < -140 * k || q[0] > W + 140 * k || q[1] < y0 - 140 * k || q[1] > y0 + h + 140 * k) continue;
    const dl = Math.min(l, 360 - l), heart = 1 + 1.6 * Math.exp(-((dl / 32) ** 2));
    const a = (0.5 + fbm(n1, l / 16, 0.5, 3) * 1.3) * (light ? 0.11 : 0.085) * heart;
    const col = hex(light ? "#a5b4fc" : dl < 40 ? "#ffe0c2" : "#a9b8ff");
    wash(back, q[0] + (r() - 0.5) * 24 * k, q[1] + (r() - 0.5) * 24 * k, (70 + r() * 36) * k, (70 + r() * 36) * k, col, Math.max(0, Math.min(0.3, a)));
  }
  back.globalCompositeOperation = "source-over";

  // the faint stars, a seeded scatter above the horizon
  const area = (W * H) / (400 * 868);
  field(back, r, { n: Math.round((light ? 560 : 1350) * area), x0, y0, w, h: hy - y0 + 4, px: pxB, light, pow: 3.4, base: 0.45, size: 0.9, minA: light ? 0.1 : 0.16, maxA: light ? 0.42 : 0.78 });
  for (const g of SKY_GLOWS) glow(back, cam, lst, lat, g, light);
  if (o.land) paintLand(back, W, H, y0 + h, hz, light);
  if (o.backgroundOnly) return [];

  // Keep constellation lines and celestial bodies behind the mountain skyline.
  if (o.land) {
    front.save();
    front.beginPath();
    front.moveTo(-60, y0 - 60);
    front.lineTo(W + 60, y0 - 60);
    for (let x = W + 60; x >= -60; x -= 4) front.lineTo(x, mountainTop(x, W, H, hz));
    front.closePath();
    front.clip();
  }

  // the figures and their stars, together on the front layer
  const at = new Map<string, { p: [number, number]; m: number; c: SkyClass }>();
  for (const [key, ra, dec, mag, cls] of SKY_STARS) {
    const v = skyVector(ra, dec, lst, lat);
    if (v[2] <= 0.05) continue;
    const p = project(cam, v);
    if (p && p[0] > -60 && p[0] < W + 60 && p[1] > y0 - 60 && p[1] < hz(p[0])) at.set(key, { p, m: mag, c: cls });
  }
  const rad = (m: number) => Math.max(0.6 * pxF, (light ? 4 - m * 0.66 : 3.6 - m * 0.58) * pxF);
  front.lineCap = "round";
  front.strokeStyle = light ? "rgba(109,40,217,.42)" : "rgba(196,181,253,.34)";
  front.lineWidth = 1.25 * pxF;
  for (const figure of SKY_FIGURES) {
    for (const pair of figure.split(" ")) {
      const [ka, kb] = pair.split("-"), sa = at.get(ka), sb = at.get(kb);
      if (!sa || !sb) continue;
      const dx = sb.p[0] - sa.p[0], dy = sb.p[1] - sa.p[1], len = Math.hypot(dx, dy);
      const ga = rad(Math.max(sa.m, -0.4)) + 5 * pxF + (sa.m < 0.6 ? 6 : 0), gb = rad(Math.max(sb.m, -0.4)) + 5 * pxF + (sb.m < 0.6 ? 6 : 0);
      if (len <= ga + gb + 2) continue;
      front.beginPath();
      front.moveTo(sa.p[0] + (dx / len) * ga, sa.p[1] + (dy / len) * ga);
      front.lineTo(sb.p[0] - (dx / len) * gb, sb.p[1] - (dy / len) * gb);
      front.stroke();
    }
  }
  const sprites: SkySprite[] = [];
  for (const s of at.values()) {
    const col = light ? (s.m < 1.5 ? "#312e81" : "#4338ca") : STAR_LIGHT[s.c];
    if (s.m < 0.6) {
      if (!o.land || s.p[1] < mountainTop(s.p[0], W, H, hz) - 12 * k) sprites.push([s.p[0], s.p[1], (9 + (0.6 - s.m) * 4) * k, col]);
      continue;
    }
    const rr = rad(s.m);
    if (!light && s.m < 2.6) {
      const halo = rr * 5.5 + 5;
      wash(front, s.p[0], s.p[1], halo, halo, hex(col), 0.45);
      if (s.m < 1.8) {
        const ray = Math.max(6, rr * 5);
        front.save();
        front.strokeStyle = rgba(hex(col), 0.42);
        front.lineWidth = 0.65 * pxF;
        front.beginPath();
        front.moveTo(s.p[0] - ray, s.p[1]); front.lineTo(s.p[0] + ray, s.p[1]);
        front.moveTo(s.p[0], s.p[1] - ray); front.lineTo(s.p[0], s.p[1] + ray);
        front.stroke(); front.restore();
      }
    }
    front.fillStyle = col;
    front.beginPath();
    front.arc(s.p[0], s.p[1], rr, 0, TAU);
    front.fill();
    if (light) { front.strokeStyle = "rgba(255,255,255,.95)"; front.lineWidth = 1.3 * pxF; front.stroke(); }
  }
  paintBodies(front, cam, lst, lat, o, hz, k, pxF);
  if (o.land) front.restore();
  return sprites;
}

/**
 * Tonight's Moon, in its phase and lit from the Sun's side, and the bright planets, steady (they don't twinkle), with
 * the stars on the front layer. Both are drawn larger than life, as the bright stars are.
 */
function paintBodies(c: Ctx, cam: SkyCamera, lst: number, lat: number, o: SkyPaintOptions, hz: (x: number) => number, k: number, px: number): void {
  const { light } = o;
  const inView = (ra: number, dec: number) => {
    const v = skyVector(ra, dec, lst, lat);
    if (v[2] <= 0.02) return null;
    const p = project(cam, v);
    return p && p[0] > -40 && p[0] < o.width + 40 && p[1] > -o.bleedY && p[1] < hz(p[0]) ? p : null;
  };
  for (const planet of planetsAt(o.at)) {
    if (planet.mag > 2.2) continue;
    const p = inView(planet.ra, planet.dec);
    if (!p) continue;
    const r = Math.max(1.8, light ? 4.6 - planet.mag * 0.55 : 4.1 - planet.mag * 0.5) * px;
    if (light) {
      c.fillStyle = "#312e81";
      c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill();
      c.strokeStyle = "rgba(49,46,129,.5)"; c.lineWidth = px;
      c.beginPath(); c.arc(p[0], p[1], r + 2.8 * px, 0, TAU); c.stroke();
    } else {
      wash(c, p[0], p[1], r * 4.5 + 3, r * 4.5 + 3, hex(planet.colour), 0.42);
      c.fillStyle = planet.colour;
      c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill();
    }
  }
  const moon = moonAt(o.at), mp = inView(moon.ra, moon.dec);
  if (!mp) return;
  // which way the Sun lies: a point two degrees from the Moon towards it, on the screen
  const eq = (ra: number, dec: number) => [Math.cos(dec * D2R) * Math.cos(ra * 15 * D2R), Math.cos(dec * D2R) * Math.sin(ra * 15 * D2R), Math.sin(dec * D2R)];
  const m = eq(moon.ra, moon.dec), s = eq(moon.sunRa, moon.sunDec), dot = m[0] * s[0] + m[1] * s[1] + m[2] * s[2];
  const t = [s[0] - dot * m[0], s[1] - dot * m[1], s[2] - dot * m[2]], tl = Math.hypot(t[0], t[1], t[2]) || 1;
  const q = m.map((v, i) => Math.cos(2 * D2R) * v + (Math.sin(2 * D2R) * t[i]) / tl);
  const qv = skyVector((Math.atan2(q[1], q[0]) / D2R / 15 + 24) % 24, Math.asin(q[2]) / D2R, lst, lat), qp = project(cam, qv);
  const ang = qp ? Math.atan2(qp[1] - mp[1], qp[0] - mp[0]) : 0;
  const R = 7.5 * k;
  c.save();
  c.translate(mp[0], mp[1]);
  c.rotate(ang); // +x faces the Sun
  if (!light) wash(c, 0, 0, R * 5, R * 5, hex("#fdf6e3"), 0.14 + 0.16 * moon.lit);
  c.beginPath(); c.arc(0, 0, R, 0, TAU);
  c.fillStyle = light ? "#ffffff" : "rgba(28,32,62,.92)";
  c.fill();
  // the lit part: the bright limb's half, then the terminator back across (bulging to the dark side when gibbous)
  c.beginPath();
  c.arc(0, 0, R, -Math.PI / 2, Math.PI / 2, false);
  c.ellipse(0, 0, Math.max(0.01, R * Math.abs(2 * moon.lit - 1)), R, 0, Math.PI / 2, -Math.PI / 2, moon.lit < 0.5);
  c.closePath();
  c.fillStyle = light ? "#c7d2fe" : "#f3efe2";
  c.fill();
  if (light) { c.strokeStyle = "#4338ca"; c.lineWidth = px; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); }
  c.restore();
}
