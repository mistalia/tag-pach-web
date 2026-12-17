"use client";

import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import type { WorldModelConfig } from "./worldModels";
import { WORLD_MODELS } from "./worldModels";
import { WORLD_HOLOGRAM_CONFIG } from "./worldVisualConfig";

const vertexShader = /* glsl */ `
  uniform float uPointSize;
  uniform float uTime;
  uniform float uTwinkleAmount;
  uniform float uTwinkleSpeed;
  varying float vSeed;
  varying float vSparkle;
  void main() {
    vSeed = fract(sin(dot(position, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
    vSparkle = 0.82 + 0.18 * sin(vSeed * 91.0);
    float twinkle = 1.0 - uTwinkleAmount * (0.5 + 0.5 * sin(uTime * uTwinkleSpeed + vSeed * 6.28318));
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = uPointSize * twinkle * (4.0 / max(-viewPosition.z, 1.0));
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uAccentColor;
  uniform vec3 uCoreColor;
  uniform float uOpacity;
  uniform float uGlow;
  varying float vSeed;
  varying float vSparkle;
  void main() {
    float radius = length(gl_PointCoord - vec2(0.5)) * 2.0;
    if (radius > 1.0) discard;
    float core = 1.0 - smoothstep(0.08, 0.54, radius);
    float halo = 1.0 - smoothstep(0.16, 1.0, radius);
    vec3 tint = mix(uColor, uAccentColor, step(0.82, vSeed) * 0.72);
    vec3 color = mix(tint, uCoreColor, core * 0.78);
    float brightness = 0.8 + halo * uGlow * 0.2 + core * 0.24;
    float alpha = uOpacity * (halo * 0.32 + core * 0.5) * vSparkle;
    gl_FragColor = vec4(color * brightness, alpha);
  }
`;

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const PORTRAIT_LAYOUT_QUERY = "(max-aspect-ratio: 1 / 1)";

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => true,
  );
}

function subscribePortraitLayout(onChange: () => void) {
  const media = window.matchMedia(PORTRAIT_LAYOUT_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function useIsPortraitLayout() {
  return useSyncExternalStore(
    subscribePortraitLayout,
    () => window.matchMedia(PORTRAIT_LAYOUT_QUERY).matches,
    () => false,
  );
}

type HologramModelProps = {
  model: WorldModelConfig;
  isActive: boolean;
  onReady: () => void;
};

type HologramColors = {
  color: THREE.Color;
  accentColor: THREE.Color;
  coreColor: THREE.Color;
};

export function HologramModel({ model, isActive, onReady }: HologramModelProps) {
  const pointCloudData = useLoader(THREE.FileLoader, WORLD_MODELS.map((item) => item.pointCloudSrc), (loader) => {
    loader.setResponseType("arraybuffer");
  }) as ArrayBuffer[];
  const drag = useRef({ active: false, x: 0 });
  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const modelIdRef = useRef(model.id);
  const [initialModelId] = useState(model.id);
  const [initialHologram] = useState(() => ({ ...WORLD_HOLOGRAM_CONFIG, ...model.hologram }));
  const transitionRef = useRef<{
    from: Float32Array;
    to: Float32Array;
    finalPositions: Float32Array;
    colorFrom: HologramColors;
    colorTo: HologramColors;
    elapsed: number;
    duration: number;
  } | null>(null);
  const invalidate = useThree((state) => state.invalidate);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const prefersReducedMotion = usePrefersReducedMotion();
  const isPortraitLayout = useIsPortraitLayout();
  const hologram = { ...WORLD_HOLOGRAM_CONFIG, ...model.hologram };

  const pointBuffers = useMemo(() => pointCloudData.map((data, index) => {
    if (data.byteLength % 12 !== 0) {
      throw new Error(`Invalid point cloud data for world model: ${WORLD_MODELS[index].id}`);
    }
    return new Float32Array(data);
  }), [pointCloudData]);

  const geometry = useMemo(() => {
    const pointsGeometry = new THREE.BufferGeometry();
    const initialIndex = WORLD_MODELS.findIndex((item) => item.id === initialModelId);
    pointsGeometry.setAttribute("position", new THREE.BufferAttribute(pointBuffers[initialIndex].slice(), 3));
    pointsGeometry.computeBoundingSphere();
    return pointsGeometry;
  }, [initialModelId, pointBuffers]);

  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(initialHologram.color) },
      uAccentColor: { value: new THREE.Color(initialHologram.accentColor) },
      uCoreColor: { value: new THREE.Color(initialHologram.coreColor) },
      uOpacity: { value: initialHologram.opacity },
      uGlow: { value: initialHologram.glow },
      uPointSize: { value: initialHologram.pointSize },
      uTwinkleAmount: { value: initialHologram.twinkleAmount },
      uTwinkleSpeed: { value: initialHologram.twinkleSpeed },
      uTime: { value: 0 },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  }), [initialHologram]);

  const points = useMemo(() => {
    const particlePoints = new THREE.Points(geometry, material);
    particlePoints.frustumCulled = true;
    // Raycasting every point on each pointer event is expensive; an invisible
    // sphere below handles input with a constant, small intersection test.
    particlePoints.raycast = () => {};
    return particlePoints;
  }, [geometry, material]);

  useEffect(() => {
    materialRef.current = material;
    onReady();
    return () => {
      materialRef.current = null;
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material, onReady]);

  useEffect(() => {
    invalidate();
  }, [invalidate, isActive]);

  useLayoutEffect(() => {
    const responsiveScale = THREE.MathUtils.clamp(size.width / 1000, 0.45, 1.35);
    const pointSizeScale = isPortraitLayout
      ? Math.max(responsiveScale, hologram.portraitPointSizeScale)
      : responsiveScale;
    // Three.js shader uniforms are mutable render state, like the geometry below.
    // eslint-disable-next-line react-hooks/immutability
    material.uniforms.uPointSize.value = hologram.pointSize * pointSizeScale;
    invalidate();
  }, [hologram.pointSize, hologram.portraitPointSizeScale, invalidate, isPortraitLayout, material, size.width]);

  // Three.js geometry is an intentionally mutable resource during a point-cloud transition.
  // eslint-disable-next-line react-hooks/immutability
  useEffect(() => {
    const previousId = modelIdRef.current;
    modelIdRef.current = model.id;
    if (previousId === model.id) return;

    const targetIndex = WORLD_MODELS.findIndex((item) => item.id === model.id);
    const finalPositions = pointBuffers[targetIndex];
    const colorFrom = {
      color: material.uniforms.uColor.value.clone(),
      accentColor: material.uniforms.uAccentColor.value.clone(),
      coreColor: material.uniforms.uCoreColor.value.clone(),
    };
    const colorTo = {
      color: new THREE.Color(hologram.color),
      accentColor: new THREE.Color(hologram.accentColor),
      coreColor: new THREE.Color(hologram.coreColor),
    };
    if (prefersReducedMotion) {
      geometry.setAttribute("position", new THREE.BufferAttribute(finalPositions.slice(), 3));
      geometry.computeBoundingSphere();
      material.uniforms.uColor.value.copy(colorTo.color);
      material.uniforms.uAccentColor.value.copy(colorTo.accentColor);
      material.uniforms.uCoreColor.value.copy(colorTo.coreColor);
      transitionRef.current = null;
      invalidate();
      return;
    }

    const currentPositions = geometry.getAttribute("position").array as Float32Array;
    const particleCount = Math.max(currentPositions.length, finalPositions.length) / 3;
    const expand = (positions: Float32Array) => {
      if (positions.length / 3 === particleCount) return positions.slice();
      const expanded = new Float32Array(particleCount * 3);
      const sourceCount = positions.length / 3;
      for (let index = 0; index < particleCount; index += 1) {
        const sourceIndex = Math.min(sourceCount - 1, Math.floor((index / particleCount) * sourceCount));
        expanded.set(positions.subarray(sourceIndex * 3, sourceIndex * 3 + 3), index * 3);
      }
      return expanded;
    };
    const from = expand(currentPositions);
    const to = expand(finalPositions);
    geometry.setAttribute("position", new THREE.BufferAttribute(from.slice(), 3));
    let maxRadiusSquared = 0;
    for (let index = 0; index < from.length; index += 3) {
      const fromRadiusSquared = from[index] ** 2 + from[index + 1] ** 2 + from[index + 2] ** 2;
      const toRadiusSquared = to[index] ** 2 + to[index + 1] ** 2 + to[index + 2] ** 2;
      maxRadiusSquared = Math.max(maxRadiusSquared, fromRadiusSquared, toRadiusSquared);
    }
    // Keep culling safe while points move between the two model bounds.
    // eslint-disable-next-line react-hooks/immutability
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Math.sqrt(maxRadiusSquared) + 0.24);
    transitionRef.current = {
      from,
      to,
      finalPositions,
      colorFrom,
      colorTo,
      elapsed: 0,
      duration: 0.82,
    };
    invalidate();
  }, [geometry, hologram.accentColor, hologram.color, hologram.coreColor, invalidate, material, model.id, pointBuffers, points, prefersReducedMotion]);

  useEffect(() => {
    const transition = transitionRef.current;
    if (!prefersReducedMotion || !transition) return;
    geometry.setAttribute("position", new THREE.BufferAttribute(transition.finalPositions.slice(), 3));
    geometry.computeBoundingSphere();
    const uniforms = material.uniforms;
    uniforms.uColor.value.copy(transition.colorTo.color);
    uniforms.uAccentColor.value.copy(transition.colorTo.accentColor);
    uniforms.uCoreColor.value.copy(transition.colorTo.coreColor);
    transitionRef.current = null;
    invalidate();
  }, [geometry, invalidate, material, points, prefersReducedMotion]);

  useLayoutEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera) || !geometry.boundingSphere) return;
    const aspect = size.width / Math.max(size.height, 1);
    const verticalFov = THREE.MathUtils.degToRad(camera.fov);
    const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * aspect);
    const limitingFov = Math.min(verticalFov, horizontalFov);
    const radius = geometry.boundingSphere.radius * model.scale;
    const distance = (radius * 1.06) / Math.sin(limitingFov / 2);

    camera.position.set(
      model.position[0],
      model.position[1],
      model.position[2] + distance,
    );
    camera.lookAt(...model.position);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, geometry, invalidate, model.position, model.scale, size.height, size.width]);

  useFrame(({ clock }, delta) => {
    const transition = transitionRef.current;
    if (transition) {
      transition.elapsed = Math.min(transition.duration, transition.elapsed + delta);
      const progress = transition.elapsed / transition.duration;
      const eased = progress * progress * (3 - 2 * progress);
      const position = geometry.getAttribute("position") as THREE.BufferAttribute;
      const positions = position.array as Float32Array;
      const burst = Math.sin(progress * Math.PI) * 0.24;
      for (let index = 0; index < positions.length / 3; index += 1) {
        const offset = index * 3;
        const seed = Math.sin(index * 12.9898) * 43758.5453;
        const angle = (seed - Math.floor(seed)) * Math.PI * 2;
        const vertical = Math.sin(angle * 2.31 + index) * 0.7;
        positions[offset] = THREE.MathUtils.lerp(transition.from[offset], transition.to[offset], eased) + Math.cos(angle) * burst;
        positions[offset + 1] = THREE.MathUtils.lerp(transition.from[offset + 1], transition.to[offset + 1], eased) + vertical * burst;
        positions[offset + 2] = THREE.MathUtils.lerp(transition.from[offset + 2], transition.to[offset + 2], eased) + Math.sin(angle) * burst;
      }
      const uniforms = material.uniforms;
      uniforms.uColor.value.copy(transition.colorFrom.color).lerp(transition.colorTo.color, eased);
      uniforms.uAccentColor.value.copy(transition.colorFrom.accentColor).lerp(transition.colorTo.accentColor, eased);
      uniforms.uCoreColor.value.copy(transition.colorFrom.coreColor).lerp(transition.colorTo.coreColor, eased);
      position.needsUpdate = true;
      if (progress >= 1) {
        geometry.setAttribute("position", new THREE.BufferAttribute(transition.finalPositions.slice(), 3));
        geometry.computeBoundingSphere();
        transitionRef.current = null;
      }
      invalidate();
    }
    if (!isActive || prefersReducedMotion) return;
    const isAutoRotating = model.motion.autoRotate && !drag.current.active;
    const isAnimating = isAutoRotating || hologram.twinkleAmount > 0;
    if (!isAnimating) return;
    if (materialRef.current) materialRef.current.uniforms.uTime.value = clock.elapsedTime;
    if (isAutoRotating && groupRef.current) {
      groupRef.current.rotation.y += model.motion.rotationSpeed * delta;
    }
    invalidate();
  });

  return (
    <group
      ref={groupRef}
      position={model.position}
      rotation={[0, 0, 0]}
      scale={model.scale}
      onPointerDown={(event) => {
        event.stopPropagation();
        drag.current = { active: true, x: event.clientX };
        const target = event.nativeEvent.target;
        if (target instanceof Element) target.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!drag.current.active) return;
        const delta = event.clientX - drag.current.x;
        drag.current.x = event.clientX;
        if (groupRef.current) groupRef.current.rotation.y += delta * 0.009;
        invalidate();
      }}
      onPointerUp={(event) => {
        drag.current.active = false;
        const target = event.nativeEvent.target;
        if (target instanceof Element && target.hasPointerCapture(event.pointerId)) {
          target.releasePointerCapture(event.pointerId);
        }
        invalidate();
      }}
      onPointerLeave={() => {
        drag.current.active = false;
        invalidate();
      }}
    >
      <group rotation={model.rotation}>
        <primitive object={points} dispose={null} />
      </group>
      <mesh visible={false}>
        <sphereGeometry args={[1.8, 12, 8]} />
        <meshBasicMaterial side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
