"use server";

import { createClient } from "@/utils/supabase/server";
import type { Story } from "@/types/story";

export async function getStory(storyId: string): Promise<Story | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("stories")
    .select("*")
    .eq("id", storyId)
    .eq("user_id", user.id)
    .single();

  return (data as Story) || null;
}

export async function getUserStories(): Promise<Story[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data } = await supabase
    .from("stories")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  return (data as Story[]) || [];
}

export async function getPublishedStory(slug: string): Promise<Story | null> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("stories")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  return (data as Story) || null;
}
