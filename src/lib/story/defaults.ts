import type {
  Block,
  BlockType,
  ChapterContent,
  EndingContent,
  GalleryContent,
  MessageContent,
  MessengerContent,
  PolaroidContent,
  TimelineContent,
  LetterContent,
  MapContent,
  VoiceContent,
  CountContent,
  PlaylistContent,
  RingboxContent,
  BlockContent,
  StoryCover,
} from "@/types/story";
import type { OptionalProfile } from "@/lib/profile/optionalProfile";

function generateId(): string {
  return crypto.randomUUID();
}

const defaultContentMap: Record<BlockType, () => BlockContent> = {
  polaroid: (): PolaroidContent => ({
    imageUrl: "",
    caption: "",
    date: "",
  }),
  messenger: (): MessengerContent => ({
    participants: ["", ""],
    messages: [{ sender: "", text: "", time: "" }],
  }),
  message: (): MessageContent => ({
    headline: "",
    body: "",
  }),
  gallery: (): GalleryContent => ({
    images: [],
    caption: "",
    layout: "grid",
  }),
  chapter: (): ChapterContent => ({
    title: "",
    subtitle: "",
    date: "",
  }),
  ending: (): EndingContent => ({
    headline: "",
    subheadline: "",
    backgroundImageUrl: "",
  }),
  timeline: (): TimelineContent => ({
    items: [{ date: "", title: "", description: "" }],
  }),
  letter: (): LetterContent => ({
    title: "",
    body: "",
  }),
  map: (): MapContent => ({
    placeName: "",
    address: "",
    note: "",
    mapImageUrl: "",
  }),
  voice: (): VoiceContent => ({
    audioUrl: "",
    caption: "",
  }),
  count: (): CountContent => ({
    label: "",
    value: 0,
    suffix: "",
  }),
  playlist: (): PlaylistContent => ({
    tracks: [{ title: "", artist: "", note: "" }],
  }),
  ringbox: (): RingboxContent => ({
    message: "",
    boxColor: "#85D1D0",
    autoOpenDelay: 2700,
  }),
};

export function createDefaultBlock(type: BlockType): Block {
  return {
    id: generateId(),
    type,
    hidden: false,
    content: defaultContentMap[type](),
  };
}

export function createDefaultContent(type: BlockType): BlockContent {
  return defaultContentMap[type]();
}

function formatLocalizedDate(locale: "ko" | "en"): string {
  return new Date().toLocaleDateString(locale === "ko" ? "ko-KR" : "en-US");
}

export function buildPersonalizedTitle(
  profile: OptionalProfile | null | undefined,
  locale: "ko" | "en"
): string {
  const name = profile?.fullName?.trim();
  if (!name) return "";
  return locale === "ko" ? `${name}의 모먼츠` : `${name}'s Moments`;
}

export function buildPersonalizedCover(
  profile: OptionalProfile | null | undefined,
  locale: "ko" | "en"
): StoryCover | undefined {
  const name = profile?.fullName?.trim();
  const mbti = profile?.mbti?.trim()?.toUpperCase();

  if (!name && !mbti) return undefined;

  if (locale === "ko") {
    return {
      headline: name ? `${name}의 모먼츠` : "우리의 모먼츠",
      subheadline: mbti
        ? `${mbti} 감성으로 담아낸 소중한 순간`
        : "소중한 순간을 한 장면씩 기록해요",
    };
  }

  return {
    headline: name ? `${name}'s Moments` : "Our Moments",
    subheadline: mbti
      ? `Precious moments in a ${mbti} mood`
      : "Capture your precious moments, one scene at a time",
  };
}

export function createPersonalizedChapterBlock(
  profile: OptionalProfile | null | undefined,
  locale: "ko" | "en"
): Block {
  const block = createDefaultBlock("chapter");
  const chapter = block.content as ChapterContent;
  const name = profile?.fullName?.trim();

  if (locale === "ko") {
    chapter.title = name ? `${name}의 순간` : "우리의 순간";
    chapter.subtitle = "기억하고 싶은 장면을 하나씩 담아보세요";
    chapter.date = formatLocalizedDate("ko");
  } else {
    chapter.title = name ? `${name}'s Moment` : "Our Moment";
    chapter.subtitle = "Capture the scenes you want to remember";
    chapter.date = formatLocalizedDate("en");
  }

  return block;
}

export function applyProfileToTemplateBlocks(
  blocks: Block[],
  profile: OptionalProfile | null | undefined,
  locale: "ko" | "en"
): Block[] {
  const name = profile?.fullName?.trim();

  return blocks.map((block) => {
    if (block.type === "chapter") {
      const chapter = block.content as ChapterContent;
      return {
        ...block,
        content: {
          ...chapter,
          title:
            chapter.title ||
            (locale === "ko"
              ? name
                ? `${name}의 순간`
                : "우리의 순간"
              : name
                ? `${name}'s Moment`
                : "Our Moment"),
          subtitle:
            chapter.subtitle ||
            (locale === "ko"
              ? "기억하고 싶은 장면을 담아보세요"
              : "Capture the scenes you want to remember"),
          date: chapter.date || formatLocalizedDate(locale),
        },
      };
    }

    if (block.type === "messenger") {
      const messenger = block.content as MessengerContent;
      if (!name) return block;

      const participants = [...(messenger.participants || [])];
      if (!participants[0]) participants[0] = name;
      if (!participants[1]) {
        participants[1] = locale === "ko" ? "상대방" : "Partner";
      }

      return {
        ...block,
        content: {
          ...messenger,
          participants,
        },
      };
    }

    return block;
  });
}
