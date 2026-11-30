"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { NAV_ITEMS, SECTIONS } from "@/constants/sections";
import styles from "./DesktopHeader.module.css";
import { SOCIAL_LINKS, XIcon, YouTubeIcon } from "./HeaderParts";

type StoneState = {
  x: number;
  show: boolean;
  instant: boolean;
};

type DesktopHeaderProps = {
  activeSection: string;
};

export function DesktopHeader({ activeSection }: DesktopHeaderProps) {
  const [stone, setStone] = useState<StoneState>({
    x: 0,
    show: false,
    instant: false,
  });

  const barRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const hasPlacedStone = useRef(false);

  const placeStone = useCallback(() => {
    const bar = barRef.current;
    const link = linkRefs.current[activeSection];

    if (!bar || !link || link.offsetParent === null) {
      setStone((prev) =>
        prev.show ? { ...prev, show: false, instant: false } : prev,
      );
      return;
    }

    const barRect = bar.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const x = linkRect.left - barRect.left + linkRect.width / 2;

    const instant = !hasPlacedStone.current;
    hasPlacedStone.current = true;

    setStone({ x, show: true, instant });
  }, [activeSection]);

  useEffect(() => {
    placeStone();

    let cancelled = false;
    window.addEventListener("resize", placeStone);
    document.fonts?.ready.then(() => {
      if (!cancelled) placeStone();
    });

    return () => {
      cancelled = true;
      window.removeEventListener("resize", placeStone);
    };
  }, [placeStone]);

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

      {/* 現在地の駒 */}
      <span
        aria-hidden="true"
        className={`${styles.stone} ${stone.show ? "" : styles.stoneHidden} ${
          stone.instant ? styles.stoneInstant : ""
        }`}
        style={{ left: stone.x }}
      />
    </div>
  );
}
