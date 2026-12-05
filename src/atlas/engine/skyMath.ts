/**
 * Where the stars stand: sidereal time, the sky as seen from the ground at a place, and a camera that looks along the
 * horizon. The sky is drawn as seen from the configured location, with the horizon near the bottom of the screen,
 * the zenith above it and the camera facing a compass bearing.
 */
const D2R = Math.PI / 180;

export interface SkyPlace {
  /** Degrees, north positive. */
  lat: number;
  /** Degrees, east positive. */
  lon: number;
  /** The place's offset from UTC in hours (no daylight saving in the markets this serves). */
  utcOffset: number;
}

export type Vec3 = [east: number, north: number, up: number];

/** The UTC instant at `hour` in the current night (which runs from 6 am to 6 am local time). */
export function tonightInstant(now: number, place: SkyPlace, hour: number): number {
  const local = new Date(now + place.utcOffset * 3_600_000);
  const nightStart = local.getUTCDate() - (local.getUTCHours() < 6 ? 1 : 0);
  const day = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), nightStart + (hour < 6 ? 1 : 0));
  return day + (hour - place.utcOffset) * 3_600_000;
}

/** Local sidereal time in hours. */
export function siderealHours(utc: number, lon: number): number {
  const days = (utc - Date.UTC(2000, 0, 1, 12, 0)) / 86_400_000;
  const gmst = 18.697374558 + 24.06570982441908 * days;
  return ((((gmst + lon / 15) % 24) + 24) % 24);
}

/** A star's direction from the place, as [east, north, up]; up below zero is under the horizon. */
export function skyVector(raHours: number, decDeg: number, lst: number, latDeg: number): Vec3 {
  const H = (lst - raHours) * 15 * D2R, d = decDeg * D2R, la = latDeg * D2R;
  const alt = Math.asin(Math.sin(la) * Math.sin(d) + Math.cos(la) * Math.cos(d) * Math.cos(H));
  const az = Math.atan2(-Math.cos(d) * Math.sin(H), Math.cos(la) * Math.sin(d) - Math.sin(la) * Math.cos(d) * Math.cos(H));
  return [Math.cos(alt) * Math.sin(az), Math.cos(alt) * Math.cos(az), Math.sin(alt)];
}

/** A direction on the ground's own grid: altitude above the horizon and compass bearing, both in degrees. */
export function groundVector(altDeg: number, azDeg: number): Vec3 {
  const alt = altDeg * D2R, az = azDeg * D2R;
  return [Math.cos(alt) * Math.sin(az), Math.cos(alt) * Math.cos(az), Math.sin(alt)];
}

export interface SkyCamera {
  f: Vec3;
  rt: Vec3;
  up: Vec3;
  /** Stereographic scale in px: shapes keep their look across the screen. */
  F: number;
  cx: number;
  cy: number;
  faces: number;
}

/**
 * A camera facing `faces` degrees with the horizon at `horizonY`. On wide screens the horizontal field of view is
 * limited to keep the projection and horizon from becoming excessively distorted at the edges.
 */
export function skyCamera(width: number, height: number, faces: number, horizonY: number): SkyCamera {
  const F = Math.max(0.645 * height, width / 1.9), cx = width / 2, cy = height / 2;
  const alt0 = 2 * Math.atan((horizonY - cy) / (2 * F)), az = faces * D2R;
  const f: Vec3 = [Math.cos(alt0) * Math.sin(az), Math.cos(alt0) * Math.cos(az), Math.sin(alt0)];
  const rt: Vec3 = [Math.cos(az), -Math.sin(az), 0];
  const up: Vec3 = [rt[1] * f[2] - rt[2] * f[1], rt[2] * f[0] - rt[0] * f[2], rt[0] * f[1] - rt[1] * f[0]];
  return { f, rt, up, F, cx, cy, faces };
}

export function project(cam: SkyCamera, v: Vec3): [number, number] | null {
  const df = v[0] * cam.f[0] + v[1] * cam.f[1] + v[2] * cam.f[2];
  if (df < -0.2) return null;
  const k = 2 / (1 + df);
  return [
    cam.cx + cam.F * k * (v[0] * cam.rt[0] + v[1] * cam.rt[1] + v[2] * cam.rt[2]),
    cam.cy - cam.F * k * (v[0] * cam.up[0] + v[1] * cam.up[1] + v[2] * cam.up[2]),
  ];
}

/** A point of the galactic plane (latitude 0) at galactic longitude `l`, as [right ascension h, declination °]. */
export function galacticPlane(l: number): [number, number] {
  const aN = 192.859 * D2R, dN = 27.128 * D2R, lN = 122.932 * D2R, L = l * D2R;
  const dec = Math.asin(Math.cos(dN) * Math.cos(lN - L));
  const ra = aN + Math.atan2(Math.sin(lN - L), -Math.sin(dN) * Math.cos(lN - L));
  return [(((ra / D2R / 15) % 24) + 24) % 24, dec / D2R];
}

/** The horizon's height across the screen, sampled once so the land can follow it. */
export function horizonLine(cam: SkyCamera): (x: number) => number {
  const pts: [number, number][] = [];
  for (let a = cam.faces - 80; a <= cam.faces + 80; a += 0.5) {
    const q = project(cam, groundVector(0, a));
    if (q) pts.push(q);
  }
  pts.sort((p, q) => p[0] - q[0]);
  return (x: number) => {
    for (let i = 1; i < pts.length; i++) {
      if (pts[i][0] >= x) {
        const p = pts[i - 1], q = pts[i], t = (x - p[0]) / (q[0] - p[0] || 1);
        return p[1] + (q[1] - p[1]) * t;
      }
    }
    return pts.length ? pts[pts.length - 1][1] : cam.cy;
  };
}
