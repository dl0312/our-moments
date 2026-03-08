import type { BlockType } from "@/types/story";

export interface AIGenerationLimits {
  maxGenerationsPerMonth: number; // -1 = unlimited
  allowedBlockTypes: BlockType[];
  maxBlocksPerGeneration: number;
  allowImageGeneration: boolean;
}

export const AI_LIMITS: Record<string, AIGenerationLimits> = {
  free: {
    maxGenerationsPerMonth: 1,
    allowedBlockTypes: ["chapter", "message", "ending"],
    maxBlocksPerGeneration: 5,
    allowImageGeneration: false,
  },
  basic: {
    maxGenerationsPerMonth: 3,
    allowedBlockTypes: [
      "chapter",
      "polaroid",
      "messenger",
      "message",
      "gallery",
      "ending",
      "ringbox",
    ],
    maxBlocksPerGeneration: 8,
    allowImageGeneration: false,
  },
  pro: {
    maxGenerationsPerMonth: -1,
    allowedBlockTypes: [
      "chapter",
      "polaroid",
      "messenger",
      "message",
      "gallery",
      "ending",
      "timeline",
      "letter",
      "count",
      "playlist",
      "ringbox",
    ],
    maxBlocksPerGeneration: 15,
    allowImageGeneration: true,
  },
};

export function getLimitsForPlan(planSlug: string): AIGenerationLimits {
  return AI_LIMITS[planSlug] || AI_LIMITS.free;
}
