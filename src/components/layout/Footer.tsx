import { Cityscape } from "@/components/effects/Cityscape";
import { SOCIAL_LINKS } from "@/constants/socialLinks";
import Image from "next/image";
import Link from "next/link";
import styles from "./Footer.module.css";

const TITLE_LOGO_SRC = "/images/title-logo.webp";
const TEAM_LOGO_SRC = "/images/team-logo.webp";
const TEAM_LOGO_ALT = "MISTALIA";

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.92 4.78 12 4.78 12 4.78s-5.92 0-7.64.46A2.75 2.75 0 0 0 2.42 7.19 28.8 28.8 0 0 0 2 12a28.8 28.8 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.95c1.72.46 7.64.46 7.64.46s5.92 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95A28.8 28.8 0 0 0 22 12a28.8 28.8 0 0 0-.42-4.81ZM10 15.1V8.9l5.2 3.1-5.2 3.1Z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer
      className={`${styles.footer} relative flex w-full items-start justify-center overflow-hidden`}
    >
      {/* Responsive Canvas */}
      <div
        className={`responsive-canvas ${styles.canvas} @container relative flex shrink-0 flex-col overflow-hidden`}
      >
        {/* Layer 1: 町並み背景 */}
        <Cityscape
          height="20cqw"
          count={1}
          opacity={0.45}
          primaryColor="#9ecdf5"
          secondaryColor="#b5def9"
          windowColor="#e8f6ff"
        />

        {/* Layer 2: Footer Content */}
        <div className={styles.inner}>
          {/* 1. タイトルロゴ ＋ チーム名ロゴ */}
          <div className={styles.logosRow}>
            <Link href="/" className={styles.logoLink}>
              <Image
                src={TITLE_LOGO_SRC}
                alt="TAG PACH"
                width={400}
                height={120}
                className={styles.titleLogoImage}
              />
            </Link>

            <Image
              src={TEAM_LOGO_SRC}
              alt={TEAM_LOGO_ALT}
              width={300}
              height={120}
              className={styles.teamLogoImage}
            />
          </div>

          {/* 2. SNSリンク */}
          <nav aria-label="SNSリンク" className={styles.snsNav}>
            <a
              href={SOCIAL_LINKS[0].href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.snsLink}
            >
              <XIcon className={styles.snsIcon} />
              <span>X</span>
            </a>

            <a
              href={SOCIAL_LINKS[1].href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.snsLink}
            >
              <YouTubeIcon className={styles.snsIcon} />
              <span>YouTube</span>
            </a>
          </nav>

          <div className={styles.divider} aria-hidden="true" />

          {/* 3. 権利表記・注釈 */}
          <div className={styles.meta}>
            <p>
              ※ 画面は開発中のものです。実際の仕様とは異なる場合があります。
            </p>

            <p className={styles.copyright}>
              © MISTALIA / TAG PACH. All Rights Reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
