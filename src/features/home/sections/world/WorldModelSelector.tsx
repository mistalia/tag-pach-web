"use client";

import { ImageGlow } from "@/components/ui/ImageGlow";
import styles from "./WorldSelector.module.css";
import type { WorldModelConfig } from "./worldModels";

const MODEL_ICONS: Record<string, { src: string; outline: string; glow: string }> = {
  koma: { src: "/images/characters/koma-icon.webp", outline: "#65b94a", glow: "#9be66b" },
  penta: { src: "/images/characters/pen-icon.webp", outline: "#3486e5", glow: "#75b8ff" },
  gasha: { src: "/images/characters/gasha-icon.webp", outline: "#fa8d38", glow: "#ffc079" },
};

type WorldModelSelectorProps = {
  models: WorldModelConfig[];
  selectedId: string;
  onSelect: (id: string) => void;
  className?: string;
};

export function WorldModelSelector({ models, selectedId, onSelect, className }: WorldModelSelectorProps) {
  const selectedIndex = models.findIndex((model) => model.id === selectedId);

  return (
    <div className={`${styles.selector} ${className ?? ""}`} role="group" aria-label="モデルを選択">
      {models.map((model, index) => {
        const icon = MODEL_ICONS[model.id];
        const isActive = model.id === selectedId;
        let offset = index - selectedIndex;
        if (offset > Math.floor(models.length / 2)) offset -= models.length;
        if (offset < -Math.floor(models.length / 2)) offset += models.length;

        return (
          <button
            key={model.id}
            type="button"
            className={`${styles.selectorButton} ${isActive ? styles.selectorButtonActive : ""}`}
            data-offset={offset}
            aria-pressed={isActive}
            aria-label={model.name}
            onClick={() => onSelect(model.id)}
            style={{
              borderColor: isActive ? icon.outline : undefined,
              boxShadow: isActive ? `0 0 6px ${icon.glow}, 0 0 16px ${icon.outline}80` : undefined,
            }}
          >
            <ImageGlow
              src={icon.src}
              alt=""
              fill
              sizes="72px"
              className="object-cover"
              outlineColor={icon.outline}
              glowColor={icon.glow}
              outlineWidth={1}
              glowBlur={3}
            />
          </button>
        );
      })}
    </div>
  );
}
