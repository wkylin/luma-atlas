/**
 * Tonight's Moon and the bright planets, to the accuracy a picture needs: the Moon to about a degree (its main
 * periodic terms), the planets from JPL's approximate Keplerian elements (valid 1800–2050, arcminutes). Positions are
 * geocentric right ascension (hours) and declination (degrees) at a UTC instant.
 */
const D2R = Math.PI / 180;
const EPS = 23.4393 * D2R;
const norm = (a: number) => ((a % 360) + 360) % 360;
const days = (utc: number) => (utc - Date.UTC(2000, 0, 1, 12, 0)) / 86_400_000;

function toEquatorial(lonDeg: number, latDeg: number): [number, number] {
  const l = lonDeg * D2R, b = latDeg * D2R;
  const x = Math.cos(b) * Math.cos(l), y = Math.cos(b) * Math.sin(l), z = Math.sin(b);
  const ye = y * Math.cos(EPS) - z * Math.sin(EPS), ze = y * Math.sin(EPS) + z * Math.cos(EPS);
  return [norm(Math.atan2(ye, x) / D2R) / 15, Math.asin(ze) / D2R];
}

/** The Sun's ecliptic longitude in degrees. */
function sunLongitude(d: number): number {
  const L = 280.46 + 0.9856474 * d, g = (357.528 + 0.9856003 * d) * D2R;
  return norm(L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g));
}

export interface SkyMoon {
  ra: number;
  dec: number;
  /** Where the Sun is (for which side the Moon is lit). */
  sunRa: number;
  sunDec: number;
  /** Lit share of the disc, 0 (new) to 1 (full). */
  lit: number;
}

export function moonAt(utc: number): SkyMoon {
  const d = days(utc);
  const L = 218.316 + 13.176396 * d, M = (134.963 + 13.064993 * d) * D2R, F = (93.272 + 13.22935 * d) * D2R;
  const D = (297.85 + 12.190749 * d) * D2R, Ms = (357.529 + 0.98560028 * d) * D2R;
  // the largest periodic terms: equation of the centre, evection, variation, annual equation
  const lon = norm(L + 6.289 * Math.sin(M) + 1.274 * Math.sin(2 * D - M) + 0.658 * Math.sin(2 * D) - 0.186 * Math.sin(Ms));
  const lat = 5.128 * Math.sin(F);
  const sl = sunLongitude(d);
  const cosPsi = Math.cos(lat * D2R) * Math.cos((lon - sl) * D2R);
  const [ra, dec] = toEquatorial(lon, lat), [sunRa, sunDec] = toEquatorial(sl, 0);
  return { ra, dec, sunRa, sunDec, lit: (1 - cosPsi) / 2 };
}

type Elements = readonly [a: number, e: number, i: number, L: number, peri: number, node: number];
const PLANETS: Record<string, { el: Elements; rate: Elements; h: number; colour: string }> = {
  Mercury: { el: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593], rate: [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081], h: -0.42, colour: "#f2e9df" },
  Venus: { el: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255], rate: [0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418], h: -4.4, colour: "#fffbe8" },
  Earth: { el: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0], rate: [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0], h: 0, colour: "" },
  Mars: { el: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891], rate: [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343], h: -1.52, colour: "#ffad80" },
  Jupiter: { el: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909], rate: [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106], h: -9.4, colour: "#fff1d0" },
  Saturn: { el: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448], rate: [-0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794], h: -8.88, colour: "#f3e3b3" },
};

function heliocentric(name: string, T: number): [number, number, number] {
  const p = PLANETS[name];
  const [a, e, I, L, peri, node] = p.el.map((v, k) => v + p.rate[k] * T);
  const w = peri - node, M = norm(L - peri) * D2R;
  let E = M + e * Math.sin(M);
  for (let k = 0; k < 6; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const cw = Math.cos(w * D2R), sw = Math.sin(w * D2R), cO = Math.cos(node * D2R), sO = Math.sin(node * D2R), cI = Math.cos(I * D2R), sI = Math.sin(I * D2R);
  return [
    (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
    (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
    sw * sI * xp + cw * sI * yp,
  ];
}

export interface SkyPlanet {
  name: string;
  ra: number;
  dec: number;
  /** Visual magnitude, from distance only (no phase): enough to size the dot. */
  mag: number;
  colour: string;
}

export function planetsAt(utc: number): SkyPlanet[] {
  const T = days(utc) / 36525, earth = heliocentric("Earth", T);
  return ["Mercury", "Venus", "Mars", "Jupiter", "Saturn"].map((name) => {
    const h = heliocentric(name, T), g = [h[0] - earth[0], h[1] - earth[1], h[2] - earth[2]];
    const r = Math.hypot(h[0], h[1], h[2]), delta = Math.hypot(g[0], g[1], g[2]);
    const [ra, dec] = toEquatorial(norm(Math.atan2(g[1], g[0]) / D2R), Math.atan2(g[2], Math.hypot(g[0], g[1])) / D2R);
    return { name, ra, dec, mag: PLANETS[name].h + 5 * Math.log10(r * delta), colour: PLANETS[name].colour };
  });
}
