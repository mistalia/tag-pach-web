export const SOCIAL_LINKS = [
  {
    name: "X",
    href: "https://x.com/tagpach_2027",
    ariaLabel: "公式X（旧Twitter）を開く",
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@TagPach_2027",
    ariaLabel: "公式YouTubeチャンネルを開く",
  },
] as const;

export function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12z" />
    </svg>
  );
}

/**
 * 軽量な同系色・近未来ビル群シルエット（外部画像なし・静的SVG）
 */
export function HeaderCityscape({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 140"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
    >
      {/* 遠景：空〜青の同系色レイヤー */}
      <path
        fill="rgba(74, 163, 240, 0.24)"
        d="M0 140V76h28V54h10V32h4v22h10v22h20V44h34v36h18V26h6v18h22v36h16V58h36v26h18V36h6v24h24v20h20V52h34v32h18V66h34v74H0z"
      />
      {/* 近景：シアン寄りのシンプルな近未来シルエット */}
      <path
        fill="rgba(53, 198, 242, 0.34)"
        d="M0 140V92h22V70h30v22h16V62h8V42h4v20h8v30h22V78h40v24h14V56h6V34h4v22h6v46h24V84h36v20h18V68h32v36h16V88h30v52H0z"
      />
      {/* ごく薄い窓のアクセント */}
      <g fill="rgba(255, 255, 255, 0.35)">
        <rect x="136" y="66" width="4" height="6" />
        <rect x="144" y="66" width="4" height="6" />
        <rect x="136" y="78" width="4" height="6" />
        <rect x="274" y="78" width="4" height="6" />
        <rect x="282" y="78" width="4" height="6" />
      </g>
    </svg>
  );
}
