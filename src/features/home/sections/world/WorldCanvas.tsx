"use client";

import { Canvas } from "@react-three/fiber";
import { Component, Suspense, type ReactNode } from "react";
import type { WorldModelConfig } from "./worldModels";
import { HologramModel } from "./HologramModel";
import styles from "./WorldSection.module.css";

type WorldCanvasProps = {
  model: WorldModelConfig;
  isActive: boolean;
  onReady: () => void;
  onError: () => void;
  onRetry: () => void;
};

type ErrorBoundaryProps = {
  children: ReactNode;
  onError: () => void;
  onRetry: () => void;
};

type ErrorBoundaryState = { hasError: boolean };

class ModelErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="world-model-error" role="alert">
          <p>モデルを読み込めませんでした。</p>
          <button type="button" onClick={this.props.onRetry}>再読み込み</button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function WorldCanvas({ model, isActive, onReady, onError, onRetry }: WorldCanvasProps) {

  return (
    <ModelErrorBoundary onError={onError} onRetry={onRetry}>
      <Canvas
        frameloop="demand"
        dpr={1}
        camera={{ position: [0, 0, 5], fov: 56 }}
        gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
        fallback={<div role="status">3D表示に対応していない環境です。</div>}
        className={styles.canvas}
        style={{ touchAction: "pan-y" }}
      >
        <Suspense fallback={null}>
          <HologramModel model={model} isActive={isActive} onReady={onReady} />
        </Suspense>
      </Canvas>
    </ModelErrorBoundary>
  );
}
