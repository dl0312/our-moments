"use server";

import { createClient } from "@/utils/supabase/server";
import type { Template } from "@/types/template";

export async function getTemplates(category?: string): Promise<Template[]> {
  const supabase = await createClient();

  let query = supabase
    .from("templates")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (category && category !== "all") {
    query = query.eq("category", category);
  }

  const { data } = await query;
  return (data as Template[]) || [];
}

export async function getTemplate(slug: string): Promise<Template | null> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("templates")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  return (data as Template) || null;
}

export async function getTemplateById(id: string): Promise<Template | null> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("templates")
    .select("*")
    .eq("id", id)
    .eq("is_active", true)
    .single();

  return (data as Template) || null;
}
