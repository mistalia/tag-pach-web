import styles from "./DescriptionPanel.module.css";

export type DescriptionPanelProps = {
  title: string;
  description: string;
  titleSize?: string;
  descriptionSize?: string;
  className?: string;
  variant?: "default" | "playful";
};

export function DescriptionPanel({
  title,
  description,
  titleSize = "text-[clamp(1.125rem,4cqw,2rem)]",
  descriptionSize = "text-[clamp(0.875rem,1.8cqw,1.125rem)]",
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
    ? `${styles.description} ${descriptionSize}`
    : `${descriptionSize} leading-relaxed max-w-[65ch]`;

  return (
    <section className={`${panelClassName} ${className}`}>
      <h3 className={titleClassName}>{title}</h3>
      <p className={descriptionClassName}>{description}</p>
    </section>
  );
}
