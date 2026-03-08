"use server";

import { createClient } from "@/utils/supabase/server";
import { createStorySchema, updateStorySchema } from "@/lib/story/schema";
import { generateSlug } from "@/lib/story/slug";
import { getDefaultTheme } from "@/lib/story/themes";
import type { Story, StoryMode } from "@/types/story";

export type StoryActionResult = {
  error?: string;
  data?: Story;
};

export async function createStory(input: {
  title: string;
  mode: StoryMode;
  purpose?: string;
  template_id?: string;
  blocks?: Story["blocks"];
  theme?: Story["theme"];
  cover?: Story["cover"];
}): Promise<StoryActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const validated = createStorySchema.safeParse({
    ...input,
    theme: input.theme || getDefaultTheme(),
  });

  if (!validated.success) {
    return { error: validated.error.flatten().fieldErrors.toString() };
  }

  const { data, error } = await supabase
    .from("stories")
    .insert({
      user_id: user.id,
      title: validated.data.title,
      mode: validated.data.mode,
      purpose: validated.data.purpose || null,
      theme: validated.data.theme,
      cover: validated.data.cover,
      blocks: validated.data.blocks,
      template_id: validated.data.template_id || null,
    })
    .select()
    .single();

  if (error) {
    console.error("Create story error:", error);
    return { error: "Failed to create story" };
  }

  return { data: data as Story };
}

export async function updateStory(
  storyId: string,
  input: {
    title?: string;
    theme?: Story["theme"];
    cover?: Story["cover"];
    blocks?: Story["blocks"];
    metadata?: Story["metadata"];
  }
): Promise<StoryActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const validated = updateStorySchema.safeParse(input);
  if (!validated.success) {
    return { error: validated.error.flatten().fieldErrors.toString() };
  }

  const updateData: Record<string, unknown> = {};
  if (validated.data.title !== undefined) updateData.title = validated.data.title;
  if (validated.data.theme !== undefined) updateData.theme = validated.data.theme;
  if (validated.data.cover !== undefined) updateData.cover = validated.data.cover;
  if (validated.data.blocks !== undefined) updateData.blocks = validated.data.blocks;
  if (validated.data.metadata !== undefined) updateData.metadata = validated.data.metadata;

  const { data, error } = await supabase
    .from("stories")
    .update(updateData)
    .eq("id", storyId)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    console.error("Update story error:", error);
    return { error: "Failed to update story" };
  }

  return { data: data as Story };
}

export async function deleteStory(storyId: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase
    .from("stories")
    .delete()
    .eq("id", storyId)
    .eq("user_id", user.id);

  if (error) {
    console.error("Delete story error:", error);
    return { error: "Failed to delete story" };
  }

  return {};
}

export async function publishStory(
  storyId: string
): Promise<StoryActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  // 현재 스토리 가져오기
  const { data: story } = await supabase
    .from("stories")
    .select("*")
    .eq("id", storyId)
    .eq("user_id", user.id)
    .single();

  if (!story) return { error: "Story not found" };

  // 슬러그가 없으면 생성
  let slug = story.slug;
  if (!slug) {
    slug = generateSlug(story.title);
    // 충돌 체크 (최대 3회)
    for (let i = 0; i < 3; i++) {
      const { data: existing } = await supabase
        .from("stories")
        .select("id")
        .eq("slug", slug)
        .single();
      if (!existing) break;
      slug = generateSlug(story.title);
    }
  }

  const { data, error } = await supabase
    .from("stories")
    .update({
      is_published: true,
      published_at: new Date().toISOString(),
      slug,
    })
    .eq("id", storyId)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    console.error("Publish story error:", error);
    return { error: "Failed to publish story" };
  }

  return { data: data as Story };
}

export async function unpublishStory(
  storyId: string
): Promise<StoryActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { data, error } = await supabase
    .from("stories")
    .update({ is_published: false })
    .eq("id", storyId)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) return { error: "Failed to unpublish story" };
  return { data: data as Story };
}

export async function duplicateStory(
  storyId: string
): Promise<StoryActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { data: original } = await supabase
    .from("stories")
    .select("*")
    .eq("id", storyId)
    .eq("user_id", user.id)
    .single();

  if (!original) return { error: "Story not found" };

  const { data, error } = await supabase
    .from("stories")
    .insert({
      user_id: user.id,
      title: `${original.title} (copy)`,
      mode: original.mode,
      purpose: original.purpose,
      theme: original.theme,
      cover: original.cover,
      blocks: original.blocks,
      template_id: original.template_id,
    })
    .select()
    .single();

  if (error) return { error: "Failed to duplicate story" };
  return { data: data as Story };
}
