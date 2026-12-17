"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DescriptionPanel } from "@/components/ui/DescriptionPanel/DescriptionPanel";
import { WORLD_MODELS } from "./worldModels";
import { WorldLoading } from "./WorldLoading";
import { WorldModelSelector } from "./WorldModelSelector";
import styles from "./WorldSection.module.css";
import descriptionStyles from "./WorldDescription.module.css";
import modelStyles from "./WorldModel.module.css";

const WorldCanvas = dynamic(
  () => import("./WorldCanvas").then((module) => module.WorldCanvas),
  { ssr: false, loading: () => <WorldLoading /> },
);

type WorldModelViewerProps = {
  visibleDescriptionLines?: number;
};

export function WorldModelViewer({ visibleDescriptionLines = 4 }: WorldModelViewerProps) {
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
    <div
      id="world-model-viewer"
      className={styles.viewer}
      data-world-viewer
      data-model={selectedId}
    >
      <div className={modelStyles.modelStage}>
        <div
          className={modelStyles.canvasFrame}
          aria-label={`${selectedModel.name} 3Dモデル`}
        >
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
      </div>

      <div className={styles.details}>
        <DescriptionPanel
          title={selectedModel.title}
          titleSize="text-[2.6cqw] aspect-mobile:text-[3cqw]"
          subtitle={selectedModel.subtitle}
          description={selectedModel.description}
          descriptionSize="text-[1.5vw] aspect-mobile:text-[1.5cqw]"
          variant="playful"
          className={`${descriptionStyles.descriptionPanel} mt-[1cqw] w-[min(100%,39cqw)] aspect-mobile:mt-[0.4cqw] aspect-mobile:mb-[5cqw] aspect-mobile:w-[42cqw]`}
          descriptionMaxLines={visibleDescriptionLines}
        />
      </div>

      <WorldModelSelector
        models={WORLD_MODELS}
        selectedId={selectedId}
        onSelect={setSelectedId}
        className="aspect-mobile:mb-[2cqw]"
      />
    </div>
  );
}
