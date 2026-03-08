// ============================================================
// Our Moment — Story & Block 타입 정의
// JSON 스키마(our_moment_block_schema.json) 기반
// ============================================================

// --- Block Content Types ---

export interface PolaroidContent {
  imageUrl?: string;
  caption?: string;
  date?: string;
}

export interface MessengerMessage {
  sender: string;
  text: string;
  time?: string;
}

export interface MessengerContent {
  participants?: string[];
  participantAvatars?: string[];
  messages?: MessengerMessage[];
}

export interface MessageContent {
  headline?: string;
  body?: string;
}

export interface GalleryContent {
  images?: string[];
  caption?: string;
  layout?: string;
}

export interface ChapterContent {
  title?: string;
  subtitle?: string;
  date?: string;
}

export interface EndingContent {
  headline?: string;
  subheadline?: string;
  backgroundImageUrl?: string;
}

export interface TimelineItem {
  date?: string;
  title?: string;
  description?: string;
}

export interface TimelineContent {
  items?: TimelineItem[];
}

export interface LetterContent {
  title?: string;
  body?: string;
}

export interface MapContent {
  placeName?: string;
  address?: string;
  note?: string;
  mapImageUrl?: string;
}

export interface VoiceContent {
  audioUrl?: string;
  caption?: string;
}

export interface CountContent {
  label?: string;
  value?: number;
  suffix?: string;
}

export interface PlaylistTrack {
  title?: string;
  artist?: string;
  note?: string;
}

export interface PlaylistContent {
  tracks?: PlaylistTrack[];
}

export interface RingboxContent {
  message?: string;
  boxColor?: string;
  autoOpenDelay?: number;
}

// --- Block ---

export const BLOCK_TYPES = [
  "polaroid",
  "messenger",
  "message",
  "gallery",
  "chapter",
  "ending",
  "timeline",
  "letter",
  "map",
  "voice",
  "count",
  "playlist",
  "ringbox",
] as const;

export type BlockType = (typeof BLOCK_TYPES)[number];

export const MVP_BLOCK_TYPES: BlockType[] = [
  "polaroid",
  "messenger",
  "message",
  "gallery",
  "chapter",
  "ending",
  "ringbox",
];

export type BlockContent =
  | PolaroidContent
  | MessengerContent
  | MessageContent
  | GalleryContent
  | ChapterContent
  | EndingContent
  | TimelineContent
  | LetterContent
  | MapContent
  | VoiceContent
  | CountContent
  | PlaylistContent
  | RingboxContent;

export type FontSize = "xs" | "sm" | "base" | "lg" | "xl" | "2xl" | "3xl" | "4xl";
export type FontWeight = "normal" | "medium" | "semibold" | "bold";

export interface TextStyle {
  fontSize?: FontSize;
  fontWeight?: FontWeight;
  italic?: boolean;
}

export interface BlockStyle {
  variant?: string;
  align?: "left" | "center" | "right";
  background?: string;
  textColor?: string;
  titleStyle?: TextStyle;
  bodyStyle?: TextStyle;
}

export interface Block {
  id: string;
  type: BlockType;
  hidden?: boolean;
  durationMs?: number;
  style?: BlockStyle;
  content: BlockContent;
}

// --- Theme ---

export interface ThemePalette {
  background?: string;
  surface?: string;
  cover?: string;
  text?: string;
  accent?: string;
}

export interface ThemeTypography {
  titleFont?: string;
  bodyFont?: string;
}

export interface StoryTheme {
  name: string;
  palette?: ThemePalette;
  typography?: ThemeTypography;
}

// --- Cover ---

export interface StoryCover {
  imageUrl?: string;
  headline?: string;
  subheadline?: string;
}

// --- Metadata ---

export type DevicePreset = "mobile" | "desktop" | "tv" | "auto";

export interface SharePreviewMeta {
  enabled?: boolean;
  title?: string;
  description?: string;
  imageUrl?: string;
}

export interface StoryMetadata {
  createdAt?: string;
  updatedAt?: string;
  isPublished?: boolean;
  devicePreset?: DevicePreset;
  sharePreview?: SharePreviewMeta;
}

// --- Story Mode ---

export type StoryMode = "template" | "blank" | "ai";

// --- Story ---

export interface Story {
  id: string;
  user_id: string;
  title: string;
  slug?: string | null;
  mode: StoryMode;
  purpose?: string | null;
  theme: StoryTheme;
  cover: StoryCover;
  blocks: Block[];
  metadata: StoryMetadata;
  is_published: boolean;
  published_at?: string | null;
  template_id?: string | null;
  created_at: string;
  updated_at: string;
}

// --- Story Asset ---

export interface StoryAsset {
  id: string;
  story_id: string;
  user_id: string;
  file_path: string;
  file_name: string;
  file_size?: number | null;
  mime_type?: string | null;
  created_at: string;
}
