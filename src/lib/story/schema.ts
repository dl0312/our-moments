import { z } from "zod";

const textStyleSchema = z.object({
  fontSize: z
    .enum(["xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl"])
    .optional(),
  fontWeight: z.enum(["normal", "medium", "semibold", "bold"]).optional(),
  italic: z.boolean().optional(),
});

export const storyThemeSchema = z.object({
  name: z.string(),
  palette: z
    .object({
      background: z.string().optional(),
      surface: z.string().optional(),
      cover: z.string().optional(),
      text: z.string().optional(),
      accent: z.string().optional(),
    })
    .optional(),
  typography: z
    .object({
      titleFont: z.string().optional(),
      bodyFont: z.string().optional(),
    })
    .optional(),
});

export const storyCoverSchema = z.object({
  imageUrl: z.string().optional(),
  headline: z.string().optional(),
  subheadline: z.string().optional(),
});

export const blockSchema = z.object({
  id: z.string(),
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
  hidden: z.boolean().optional().default(false),
  durationMs: z.number().int().min(0).optional(),
  style: z
    .object({
      variant: z.string().optional(),
      align: z.enum(["left", "center", "right"]).optional(),
      background: z.string().optional(),
      textColor: z.string().optional(),
      titleStyle: textStyleSchema.optional(),
      bodyStyle: textStyleSchema.optional(),
    })
    .optional(),
  content: z.record(z.string(), z.unknown()),
});

export const createStorySchema = z.object({
  title: z.string().min(1).max(200),
  mode: z.enum(["template", "blank", "ai"]),
  purpose: z.string().optional(),
  theme: storyThemeSchema,
  cover: storyCoverSchema.optional().default({}),
  blocks: z.array(blockSchema).optional().default([]),
  template_id: z.string().uuid().optional(),
});

export const updateStorySchema = z.object({
  title: z.string().min(1).max(200).optional(),
  theme: storyThemeSchema.optional(),
  cover: storyCoverSchema.optional(),
  blocks: z.array(blockSchema).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});
