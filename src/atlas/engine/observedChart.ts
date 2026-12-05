import { FIGURES, type ChartGroup } from '@/atlas/data/starChart';
import { SKY_STARS } from '@/atlas/data/skyCatalogue';
import { siderealHours, skyVector, type Vec3 } from '@/atlas/engine/skyMath';

/** The observation is fixed when the page opens, so every constellation shares one instant. */
export const SHANGHAI = { lat: 31.2304, lon: 121.4737, utcOffset: 8 } as const;
const catalogue = new Map(SKY_STARS.map(star => [star[0], star]));
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function normalize(v: Vec3): Vec3 {
  const length = Math.hypot(...v) || 1;
  return [v[0] / length, v[1] / length, v[2] / length];
}

/** IAU 1976 precession from J2000 to the observation date; input RA is in hours. */
export function precessJ2000(raHours: number, decDeg: number, at: number): [number, number] {
  const centuries = (at - Date.UTC(2000, 0, 1, 12)) / 86_400_000 / 36525;
  const t2 = centuries * centuries, t3 = t2 * centuries, rad = Math.PI / 180;
  const zeta = (2306.2181 * centuries + .30188 * t2 + .017998 * t3) / 3600 * rad;
  const z = (2306.2181 * centuries + 1.09468 * t2 + .018203 * t3) / 3600 * rad;
  const theta = (2004.3109 * centuries - .42665 * t2 - .041833 * t3) / 3600 * rad;
  const ra = raHours * 15 * rad, dec = decDeg * rad;
  const a = Math.cos(dec) * Math.sin(ra + zeta);
  const b = Math.cos(theta) * Math.cos(dec) * Math.cos(ra + zeta) - Math.sin(theta) * Math.sin(dec);
  const c = Math.sin(theta) * Math.cos(dec) * Math.cos(ra + zeta) + Math.cos(theta) * Math.sin(dec);
  return [((Math.atan2(a, b) + z) / rad / 15 + 24) % 24, Math.asin(Math.max(-1, Math.min(1, c))) / rad];
}

/** Geometric horizontal directions; no refraction, proper motion, aberration or nutation. */
export function observedDirections(at: number, lat = SHANGHAI.lat, lon = SHANGHAI.lon): Map<string, Vec3> {
  const lst = siderealHours(at, lon);
  return new Map(SKY_STARS.map(star => {
    const [ra, dec] = precessJ2000(star[1], star[2], at);
    return [star[0], skyVector(ra, dec, lst, lat)];
  }));
}

/** All displayed figures share one stereographic projection centred on the selected figure. */
export function createObservedChart(selected: string, directions: Map<string, Vec3>, world = 1600): ChartGroup[] {
  const focus = FIGURES.find(figure => figure.englishName === selected);
  if (!focus) return [];
  const centre = normalize(focus.stars.reduce<Vec3>((sum, name) => {
    const v = directions.get(name)!;
    return [sum[0] + v[0], sum[1] + v[1], sum[2] + v[2]];
  }, [0, 0, 0]));
  // In a horizontal view, up points towards the zenith. At the zenith use north as the fallback.
  let right = cross(centre, [0, 0, 1]);
  if (Math.hypot(...right) < 1e-8) right = cross(centre, [0, 1, 0]);
  right = normalize(right);
  const up = normalize(cross(right, centre));
  const focal = 600;
  return FIGURES.flatMap(figure => {
    const directionsForFigure = figure.stars.map(name => directions.get(name)!);
    // Avoid the stereographic antipode; distant groups are outside the usable field of view.
    if (figure !== focus && directionsForFigure.some(v => dot(centre, v) < -0.5)) return [];
    return [{
      name: figure.name, englishName: figure.englishName, edges: figure.edges,
      stars: figure.stars.map((name, index) => {
        const star = catalogue.get(name)!;
        const v = directionsForFigure[index], k = 2 / (1 + dot(centre, v));
        return { name, x: (world / 2 + focal * k * dot(v, right)) / world,
          y: (world / 2 - focal * k * dot(v, up)) / world, magnitude: star[3], spectralClass: star[4] };
      }),
    }];
  });
}
