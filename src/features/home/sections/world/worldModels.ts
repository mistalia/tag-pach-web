import type { WorldHologramConfig } from "./worldVisualConfig";

export type WorldModelConfig = {
  id: string;
  name: string;
  title: string;
  pointCloudSrc: string;
  position: [number, number, number];
  rotation: [number, number, number];
  /** Relative size after fitting the model into the viewer. */
  scale: number;
  hologram?: WorldHologramConfig;
  motion: {
    autoRotate: boolean;
    /** Automatic rotation speed in radians per second. */
    rotationSpeed: number;
    floatAmplitude: number;
    floatSpeed: number;
  };
};

export const WORLD_MODELS: WorldModelConfig[] = [
  {
    id: "koma",
    name: "コマノコ",
    title: "コマノコ",
    pointCloudSrc: "/world-points/koma.f32",
    position: [0, 0, 0],
    // Convert the model's depth axis to vertical; keep the feet facing down.
    rotation: [-Math.PI / 2, 0, 0],
    scale: 1.1,
    hologram: {},
    motion: {
      autoRotate: true,
      rotationSpeed: 0.35,
      floatAmplitude: 0,
      floatSpeed: 0.7,
    },
  },
  {
    id: "gasha",
    name: "ガシャゴン",
    title: "ガシャゴン",
    pointCloudSrc: "/world-points/gasha.f32",
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: 1.4,
    hologram: {},
    motion: {
      autoRotate: true,
      rotationSpeed: 0.35,
      floatAmplitude: 0,
      floatSpeed: 0.7,
    },
  },
  {
    id: "penta",
    name: "ペンタクロウ",
    title: "ペンタクロウ",
    pointCloudSrc: "/world-points/penta.f32",
    position: [0, 0, 0],
    rotation: [-Math.PI / 2, 0, 0],
    scale: 1.4,
    hologram: {},
    motion: {
      autoRotate: true,
      rotationSpeed: 0.35,
      floatAmplitude: 0,
      floatSpeed: 0.7,
    },
  },
];
