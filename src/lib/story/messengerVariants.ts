export type MessengerVariant = "facebook" | "imessage" | "kakaotalk";

export interface MessengerStyle {
  // Container
  containerBg: string;
  containerBorder?: string;
  containerRadius: string;
  // Header
  headerBg?: string;
  headerText?: string;
  // Bubble - right (me)
  rightBg: string;
  rightText: string;
  rightRadius: string;
  // Bubble - left (other)
  leftBg: string;
  leftText: string;
  leftRadius: string;
  // Meta
  nameColor: string;
  timeColor: string;
  // Avatar
  showAvatar: boolean;
  avatarBg: string;
  // Layout
  timePosition: "below" | "side";
  // Tail
  showTail: boolean;
}

export const MESSENGER_VARIANTS: Record<MessengerVariant, MessengerStyle> = {
  facebook: {
    containerBg: "#ffffff",
    containerRadius: "1rem",
    headerBg: "#0084ff",
    headerText: "#ffffff",
    rightBg: "#0084ff",
    rightText: "#ffffff",
    rightRadius: "18px 18px 4px 18px",
    leftBg: "#e4e6eb",
    leftText: "#050505",
    leftRadius: "18px 18px 18px 4px",
    nameColor: "#65676b",
    timeColor: "#65676b",
    showAvatar: true,
    avatarBg: "#0084ff",
    timePosition: "below",
    showTail: false,
  },
  imessage: {
    containerBg: "#f2f2f7",
    containerRadius: "1rem",
    rightBg: "#007aff",
    rightText: "#ffffff",
    rightRadius: "18px 18px 4px 18px",
    leftBg: "#e5e5ea",
    leftText: "#000000",
    leftRadius: "18px 18px 18px 4px",
    nameColor: "#8e8e93",
    timeColor: "#8e8e93",
    showAvatar: false,
    avatarBg: "#8e8e93",
    timePosition: "below",
    showTail: false,
  },
  kakaotalk: {
    containerBg: "#b2c7d9",
    containerRadius: "0px",
    rightBg: "#fee500",
    rightText: "#191919",
    rightRadius: "12px 4px 12px 12px",
    leftBg: "#ffffff",
    leftText: "#191919",
    leftRadius: "4px 12px 12px 12px",
    nameColor: "#444444",
    timeColor: "#999999",
    showAvatar: true,
    avatarBg: "#aab7c4",
    timePosition: "side",
    showTail: true,
  },
};

export const VARIANT_LABELS: Record<MessengerVariant, string> = {
  facebook: "Facebook Messenger",
  imessage: "iMessage",
  kakaotalk: "KakaoTalk",
};
