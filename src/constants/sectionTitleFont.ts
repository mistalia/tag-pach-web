import localFont from "next/font/local";

/**
 * SectionTitle のフォント (BellPoke)。差し替えるときはこのファイルだけ直す。
 *
 * ※ next/font/local の src は「このファイルからの相対パス」で書く必要がある。
 *    このファイルが src/constants/ にあり、フォントを src/fonts/ に置く想定。
 *    置き場所を変えたら、src のパスも合わせて直すこと。
 */
export const sectionTitleFont = localFont({
  src: "../fonts/bellpoke_font.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  fallback: ["monospace"],
});
