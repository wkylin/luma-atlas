import type { SkyPlace } from "@/atlas/engine/skyMath";

export interface SkyConfig {
  place: SkyPlace;
  hour: number;
  faces: number;
  land: boolean;
}

// Default: Jinan, Shandong at 02:00 China Standard Time, facing slightly south of east.
export const skyConfig: SkyConfig = {
  place: { lat: 36.651, lon: 117.12, utcOffset: 8 },
  hour: 2,
  faces: 96,
  land: false,
};
