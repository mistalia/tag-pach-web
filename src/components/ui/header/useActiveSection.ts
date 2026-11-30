import { useEffect, useState } from "react";
import { NAV_ITEMS, SECTIONS } from "@/constants/sections";

export function useActiveSection() {
  const [activeSection, setActiveSection] = useState<string>(SECTIONS.HERO);

  useEffect(() => {
    const sectionIds = [
      ...new Set([SECTIONS.HERO, ...NAV_ITEMS.map((item) => item.id)]),
    ];

    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);

    if (sections.length === 0) return;

    const visibilityRatios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibilityRatios.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibilityRatios.delete(entry.target.id);
          }
        }

        const currentSection = [...visibilityRatios.entries()].sort(
          (a, b) => b[1] - a[1],
        )[0];

        if (currentSection) {
          setActiveSection(currentSection[0]);
        }
      },
      {
        rootMargin: "-20% 0px -65% 0px",
        threshold: [0, 0.1, 0.25, 0.5],
      },
    );

    sections.forEach((section) => observer.observe(section));

    return () => {
      observer.disconnect();
      visibilityRatios.clear();
    };
  }, []);

  return activeSection;
}
