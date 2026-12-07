"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Cityscape } from "@/components/effects/Cityscape";
import { NAV_ITEMS, SECTIONS } from "@/constants/sections";
import { SOCIAL_LINKS } from "@/constants/socialLinks";
import { XIcon, YouTubeIcon } from "./HeaderParts";
import styles from "./MobileHeader.module.css";

const MOBILE_NAVIGATION_ID = "mobile-navigation";
const MOBILE_NAVIGATION_TITLE_ID = "mobile-navigation-title";

type MobileHeaderProps = {
  activeSection: string;
};

export function MobileHeader({ activeSection }: MobileHeaderProps) {
  const [isOpen, setIsOpen] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback((restoreFocus = true) => {
    setIsOpen(false);

    if (restoreFocus) {
      menuButtonRef.current?.focus();
    }
  }, []);

  const handleNavigation = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.key !== "Tab") return;

      const header = document.getElementById(MOBILE_NAVIGATION_ID);
      if (!header) return;

      const focusableElements = header.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (!firstElement || !lastElement) return;

      const focusIsOutside = !header.contains(document.activeElement);

      if (
        event.shiftKey &&
        (document.activeElement === firstElement || focusIsOutside)
      ) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === lastElement || focusIsOutside)
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeMenu]);

  return (
    <>
      <button
        ref={menuButtonRef}
        type="button"
        onClick={() => setIsOpen(true)}
        className={`${styles.mobileMenuButton} hidden aspect-mobile:flex`}
        aria-label="メニューを開く"
        aria-expanded={isOpen}
        aria-controls={MOBILE_NAVIGATION_ID}
      >
        <span aria-hidden="true" className={styles.menuIcon}>
          <span />
          <span />
          <span />
        </span>
      </button>

      {isOpen && (
        <div className={styles.mobileOverlay}>
          <button
            type="button"
            className={styles.backdrop}
            onClick={() => closeMenu()}
            aria-label="メニューを閉じる"
          />

          <aside
            id={MOBILE_NAVIGATION_ID}
            className={styles.header}
            role="dialog"
            aria-modal="true"
            aria-labelledby={MOBILE_NAVIGATION_TITLE_ID}
          >
            {/* Background */}
            <div aria-hidden="true" className={styles.headerBg}>
              <Cityscape
                width="200%"
                height="240px"
                count={1}
                opacity={0.65}
                primaryColor="rgba(74, 163, 240, 0.24)"
                secondaryColor="rgba(53, 198, 242, 0.34)"
                windowColor="rgba(255, 255, 255, 0.35)"
                placement="bottom"
                className={styles.headerCityscape}
              />

              <div className={styles.headerFloor} />
            </div>

            {/* Header */}
            <div className={styles.headerHeader}>
              <a
                href={`#${SECTIONS.HERO}`}
                onClick={handleNavigation}
                aria-label="TAG PACH トップへ"
                className={styles.headerLogo}
              >
                <Image
                  src="/images/title-logo.webp"
                  alt="TAG PACH"
                  width={180}
                  height={48}
                  className="h-14 w-auto object-contain"
                />
              </a>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => closeMenu()}
                className={styles.closeButton}
                aria-label="メニューを閉じる"
              >
                <span />
                <span />
              </button>
            </div>

            <h2 id={MOBILE_NAVIGATION_TITLE_ID} className={styles.srOnly}>
              メニュー
            </h2>

            {/* Navigation */}
            <nav
              aria-label="メインナビゲーション"
              className={styles.headerNavigation}
            >
              <ul className={styles.headerNav}>
                {NAV_ITEMS.map((item, index) => {
                  const isActive = activeSection === item.id;

                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={handleNavigation}
                        aria-current={isActive ? "location" : undefined}
                        style={{ "--i": index } as CSSProperties}
                        className={`${styles.headerLink} ${
                          isActive ? styles.headerLinkActive : ""
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={styles.headerMarker}
                        />

                        <span className={styles.headerLinkLabel}>
                          {item.label}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Social Links */}
            <div
              className={styles.headerSocials}
              style={{ "--i": NAV_ITEMS.length } as CSSProperties}
            >
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleNavigation}
                  aria-label={social.ariaLabel}
                  className={`${styles.headerSocialCard} ${
                    social.name === "X"
                      ? styles.headerSocialX
                      : styles.headerSocialYouTube
                  }`}
                >
                  {social.name === "X" ? (
                    <XIcon className={styles.headerSocialIcon} />
                  ) : (
                    <YouTubeIcon className={styles.headerSocialIcon} />
                  )}

                  <span>{social.name}</span>
                </a>
              ))}
            </div>

            {/* Footer */}
            <div className={styles.headerFooter}>
              <span className={styles.headerCopyright}>
                © MISTALIA / TAG PACH
              </span>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
