import type { WorldHologramConfig } from "./worldVisualConfig";

export type WorldModelConfig = {
  id: string;
  name: string;
  title: string;
  subtitle: string;
  description: string;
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
    subtitle: "KOMANOKO",
    description: "コマノコの説明",
    pointCloudSrc: "/world-points/koma.f32",
    position: [0, 0, 0],
    // Convert the model's depth axis to vertical; keep the feet facing down.
    rotation: [-Math.PI / 2, 0, 0],
    scale: 1.1,
    hologram: {
      color: "#4f853c",
      accentColor: "#b1d867",
      coreColor: "#f7f2d2",
    },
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
    subtitle: "LABP Device",
    description: "ガシャゴンの説明",
    pointCloudSrc: "/world-points/gasha.f32",
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: 1.55,
    hologram: {
      color: "#b96326",
      accentColor: "#e98417",
      coreColor: "#e9d6b4",
    },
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
    subtitle: "LABP Device",
    description: "ペンタクロウの説明",
    pointCloudSrc: "/world-points/penta.f32",
    position: [0, 0, 0],
    rotation: [-Math.PI / 2, 0, 0],
    scale: 1.55,
    hologram: {
      color: "#2867b6",
      accentColor: "#79bcff",
      coreColor: "#e8f5ff",
    },
    motion: {
      autoRotate: true,
      rotationSpeed: 0.35,
      floatAmplitude: 0,
      floatSpeed: 0.7,
    },
  },
];
