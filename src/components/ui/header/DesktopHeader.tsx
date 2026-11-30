"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { NAV_ITEMS, SECTIONS } from "@/constants/sections";
import styles from "./DesktopHeader.module.css";
import { SOCIAL_LINKS, XIcon, YouTubeIcon } from "./HeaderParts";

type BeamState = {
  x: number;
  width: number;
  show: boolean;
  instant: boolean;
};

type DesktopHeaderProps = {
  activeSection: string;
};

// リンクの padding (左右 12px) の内側 = 文字の幅にビームを合わせる
const LINK_PADDING_X = 12;

export function DesktopHeader({ activeSection }: DesktopHeaderProps) {
  const [beam, setBeam] = useState<BeamState>({
    x: 0,
    width: 0,
    show: false,
    instant: false,
  });

  const barRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const hasPlacedBeam = useRef(false);

  const placeBeam = useCallback(() => {
    const bar = barRef.current;
    const link = linkRefs.current[activeSection];

    if (!bar || !link || link.offsetParent === null) {
      setBeam((prev) =>
        prev.show ? { ...prev, show: false, instant: false } : prev,
      );
      return;
    }

    const barRect = bar.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const x = linkRect.left - barRect.left + LINK_PADDING_X;
    const width = Math.max(linkRect.width - LINK_PADDING_X * 2, 0);

    const instant = !hasPlacedBeam.current;
    hasPlacedBeam.current = true;

    setBeam({ x, width, show: true, instant });
  }, [activeSection]);

  useEffect(() => {
    placeBeam();

    let cancelled = false;
    window.addEventListener("resize", placeBeam);
    document.fonts?.ready.then(() => {
      if (!cancelled) placeBeam();
    });

    return () => {
      cancelled = true;
      window.removeEventListener("resize", placeBeam);
    };
  }, [placeBeam]);

  return (
    <div ref={barRef} className={`${styles.bar} aspect-mobile:hidden`}>
      <div
        className={`${styles.content} relative mx-auto flex h-16 max-w-7xl items-center justify-between px-8`}
      >
        <a
          href={`#${SECTIONS.HERO}`}
          className="group relative flex shrink-0 items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-600"
          aria-label="TAG PACH トップへ"
        >
          <Image
            src="/images/title-logo.webp"
            alt="TAG PACH"
            width={180}
            height={48}
            priority
            className="h-13 w-auto object-contain transition-[filter] duration-300 group-hover:drop-shadow-[0_0_12px_rgba(255,215,0,0.7)] motion-reduce:transition-none"
          />
        </a>

        <nav
          aria-label="メインナビゲーション"
          className="flex items-center gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;

            return (
              <a
                key={item.id}
                ref={(el) => {
                  linkRefs.current[item.id] = el;
                }}
                href={`#${item.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`${styles.link} ${
                  isActive ? styles.linkActive : ""
                } font-game text-sm font-bold tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${
                  isActive ? "font-extrabold" : ""
                }`}
              >
                {item.label}
              </a>
            );
          })}

          <span className={styles.livePill}>
            <span aria-hidden="true" className={styles.liveDot} />
            LIVE
          </span>

          <div className={styles.socialGroup}>
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.ariaLabel}
                className={`${styles.socialLink} ${
                  social.name === "X"
                    ? styles.socialLinkX
                    : styles.socialLinkYouTube
                }`}
              >
                {social.name === "X" ? (
                  <XIcon className={styles.socialIcon} />
                ) : (
                  <YouTubeIcon className={styles.socialIcon} />
                )}
              </a>
            ))}
          </div>
        </nav>
      </div>

      {/* 現在地を示すホロビーム (ヘッダー下辺の線の上) */}
      <span
        aria-hidden="true"
        className={`${styles.beam} ${beam.show ? "" : styles.beamHidden} ${
          beam.instant ? styles.beamInstant : ""
        }`}
        style={{ left: beam.x, width: beam.width }}
      />
    </div>
  );
}
