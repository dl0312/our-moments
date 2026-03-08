import type { GenerateStoryInput } from "./generate-story-schema";
import type { AIGenerationLimits } from "./limits";
import { PRESET_THEMES } from "@/lib/story/themes";

export function buildStoryGenerationPrompt(
  input: GenerateStoryInput,
  limits: AIGenerationLimits,
): string {
  const lang = input.locale === "ko" ? "Korean" : "English";
  const themeNames = PRESET_THEMES.map((t) => t.name).join(", ");

  return `You are a story composition AI for "Our Moment," a platform for creating emotional story presentations.

Given the user's inputs, generate a story structure as JSON.

## USER INPUT
- Purpose: ${input.purpose}
- Recipient name: ${input.recipientName}
- Special date: ${input.specialDate || "not specified"}
- Mood/Atmosphere: ${input.mood}
- Additional details: ${input.additionalDetails || "none"}
- Language: ${lang} (all text content MUST be in ${lang})

## AVAILABLE BLOCK TYPES (only use these)
${limits.allowedBlockTypes.join(", ")}

## AVAILABLE THEME NAMES (pick the best match for the mood)
${themeNames}

## BLOCK CONTENT SCHEMAS
- chapter: { title: string, subtitle?: string, date?: string }
- message: { headline?: string, body?: string }
- polaroid: { imageUrl: "" (always empty), caption?: string, date?: string }
- messenger: { participants: [string, string], participantAvatars: ["", ""], messages: [{ sender: string, text: string, time?: string }] }
- gallery: { images: [], caption?: string, layout?: "grid" }
- ending: { headline?: string, subheadline?: string, backgroundImageUrl: "" }
- timeline: { items: [{ date: string, title: string, description?: string }] }
- letter: { title?: string, body: string }
- count: { label: string, value: number, suffix?: string }
- playlist: { tracks: [{ title: string, artist: string }] }
- ringbox: { message?: string, boxColor?: "#85D1D0", autoOpenDelay?: 2700 }

## RULES
1. Always START with a "chapter" block as introduction
2. Always END with an "ending" block
3. Generate EXACTLY ${Math.min(limits.maxBlocksPerGeneration, 10)} blocks total (including chapter and ending)
4. For "polaroid" blocks, leave imageUrl as empty string (user adds photos later)
5. For "messenger" blocks, create realistic conversation exchanges (3-6 messages)
6. For "message" blocks, write heartfelt, mood-appropriate text
7. Match the mood: romantic=poetic, fun=playful, elegant=refined, warm=heartfelt, nostalgic=reminiscent
8. Use the recipient's name naturally in the content
9. If a special date is provided, reference it in at least one block
10. Keep all text natural and emotional, not generic
11. Return the "themeName" field as one of the available theme names listed above
12. When purpose is "proposal", include a "ringbox" block just before the ending block with a heartfelt proposal message`;
}
