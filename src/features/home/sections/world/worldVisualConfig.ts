/**
 * Shared World-section visual tuning.
 * Adjust particle color, size, density, glow, and twinkle here.
 */
export type WorldHologramSettings = {
  color: string;
  accentColor: string;
  coreColor: string;
  pointSize: number;
  portraitPointSizeScale: number;
  opacity: number;
  glow: number;
  twinkleAmount: number;
  twinkleSpeed: number;
};

export const WORLD_HOLOGRAM_CONFIG: WorldHologramSettings = {
  // Main and highlight colors for the particle cloud.
  color: "#397bff",
  accentColor: "#81baff",
  coreColor: "#d9edff",
  // GL point size in pixels. Smaller values make a finer grain.
  pointSize: 7,
  // Keep portrait particles legible without increasing canvas resolution.
  portraitPointSizeScale: 0.68,
  opacity: 0.9,
  glow: 2,
  twinkleAmount: 0,
  twinkleSpeed: 1.8,
};

export type WorldHologramConfig = Partial<WorldHologramSettings>;
