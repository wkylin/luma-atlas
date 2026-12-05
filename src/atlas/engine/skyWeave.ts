import type { ChartGroup, ChartStar } from "@/atlas/data/starChart";

export interface SkyLink { from: number; to: number; path: string }

/** Connect nearby decorative groups into one sparse visual network, not an astronomical relationship. */
export function createSkyWeave(groups: ChartGroup[], width: number, height: number): SkyLink[] {
  if (groups.length < 2) return [];
  const connected = new Set([0]);
  const links: SkyLink[] = [];
  while (connected.size < groups.length) {
    let best: { from: number; to: number; a: ChartStar; b: ChartStar; distance: number } | undefined;
    for (const from of connected) for (let to = 0; to < groups.length; to++) {
      if (connected.has(to)) continue;
      for (const a of groups[from].stars) for (const b of groups[to].stars) {
        const distance = Math.hypot((a.x - b.x) * width, (a.y - b.y) * height);
        if (!best || distance < best.distance) best = { from, to, a, b, distance };
      }
    }
    if (!best) break;
    connected.add(best.to);
    const x1 = best.a.x * width, y1 = best.a.y * height, x2 = best.b.x * width, y2 = best.b.y * height;
    const bend = Math.min(28, best.distance * .12) * (links.length % 2 ? 1 : -1);
    const dx = x2 - x1, dy = y2 - y1, d = Math.max(1, best.distance);
    const cx = (x1 + x2) / 2 - dy / d * bend, cy = (y1 + y2) / 2 + dx / d * bend;
    links.push({ from: best.from, to: best.to, path: `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}` });
  }
  return links;
}
