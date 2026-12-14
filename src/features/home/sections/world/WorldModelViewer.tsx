"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DescriptionPanel } from "@/components/ui/DescriptionPanel/DescriptionPanel";
import { WORLD_MODELS } from "./worldModels";
import { WorldLoading } from "./WorldLoading";
import { WorldModelSelector } from "./WorldModelSelector";
import styles from "./WorldSection.module.css";

const WorldCanvas = dynamic(
  () => import("./WorldCanvas").then((module) => module.WorldCanvas),
  { ssr: false, loading: () => <WorldLoading /> },
);

export function WorldModelViewer() {
  const [selectedId, setSelectedId] = useState(WORLD_MODELS[0].id);
  const [isNearViewport, setIsNearViewport] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const selectedModel = useMemo(
    () => WORLD_MODELS.find((model) => model.id === selectedId) ?? WORLD_MODELS[0],
    [selectedId],
  );
  const handleReady = useCallback(() => setHasLoaded(true), []);
  const handleError = useCallback(() => setHasError(true), []);
  const handleRetry = useCallback(() => {
    setHasError(false);
    setHasLoaded(false);
    setRetryKey((key) => key + 1);
  }, []);

  useEffect(() => {
    const target = document.getElementById("world-model-viewer");
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
        }
        setIsActive(entry.isIntersecting);
      },
      { rootMargin: "200px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <div id="world-model-viewer" className={styles.viewer}>
      <div className={styles.modelStage}>
        <div
          className={styles.canvasFrame}
          aria-label={`${selectedModel.name} 3Dモデル`}
        >
          <div className={styles.radar} aria-hidden="true">
            <span className={styles.radarOuter} />
            <span className={styles.radarInner} />
            <span className={styles.radarTicks} />
          </div>
          {isNearViewport && (
            <WorldCanvas
              key={retryKey}
              model={selectedModel}
              isActive={isActive}
              onReady={handleReady}
              onError={handleError}
              onRetry={handleRetry}
            />
          )}
          {(!isNearViewport || (!hasLoaded && !hasError)) && <WorldLoading />}
        </div>
        <WorldModelSelector
          models={WORLD_MODELS}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </div>

      <div className={styles.details}>
        <DescriptionPanel
          title={selectedModel.title}
          description="Tag Pachの世界に暮らすキャラクターたち。"
          variant="playful"
          className={styles.descriptionPanel}
        />
      </div>
    </div>
  );
}
