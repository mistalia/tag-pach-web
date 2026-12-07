export type DescriptionPanelProps = {
  title: string;
  description: string;
  titleSize?: string;
  descriptionSize?: string;
  className?: string;
};

export function DescriptionPanel({
  title,
  description,
  titleSize = "text-[clamp(1.125rem,4cqw,2rem)]",
  descriptionSize = "text-[clamp(0.875rem,1.8cqw,1.125rem)]",
  className = "",
}: DescriptionPanelProps) {
  return (
    <section className={`flex flex-col gap-2.5 ${className}`}>
      <h3 className={`${titleSize} font-bold leading-snug`}>{title}</h3>
      <p className={`${descriptionSize} leading-relaxed max-w-[65ch]`}>
        {description}
      </p>
    </section>
  );
}
