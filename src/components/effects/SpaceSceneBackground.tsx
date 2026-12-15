"use client";

import { useEffect, useRef } from "react";
import styles from "./SpaceSceneBackground.module.css";

export type SpaceSceneVariant = "glow" | "line";

export type SpaceScenePalette = {
  /** Top of the sky. */
  sky: string;
  /** Glow color at the horizon (line variant: sky color at the horizon). */
  horizon: string;
  /** Floor / bottom of the screen. */
  floor: string;
  /** Building face on the corridor side. */
  building: string;
  /** Building face that faces the camera. */
  buildingLight: string;
  /** Floating lights (glow variant: also window lights). */
  particle: string;
  /** line variant only: floor grid lines. */
  grid: string;
  /** line variant only: building outlines. */
  outline: string;
  /** line variant only: haze band at the horizon and floor highlight. */
  haze: string;
};

export type SpaceSceneBackgroundProps = {
  /**
   * "glow": dark, soft light volumes without hard lines (default, same as before).
   * "line": bright sky with a crisp white perspective grid and outlined buildings.
   */
  variant?: SpaceSceneVariant;
  /** Override any color. Hex only (#rgb or #rrggbb). Merged over the variant's defaults. */
  palette?: Partial<SpaceScenePalette>;
  /** World drift speed. Set to 0 to stop travel and ambient pulsing. */
  speed?: number;
  /** Approximate number of floating lights. */
  particleCount?: number;
  /** Extra class for positioning the canvas in a custom container. */
  className?: string;
};

const DEFAULT_PALETTES: Record<SpaceSceneVariant, SpaceScenePalette> = {
  glow: {
    sky: "#09121d",
    horizon: "#3f829b",
    floor: "#101d28",
    building: "#29485a",
    buildingLight: "#6b9aab",
    particle: "#a9e2f2",
    grid: "#ffffff",
    outline: "#3270c8",
    haze: "#ffffff",
  },
  line: {
    sky: "#e8f7ff",
    horizon: "#c9e8fa",
    floor: "#9ed2f2",
    building: "#b4dcf8",
    buildingLight: "#ffffff",
    particle: "#ffffff",
    grid: "#ffffff",
    outline: "#3270c8",
    haze: "#ffffff",
  },
};

/** Horizon height as a share of the canvas height. */
const HORIZON_RATIO: Record<SpaceSceneVariant, number> = {
  glow: 0.5,
  line: 0.56,
};

const FAR = 42;

type Building = {
  side: -1 | 1;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
};

type Particle = {
  x: number;
  y: number;
  z: number;
  size: number;
  phase: number;
};

function createRandom() {
  let seed = 17;
  return () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
}

function rgba(hex: string, alpha: number) {
  const value = hex.replace("#", "");
  const normalized =
    value.length === 3
      ? value
          .split("")
          .map((part) => part + part)
          .join("")
      : value;
  const red = Number.parseInt(normalized.slice(0, 2), 16) || 0;
  const green = Number.parseInt(normalized.slice(2, 4), 16) || 0;
  const blue = Number.parseInt(normalized.slice(4, 6), 16) || 0;
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

/** Animated perspective cityscape for section backgrounds. */
export function SpaceSceneBackground({
  variant = "glow",
  palette: paletteOverrides,
  speed = 1,
  particleCount = 64,
  className,
}: SpaceSceneBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Inline `palette={{ ... }}` creates a new object every render; compare by value instead.
  const paletteKey = JSON.stringify(paletteOverrides ?? {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const isLine = variant === "line";
    const palette: SpaceScenePalette = {
      ...DEFAULT_PALETTES[variant],
      ...(JSON.parse(paletteKey) as Partial<SpaceScenePalette>),
    };
    const horizonRatio = HORIZON_RATIO[variant];
    const random = createRandom();
    const makeBuilding = (z: number): Building => {
      const side = random() < 0.5 ? -1 : 1;
      return {
        side,
        x:
          side *
          (5 + random() * 6 + (random() < 0.45 ? 0 : 13 + random() * 11)),
        z,
        width: 2 + random() * 3.5,
        depth: 2 + random() * 3,
        height: 2.5 + random() * 7,
      };
    };

    const buildings: Building[] = [];
    for (let z = 2.8; z < FAR; z += 1.15) buildings.push(makeBuilding(z));
    const particles: Particle[] = Array.from(
      { length: Math.max(0, Math.min(180, Math.floor(particleCount))) },
      () => ({
        x: (random() - 0.5) * 38,
        y: 0.35 + random() * 9,
        z: 1.7 + random() * FAR,
        size: 0.45 + random() * 1.15,
        phase: random() * Math.PI * 2,
      }),
    );

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let width = 0;
    let height = 0;
    let frameId = 0;
    let lastTime = 0;
    let elapsed = 0;
    let isVisible = true;
    let targetX = 0;
    let targetY = 0;
    let parallaxX = 0;
    let parallaxY = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      ) {
        targetX = 0;
        targetY = 0;
        return;
      }
      targetX = (event.clientX - rect.left) / rect.width - 0.5;
      targetY = (event.clientY - rect.top) / rect.height - 0.5;
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const draw = (time: number) => {
      if (!width || !height) return;
      const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
      lastTime = time;
      if (!reducedMotion && speed > 0) elapsed += dt * speed;
      parallaxX += (targetX - parallaxX) * 0.045;
      parallaxY += (targetY - parallaxY) * 0.045;

      const horizon =
        height * horizonRatio +
        parallaxY * height * 0.025 +
        Math.sin(elapsed * 0.2) * height * 0.004;
      const focal = Math.min(height * 0.86, width * 0.76);
      const cameraY = 1.65;
      const project = (x: number, y: number, z: number): [number, number] => [
        width * 0.5 + (x * focal) / z - parallaxX * width * 0.045,
        horizon + ((cameraY - y) * focal) / z - parallaxY * height * 0.035,
      ];
      const depthAlpha = (z: number) =>
        Math.pow(Math.max(0, 1 - z / FAR), isLine ? 1.3 : 1.15) *
        Math.min(1, Math.max(0, (z - 0.65) / 1.2));

      context.clearRect(0, 0, width, height);
      context.lineWidth = 1;

      if (isLine) {
        // Opaque bright sky -> floor, then a pale floor plane with crisp perspective grid lines.
        const sky = context.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, rgba(palette.sky, 1));
        sky.addColorStop(horizonRatio, rgba(palette.horizon, 1));
        sky.addColorStop(1, rgba(palette.floor, 1));
        context.fillStyle = sky;
        context.fillRect(0, 0, width, height);

        const plane = context.createLinearGradient(0, horizon, 0, height);
        plane.addColorStop(0, rgba(palette.haze, 0.6));
        plane.addColorStop(1, rgba(palette.floor, 0.35));
        context.fillStyle = plane;
        context.fillRect(0, horizon, width, height - horizon);

        for (let k = -24; k <= 24; k += 1) {
          const near = project(k * 2, 0, 0.7);
          const far = project(k * 2, 0, FAR);
          const line = context.createLinearGradient(
            near[0],
            near[1],
            far[0],
            far[1],
          );
          line.addColorStop(0, rgba(palette.grid, 0.8));
          line.addColorStop(1, rgba(palette.grid, 0));
          context.strokeStyle = line;
          context.beginPath();
          context.moveTo(near[0], near[1]);
          context.lineTo(far[0], far[1]);
          context.stroke();
        }
        const gridOffset = (elapsed * 0.82) % 2;
        for (let i = 1; i <= FAR / 2 + 1; i += 1) {
          const z = 2 * i - gridOffset;
          if (z < 0.7 || z > FAR) continue;
          const left = project(-60, 0, z);
          const right = project(60, 0, z);
          context.strokeStyle = rgba(palette.grid, depthAlpha(z) * 0.8);
          context.beginPath();
          context.moveTo(left[0], left[1]);
          context.lineTo(right[0], right[1]);
          context.stroke();
        }
      } else {
        const sky = context.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, rgba(palette.sky, 0.96));
        sky.addColorStop(0.38, rgba(palette.sky, 0.82));
        sky.addColorStop(0.57, rgba(palette.horizon, 0.25));
        sky.addColorStop(1, rgba(palette.floor, 0.96));
        context.fillStyle = sky;
        context.fillRect(0, 0, width, height);

        // Broad light volumes blend the sky into the floor without a sharp horizon stripe.
        const horizonGlow = context.createRadialGradient(
          width * (0.5 - parallaxX * 0.1),
          horizon,
          0,
          width * (0.5 - parallaxX * 0.1),
          horizon,
          width * 0.58,
        );
        horizonGlow.addColorStop(0, rgba(palette.horizon, 0.28));
        horizonGlow.addColorStop(0.32, rgba(palette.horizon, 0.11));
        horizonGlow.addColorStop(1, rgba(palette.horizon, 0));
        context.fillStyle = horizonGlow;
        context.fillRect(0, 0, width, height);

        const floorGlow = context.createRadialGradient(
          width * (0.5 + parallaxX * 0.12),
          horizon + height * 0.29,
          0,
          width * (0.5 + parallaxX * 0.12),
          horizon + height * 0.29,
          width * 0.5,
        );
        floorGlow.addColorStop(0, rgba(palette.horizon, 0.16));
        floorGlow.addColorStop(0.4, rgba(palette.floor, 0.12));
        floorGlow.addColorStop(1, rgba(palette.floor, 0));
        context.fillStyle = floorGlow;
        context.fillRect(0, horizon - height * 0.18, width, height * 1.18);

        // Soft converging light paths imply a floor plane, but no hard lines are drawn.
        const pathAlpha = 0.055 + Math.sin(elapsed * 0.35) * 0.012;
        for (const side of [-1, 1]) {
          const path = context.createLinearGradient(
            width * 0.5,
            horizon,
            width * (side < 0 ? 0 : 1),
            height,
          );
          path.addColorStop(0, rgba(palette.horizon, 0));
          path.addColorStop(0.62, rgba(palette.horizon, pathAlpha));
          path.addColorStop(1, rgba(palette.horizon, 0));
          context.beginPath();
          context.moveTo(width * 0.5, horizon);
          context.quadraticCurveTo(
            width * (side < 0 ? 0.22 : 0.78),
            height * 0.78,
            width * (side < 0 ? 0 : 1),
            height,
          );
          context.lineTo(width * 0.5, height);
          context.closePath();
          context.fillStyle = path;
          context.fill();
        }
      }

      if (!reducedMotion && speed > 0) {
        for (const building of buildings) {
          building.z -= dt * speed * 0.82;
          if (building.z < 1.1)
            Object.assign(building, makeBuilding(building.z + FAR - 1.1));
        }
      }
      buildings.sort((a, b) => b.z - a.z);
      for (const building of buildings) {
        if (building.z + building.depth < 0.9) continue;
        const alpha = depthAlpha(building.z);
        if (alpha < 0.012) continue;

        const nearZ = Math.max(building.z, 0.9);
        const farZ = building.z + building.depth;
        const left = building.x - building.width / 2;
        const right = building.x + building.width / 2;
        const frontX = building.side < 0 ? right : left;
        const backX = building.side < 0 ? left : right;
        const a = project(frontX, 0, nearZ);
        const b = project(frontX, building.height, nearZ);
        const c = project(frontX, building.height, farZ);
        const d = project(frontX, 0, farZ);
        const e = project(backX, building.height, nearZ);
        const f = project(backX, 0, nearZ);

        // Corridor-side face.
        context.beginPath();
        context.moveTo(a[0], a[1]);
        context.lineTo(b[0], b[1]);
        context.lineTo(c[0], c[1]);
        context.lineTo(d[0], d[1]);
        context.closePath();
        context.fillStyle = rgba(
          palette.building,
          alpha * (isLine ? 0.55 : 0.54),
        );
        context.fill();
        if (isLine) {
          context.strokeStyle = rgba(palette.outline, alpha * 0.5);
          context.stroke();
        }
        // Camera-facing face.
        context.beginPath();
        context.moveTo(a[0], a[1]);
        context.lineTo(b[0], b[1]);
        context.lineTo(e[0], e[1]);
        context.lineTo(f[0], f[1]);
        context.closePath();
        context.fillStyle = rgba(
          palette.buildingLight,
          alpha * (isLine ? 0.6 : 0.27),
        );
        context.fill();
        if (isLine) {
          context.strokeStyle = rgba(palette.outline, alpha * 0.5);
          context.stroke();
        }

        if (!isLine) {
          const windowCount = building.height > 5 ? 2 : 1;
          for (let index = 0; index < windowCount; index += 1) {
            const windowX = a[0] + (f[0] - a[0]) * (0.28 + index * 0.34);
            const windowY = b[1] + (a[1] - b[1]) * 0.28;
            const windowSize = Math.max(0.9, Math.abs(f[0] - a[0]) * 0.055);
            context.fillStyle = rgba(palette.particle, alpha * 0.58);
            context.fillRect(windowX, windowY, windowSize, windowSize * 2.4);
          }
        }
      }

      if (isLine) {
        // Haze band softens the distant end of the grid and the buildings.
        const bandTop = horizon - height * 0.1;
        const haze = context.createLinearGradient(
          0,
          bandTop,
          0,
          horizon + height * 0.1,
        );
        haze.addColorStop(0, rgba(palette.haze, 0));
        haze.addColorStop(0.5, rgba(palette.haze, 0.75));
        haze.addColorStop(1, rgba(palette.haze, 0));
        context.fillStyle = haze;
        context.fillRect(0, bandTop, width, height * 0.2);
      }

      for (const particle of particles) {
        if (!reducedMotion && speed > 0) {
          particle.z -= dt * speed * 0.58;
          if (particle.z < 1.1) particle.z += FAR - 1.1;
        }
        const [x, y] = project(particle.x, particle.y, particle.z);
        const twinkle = isLine
          ? 0.9
          : 0.62 + Math.sin(elapsed * 1.15 + particle.phase) * 0.3;
        const alpha = depthAlpha(particle.z) * twinkle;
        const radius = Math.max(0.7, (particle.size * focal) / particle.z / 7);
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fillStyle = rgba(palette.particle, alpha);
        if (!isLine) {
          context.shadowColor = rgba(palette.horizon, 0.9);
          context.shadowBlur = radius * 5;
        }
        context.fill();
      }
      context.shadowBlur = 0;

      if (!reducedMotion && isVisible)
        frameId = window.requestAnimationFrame(draw);
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion) draw(performance.now());
    });
    resizeObserver.observe(canvas);
    resize();

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry?.isIntersecting ?? false;
      if (isVisible && !reducedMotion && !frameId)
        frameId = window.requestAnimationFrame(draw);
      if (!isVisible && frameId) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
      }
    });
    visibilityObserver.observe(canvas);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("blur", onPointerLeave);

    if (reducedMotion) draw(performance.now());
    else frameId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("blur", onPointerLeave);
    };
  }, [variant, paletteKey, particleCount, speed]);

  return (
    <canvas
      ref={canvasRef}
      className={`${styles.canvas} ${className ?? ""}`}
      aria-hidden="true"
    />
  );
}
