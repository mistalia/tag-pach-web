/**
 * SectionTitle の見た目の設定。
 * 背景になじむ薄い大きな英字タイトル + 手前の小さな日本語見出し。
 * (フォントは sectionTitleFont.ts)
 */
export const SECTION_TITLE = {
  /**
   * 英字タイトルの大きさ。
   * Tailwind に拾わせるため、クラス名はこのまま完全な文字列で書くこと。
   */
  sizeClass: "text-[18cqw] aspect-mobile:text-[18vw]",

  /** 英字タイトルの色 "R, G, B" (背景より少し明るい/暗い色にするとなじむ) */
  tint: "255, 255, 255",

  /** 英字タイトルの濃さ (0〜1)。小さいほど背景になじむ */
  alpha: 0.4,

  /** 英字タイトルの縁取りの濃さ (0〜1)。0 でなし */
  strokeAlpha: 0,

  /** 手前の日本語見出しの色 */
  subtitleColor: "#1f2f55",
} as const;
