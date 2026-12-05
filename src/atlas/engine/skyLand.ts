/** An illustrated Mount Tai landscape, composed around the projected horizon. */
type Context = CanvasRenderingContext2D;
type Horizon = (x: number) => number;

// The silhouette is illustrative rather than a surveyed panorama. Heights are in the 868 px reference frame.
const RIDGE: readonly [number, number][] = [
  [-0.65, 28], [-0.5, 58], [-0.41, 46], [-0.32, 92], [-0.24, 70], [-0.16, 122],
  [-0.09, 105], [-0.02, 166], [0.04, 148], [0.10, 211], [0.15, 235], [0.20, 203],
  [0.26, 168], [0.33, 126], [0.40, 94], [0.48, 66], [0.65, 31],
];

function ridgeHeight(x: number, width: number, height: number): number {
  const span = Math.min(width, height * 1.9);
  const t = (x - width / 2) / span;
  for (let i = 1; i < RIDGE.length; i++) {
    const [x0, y0] = RIDGE[i - 1], [x1, y1] = RIDGE[i];
    if (t <= x1) {
      const p = Math.max(0, Math.min(1, (t - x0) / (x1 - x0)));
      return y0 + (y1 - y0) * p;
    }
  }
  return RIDGE[RIDGE.length - 1][1];
}

export function mountainTop(x: number, width: number, height: number, horizon: Horizon): number {
  const k = height / 868;
  const detail = Math.sin(x / (12 * k)) * 2.1 + Math.sin(x / (5 * k)) * 0.8;
  return horizon(x) - (ridgeHeight(x, width, height) + detail) * k;
}

/** Draw the mountains, stone paths, pines and a small temple-inspired silhouette. */
export function paintLand(c: Context, width: number, height: number, bottom: number, horizon: Horizon, light: boolean): void {
  const k = height / 868;
  const top = (x: number) => mountainTop(x, width, height, horizon);
  const span = Math.min(width, height * 1.9);
  const layer = (color: string, y: (x: number) => number) => {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(-4, bottom);
    for (let x = -4; x <= width + 4; x += 4) c.lineTo(x, y(x));
    c.lineTo(width + 4, y(width + 4));
    c.lineTo(width + 4, bottom);
    c.closePath();
    c.fill();
  };

  layer(light ? "#c6c9e4" : "#252d49", top);
  layer(light ? "#aeb5d4" : "#19243a", x => horizon(x) - (45 + 35 * Math.sin(x / (150 * k) + 0.4) + 10 * Math.sin(x / (39 * k))) * k);
  layer(light ? "#919dbd" : "#101c2c", x => horizon(x) + (18 + 13 * Math.sin(x / (120 * k) + 1.6) + 6 * Math.sin(x / (32 * k))) * k);

  // Narrow illuminated stone ridges hint at the steep ascent without claiming a precise route.
  const peakX = width / 2 + span * 0.15, peakY = top(peakX);
  c.save();
  c.strokeStyle = light ? "rgba(109, 112, 151, .45)" : "rgba(154, 166, 187, .22)";
  c.lineWidth = Math.max(1, 1.3 * k);
  c.beginPath();
  c.moveTo(peakX - 19 * k, peakY + 20 * k);
  c.lineTo(peakX - 38 * k, peakY + 46 * k);
  c.lineTo(peakX - 19 * k, peakY + 54 * k);
  c.lineTo(peakX - 56 * k, peakY + 91 * k);
  c.stroke();
  c.restore();

  // A small traditional roofline evokes Mount Tai's summit buildings.
  c.save();
  c.translate(peakX, peakY + 3 * k);
  c.scale(k, k);
  c.fillStyle = light ? "#6e789b" : "#0b1422";
  c.fillRect(-13, -12, 26, 13);
  c.beginPath();
  c.moveTo(-19, -12); c.lineTo(-13, -14); c.lineTo(-7, -21); c.lineTo(7, -21);
  c.lineTo(13, -14); c.lineTo(19, -12); c.lineTo(12, -11); c.lineTo(-12, -11); c.closePath(); c.fill();
  c.fillRect(-3, -25, 6, 4);
  if (!light) {
    c.fillStyle = "rgba(244, 194, 127, .72)";
    c.fillRect(-8, -7, 3, 4); c.fillRect(5, -7, 3, 4);
  }
  c.restore();

  // Sparse pines on the near slopes, unlike the original savanna acacias.
  c.fillStyle = light ? "#7785a7" : "#091521";
  for (const [fraction, size] of [[0.05, 27], [0.12, 20], [0.28, 16], [0.72, 22], [0.84, 30], [0.94, 17]] as const) {
    const x = fraction * width;
    const y = horizon(x) + (18 + 13 * Math.sin(x / (120 * k) + 1.6) + 6 * Math.sin(x / (32 * k))) * k;
    c.save(); c.translate(x, y + 2 * k); c.scale(k, k);
    c.fillRect(-1.2, -size * 0.55, 2.4, size * 0.55);
    for (let i = 0; i < 3; i++) {
      const y0 = -size * (0.35 + i * 0.2), half = size * (0.27 - i * 0.04);
      c.beginPath(); c.moveTo(0, y0 - size * 0.25); c.lineTo(-half, y0 + size * 0.13);
      c.lineTo(half, y0 + size * 0.13); c.closePath(); c.fill();
    }
    c.restore();
  }
}
