"use client";

import styles from "./Header.module.css";
import { DesktopHeader } from "@/components/ui/header/DesktopHeader";
import { MobileHeader } from "@/components/ui/header/MobileHader";
import { useActiveSection } from "@/components/ui/header/useActiveSection";

export function Header() {
  const activeSection = useActiveSection();

  return (
    <header className={`${styles.root} fixed inset-x-0 top-0 z-50`}>
      <DesktopHeader activeSection={activeSection} />
      <MobileHeader activeSection={activeSection} />
    </header>
  );
}
