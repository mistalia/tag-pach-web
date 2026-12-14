import { SECTIONS } from "@/constants/sections";
import { SectionWrapper } from "../components/SectionWrapper";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Cityscape } from "@/components/effects/Cityscape";
import { WorldModelViewer } from "./world/WorldModelViewer";
import styles from "./world/WorldSection.module.css";

export function WorldSection() {
  return (
    <SectionWrapper
      id={SECTIONS.WORLD}
      baseBg="bg-[#b6def3]"
      className={styles.content}
      background={
        <div className={styles.worldBackdrop}>
          <Cityscape height="10cqw" opacity={0.28} primaryColor="#c9eafa" secondaryColor="#e3f4fc" windowColor="#ffffff" />
        </div>
      }
    >
      <WorldModelViewer />
    </SectionWrapper>
  );
}
