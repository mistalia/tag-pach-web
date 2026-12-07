import type { CSSProperties } from "react";
import styles from "./Cityscape.module.css";

interface CityscapeProps {
  /** 街並みの高さ */
  height?: string;

  /** 街並み全体の横幅 */
  width?: string;

  /** 横方向の表示数 */
  count?: number;

  /** 全体の不透明度 */
  opacity?: number;

  /** 手前側の建物の色 */
  primaryColor?: string;

  /** 奥側の建物の色 */
  secondaryColor?: string;

  /** 窓の色 */
  windowColor?: string;

  /** 上端・下端の配置 */
  placement?: "top" | "bottom";

  /** 追加クラス */
  className?: string;
}

const DEFAULTS = {
  height: "6cqw",
  width: "100%",
  count: 1,
  opacity: 0.45,
  primaryColor: "#9ecdf5",
  secondaryColor: "#b5def9",
  windowColor: "#e8f6ff",
} as const;

export function Cityscape({
  height = DEFAULTS.height,
  width = DEFAULTS.width,
  count = DEFAULTS.count,
  opacity = DEFAULTS.opacity,
  primaryColor = DEFAULTS.primaryColor,
  secondaryColor = DEFAULTS.secondaryColor,
  windowColor = DEFAULTS.windowColor,
  placement = "bottom",
  className,
}: CityscapeProps) {
  const safeCount = Math.max(1, Math.floor(count));

  const style: CSSProperties = {
    width,
    height,
    opacity,
    ...(placement === "top" ? { top: 0 } : { bottom: 0 }),
  };

  return (
    <div
      aria-hidden="true"
      className={`${styles.cityscape} ${className ?? ""}`}
      style={style}
    >
      {Array.from({ length: safeCount }, (_, index) => (
        <svg
          key={index}
          className={styles.cityscapeTile}
          viewBox="0 0 480 112"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 112V58H24V44H56V70H74V28H112V64H130V48H164V76H184V20H226V54H248V38H280V72H302V32H344V62H366V46H398V74H420V24H458V60H480V112H0Z"
            fill={primaryColor}
          />

          <path
            d="M16 112V74H40V84H66V52H96V82H118V60H148V86H172V42H206V78H232V56H262V84H288V48H322V80H348V64H382V86H408V40H442V76H464V62H480V112H16Z"
            fill={secondaryColor}
          />

          <rect
            x="194"
            y="32"
            width="8"
            height="10"
            rx="1"
            fill={windowColor}
          />

          <rect
            x="208"
            y="32"
            width="8"
            height="10"
            rx="1"
            fill={windowColor}
          />

          <rect
            x="430"
            y="36"
            width="8"
            height="10"
            rx="1"
            fill={windowColor}
          />
        </svg>
      ))}
    </div>
  );
}
