import { precessJ2000, SHANGHAI } from '@/atlas/engine/observedChart';
import { project, siderealHours, skyCamera, skyVector, type SkyCamera } from '@/atlas/engine/skyMath';

/** HYG v4.0: J2000 right ascension (hours), declination (degrees), V magnitude and B−V colour. */
export type BackgroundStar = [ra: number, dec: number, magnitude: number, colour: number | null];
export interface ScreenStar { x: number; y: number; magnitude: number; colour: number | null }

/** Facing south; the horizon is near the lower edge of the frame. */
export function backgroundCamera(width: number, height: number): SkyCamera {
  return skyCamera(width, height, 180, height * 1.1);
}

/** Projects only catalogue entries above the geometric horizon and within the viewport. */
export function projectBackgroundStars(stars: readonly BackgroundStar[], at: number, width: number, height: number): ScreenStar[] {
  const cam = backgroundCamera(width, height), lst = siderealHours(at, SHANGHAI.lon);
  const result: ScreenStar[] = [];
  for (const [ra, dec, magnitude, colour] of stars) {
    const [dateRa, dateDec] = precessJ2000(ra, dec, at);
    const v = skyVector(dateRa, dateDec, lst, SHANGHAI.lat);
    if (v[2] <= 0) continue;
    const point = project(cam, v);
    if (point && point[0] >= -8 && point[0] <= width + 8 && point[1] >= -8 && point[1] <= height + 8) {
      result.push({ x: point[0], y: point[1], magnitude, colour });
    }
  }
  return result;
}

function starColour(index: number | null): string {
  if (index === null) return '#f5f0e5';
  if (index < 0) return '#b8ceff';
  if (index < .4) return '#dce8ff';
  if (index < .9) return '#fff4df';
  if (index < 1.4) return '#ffe0b3';
  return '#ffbc8e';
}

function textureNoise(longitude: number, latitude: number, frequency: number): number {
  const x = longitude / (Math.PI * 2) * frequency, y = latitude / (Math.PI * 2) * frequency;
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const smooth = (n: number) => n * n * (3 - 2 * n);
  const hash = (a: number, b: number) => {
    let n = Math.imul(((a % frequency) + frequency) % frequency, 374761393) + Math.imul(b, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  };
  const sx = smooth(fx), sy = smooth(fy);
  const top = hash(ix, iy) * (1 - sx) + hash(ix + 1, iy) * sx;
  const bottom = hash(ix, iy + 1) * (1 - sx) + hash(ix + 1, iy + 1) * sx;
  return top * (1 - sy) + bottom * sy;
}

/** The original image's diagonal: lower left to upper right in its own coordinates. */
function galaxyBandCenter(u: number): number { return 1.36 - 1.4 * u; }

/** Artistic galaxy texture composed like the original WebP, independently of catalogue stars. */
export function paintMilkyWay(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const texture = document.createElement('canvas'), cell = 4;
  texture.width = Math.max(1, Math.ceil(width / cell)); texture.height = Math.max(1, Math.ceil(height / cell));
  const paint = texture.getContext('2d');
  if (!paint) return;
  const pixels = paint.createImageData(texture.width, texture.height);
  // Match the old image's centered cover behaviour, including on tall screens.
  const imageWidth = 1672, imageHeight = 941;
  const cover = Math.max(width / imageWidth, height / imageHeight);
  const scaledWidth = imageWidth * cover, scaledHeight = imageHeight * cover;
  const left = (width - scaledWidth) / 2, top = (height - scaledHeight) / 2;
  const tau = Math.PI * 2;
  for (let y = 0; y < texture.height; y++) for (let x = 0; x < texture.width; x++) {
    const u = ((x + .5) * cell - left) / scaledWidth, v = ((y + .5) * cell - top) / scaledHeight;
    const longitude = u * tau, latitude = v * tau;
    const broad = textureNoise(longitude, latitude, 8), detail = textureNoise(longitude, latitude, 24);
    const fine = textureNoise(longitude, latitude, 64), grain = textureNoise(longitude, latitude, 180);
    const centre = galaxyBandCenter(u) + (broad - .5) * .06;
    const distance = v - centre;
    const band = Math.exp(-((distance / .19) ** 2) * 1.25);
    const laneCentre = (textureNoise(longitude, 0, 18) - .5) * .06 + .035;
    const lane = Math.exp(-(((distance - laneCentre) / .025) ** 2)) * (.52 + detail * .38);
    const clouds = Math.max(0, (.24 * broad + .3 * detail + .28 * fine + .18 * grain - .22) * 2.1);
    const density = Math.max(0, band * clouds * (1 - lane));
    const warm = Math.max(0, Math.min(1, (u - .38) * 1.7));
    const i = (y * texture.width + x) * 4;
    pixels.data[i] = 120 + warm * 112; pixels.data[i + 1] = 145 + warm * 22; pixels.data[i + 2] = 190 - warm * 75;
    pixels.data[i + 3] = Math.round(Math.min(1, density * .56) * 255);
  }
  paint.putImageData(pixels, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.imageSmoothingEnabled = true;
  ctx.drawImage(texture, 0, 0, width, height); ctx.restore();
}

export function paintObservedBackground(ctx: CanvasRenderingContext2D, stars: readonly BackgroundStar[], at: number, width: number, height: number): number {
  ctx.clearRect(0, 0, width, height);
  // Catalogue stars stay on their own stationary layer; the artistic galaxy can drift independently.
  const visible = projectBackgroundStars(stars, at, width, height);
  for (const star of visible) {
    const radius = Math.max(.45, Math.min(2.3, 1.65 - star.magnitude * .19));
    const alpha = Math.max(.23, Math.min(.95, (7.6 - star.magnitude) / 5));
    const colour = starColour(star.colour);
    if (star.magnitude < 4.5) {
      const haloRadius = star.magnitude < 2 ? 12 + radius * 4 : 5 + radius * 3;
      const glow = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, haloRadius);
      glow.addColorStop(0, colour); glow.addColorStop(1, 'transparent');
      ctx.globalAlpha = alpha * (star.magnitude < 2 ? .32 : .13); ctx.fillStyle = glow;
      ctx.fillRect(star.x - haloRadius, star.y - haloRadius, haloRadius * 2, haloRadius * 2);
    }
    ctx.globalAlpha = alpha; ctx.fillStyle = colour;
    ctx.beginPath(); ctx.arc(star.x, star.y, radius, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  return visible.length;
}
