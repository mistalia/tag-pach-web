import { SectionWrapper } from "../components/SectionWrapper";
import { SECTIONS } from "@/constants/sections";

export function GuideSection() {
  return (
    <SectionWrapper
      id={SECTIONS.GUIDE}
      baseBg="bg-[#ffffff]"
    >
      {/* <SectionTitle sectionId={SECTIONS.GUIDE} /> */}
    </SectionWrapper>
  );
}
