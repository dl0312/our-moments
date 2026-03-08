import type { Block, StoryCover, StoryTheme } from "./story";

export interface Template {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  purpose?: string | null;
  category: string;
  thumbnail_url?: string | null;
  theme: StoryTheme;
  cover: StoryCover;
  blocks: Block[];
  is_active: boolean;
  sort_order: number;
  usage_count: number;
  created_at: string;
}
