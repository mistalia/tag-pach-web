import { SECTIONS } from "@/constants/sections";
import { SectionWrapper } from "../components/SectionWrapper";
import { SpaceSceneBackground } from "@/components/effects/SpaceSceneBackground";
import { WorldModelViewer } from "./world/WorldModelViewer";
import styles from "./world/WorldSection.module.css";

export function WorldSection() {
  return (
    <SectionWrapper
      id={SECTIONS.WORLD}
      baseBg="bg-[#0a1118]"
      className={styles.content}
      background={
        <div className={styles.worldBackdrop}>
          <SpaceSceneBackground />
        </div>
      }
    >
      <WorldModelViewer />
    </SectionWrapper>
  );
}
