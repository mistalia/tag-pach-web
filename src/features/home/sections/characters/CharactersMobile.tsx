import { DescriptionPanel } from "@/components/ui/DescriptionPanel/DescriptionPanel";
import { CharacterDisplaySwitcher } from "../../components/characters/CharacterDisplaySwitcher";
import { CharacterSwitcher } from "../../components/characters/CharacterSwitcher";
import { CharacterViewer } from "../../components/characters/CharacterViewer";

type DisplayMode = "2d" | "3d";

interface CharactersMobileProps {
  activeIndex: number;
  onChange: (index: number) => void;
  mode: DisplayMode;
  onModeChange: (mode: DisplayMode) => void;
}

const CHARACTERS = [
  {
    id: "magu",
    name: "マグニフィカ",
    imageSrc: "/images/characters/magu.webp",
    imageAlt: "Magu",
    videoSrc: "/videos/characters/magu.mp4",
    videoPoster: "/images/characters/magu-3d-poster.webp",
    description:
      "モノづくり大好きストリーマー。ノリと勢いで様々な物をクラフトする配信と、天真爛漫な姿に魅了されたファンは数知れず。タッグパッチでは、イケイケな攻めの戦い方を得意としている。",
  },
  {
    id: "oshiro",
    name: "オシロ",
    imageSrc: "/images/characters/oshiro.webp",
    imageAlt: "Oshiro",
    videoSrc: "/videos/characters/oshiro.mp4",
    videoPoster: "/images/characters/oshiro-3d-poster.webp",
    description:
      "100年後の高度化したインターネットの治安を守るホワイトハッカーストリーマー。おどおどしている見た目とは裏腹に、ハッキングの仕組みや対策手法などの解説が分かりやすく、一部のファンから絶大な支持を得ている。タッグパッチでは、先を読んだテクニカルな戦い方を得意としている。",
  },
] as const;

export function CharactersMobile({
  activeIndex,
  onChange,
  mode,
  onModeChange,
}: CharactersMobileProps) {
  const character = CHARACTERS[activeIndex];

  return (
    <div className="absolute inset-0">
      {/* Character */}
      <div className="absolute inset-x-0 top-[3%] bottom-[38%] flex justify-center">
        <CharacterViewer
          mode="2d"
          imageSrc={character.imageSrc}
          imageAlt={character.imageAlt}
          videoSrc={character.videoSrc}
          videoPoster={character.videoPoster}
          className="h-full w-auto scale-130 translate-y-[10%]"
        />
      </div>

      {/* Description */}
      <div className="absolute inset-x-[5%] top-[73%]">
        <DescriptionPanel
          title={character.name}
          titleSize="text-[3cqw]"
          description={character.description}
          descriptionSize="text-[1.5cqw]"
          descriptionMaxLines={3}
          variant="playful"
          className="mx-[25%]"
        />
      </div>

      {/* Character Switcher */}
      <div className="absolute inset-x-0 bottom-[4%]">
        <CharacterSwitcher activeIndex={activeIndex} onChange={onChange} />
      </div>

      <div className="absolute inset-x-0 right-[35%] bottom-[30%]">
        <CharacterDisplaySwitcher mode={mode} onChange={onModeChange} />
      </div>
    </div>
  );
}
