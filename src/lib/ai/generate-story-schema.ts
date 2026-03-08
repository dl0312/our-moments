import { z } from "zod";

export const PURPOSE_OPTIONS = [
  "proposal",
  "birthday",
  "anniversary",
  "travel",
  "gratitude",
  "other",
] as const;

export const MOOD_OPTIONS = [
  "romantic",
  "fun",
  "elegant",
  "warm",
  "nostalgic",
] as const;

export const generateStoryInputSchema = z.object({
  purpose: z.enum(PURPOSE_OPTIONS),
  recipientName: z.string().min(1).max(50),
  specialDate: z.string().optional(),
  mood: z.enum(MOOD_OPTIONS),
  additionalDetails: z.string().max(500).optional(),
  locale: z.enum(["ko", "en"]).default("ko"),
});

export type GenerateStoryInput = z.infer<typeof generateStoryInputSchema>;

/**
 * AI 출력용 간소화 스키마.
 * AI가 block id를 생성할 필요 없으므로 서버에서 후처리.
 */
export const aiBlockSchema = z.object({
  type: z.enum([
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
  ]),
  content: z.record(z.string(), z.unknown()),
});

export const generateStoryOutputSchema = z.object({
  title: z.string(),
  themeName: z.string().describe("PRESET_THEMES 중 하나의 name (예: Warm Sunset, Midnight Romance)"),
  cover: z.object({
    headline: z.string().optional(),
    subheadline: z.string().optional(),
  }),
  blocks: z.array(aiBlockSchema),
});

export type GenerateStoryOutput = z.infer<typeof generateStoryOutputSchema>;
