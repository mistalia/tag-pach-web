import { SECTIONS } from "@/constants/sections";
import { SectionWrapper } from "../../components/SectionWrapper";
import { CharactersLayout } from "./CharactersLayout";
import { SpaceSceneBackground } from "@/components/effects/SpaceSceneBackground";

export function CharactersSection() {
  return (
    <SectionWrapper
      id={SECTIONS.CHARACTERS}
      className="bg-[#ffffff]"
    >
      <SpaceSceneBackground variant="line" />
      <CharactersLayout />
    </SectionWrapper>
  );
}
