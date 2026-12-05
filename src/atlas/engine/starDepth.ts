/** Decorative depth for the atlas: stable for a given star, not a measurement of its distance. */
export function starDepth(name: string): number {
  let hash = 2166136261;
  for (let index = 0; index < name.length; index++) hash = Math.imul(hash ^ name.charCodeAt(index), 16777619);
  return ((hash >>> 0) / 0xffffffff) * 2 - 1;
}

/** Project a point through a gently tilted 3D constellation, relative to its visual centre. */
export function projectStar(x: number, y: number, cx: number, cy: number, depth: number, yaw: number, pitch: number, focalLength: number) {
  const localX = x - cx, localY = y - cy;
  const cosYaw = Math.cos(yaw), sinYaw = Math.sin(yaw), cosPitch = Math.cos(pitch), sinPitch = Math.sin(pitch);
  const rotatedX = localX * cosYaw + depth * sinYaw;
  const rotatedZ = depth * cosYaw - localX * sinYaw;
  const rotatedY = localY * cosPitch - rotatedZ * sinPitch;
  const finalZ = rotatedZ * cosPitch + localY * sinPitch;
  const scale = focalLength / Math.max(focalLength * .6, focalLength - finalZ);
  return { x: cx + rotatedX * scale, y: cy + rotatedY * scale, scale };
}
