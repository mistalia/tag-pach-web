import styles from "./DescriptionPanel.module.css";

export type DescriptionPanelProps = {
  title: string;
  subtitle?: string;
  description: string;
  titleSize?: string;
  descriptionSize?: string;
  descriptionMaxLines?: number;
  className?: string;
  variant?: "default" | "playful";
};

export function DescriptionPanel({
  title,
  subtitle,
  description,
  titleSize = "text-[clamp(1.125rem,4cqw,2rem)]",
  descriptionSize,
  descriptionMaxLines,
  className = "",
  variant = "default",
}: DescriptionPanelProps) {
  const isPlayful = variant === "playful";
  const panelClassName = isPlayful
    ? styles.playful
    : `flex flex-col gap-2.5 ${styles.panel}`;
  const titleClassName = isPlayful
    ? `${styles.title} ${titleSize}`
    : `${titleSize} font-bold leading-snug`;
  const descriptionClassName = isPlayful
    ? `${styles.description} ${descriptionSize ?? "text-[1vw] aspect-mobile:text-[1.7cqw]"}`
    : `${descriptionSize ?? "text-[clamp(0.875rem,1.8cqw,1.125rem)]"} leading-relaxed max-w-[65ch]`;

  return (
    <section className={`${panelClassName} ${className}`}>
      <h3 className={titleClassName}>{title}</h3>
      {isPlayful && subtitle && <span className={styles.subtitle}>{subtitle}</span>}
      <p
        className={descriptionClassName}
        style={descriptionMaxLines ? { maxHeight: `calc(1lh * ${descriptionMaxLines})`, overflowY: "auto" } : undefined}
      >
        {description}
      </p>
    </section>
  );
}
