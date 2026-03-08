"use server";

import { createClient } from "@/utils/supabase/server";

export type UploadResult = {
  error?: string;
  url?: string;
  path?: string;
};

export async function uploadStoryAsset(
  storyId: string,
  formData: FormData
): Promise<UploadResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const file = formData.get("file") as File;
  if (!file) return { error: "No file provided" };

  // 10MB 제한
  if (file.size > 10 * 1024 * 1024) {
    return { error: "File too large (max 10MB)" };
  }

  const ext = file.name.split(".").pop() || "jpg";
  const filePath = `${user.id}/${storyId}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("story-assets")
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    console.error("Upload error:", uploadError);
    return { error: "Failed to upload file" };
  }

  // asset 레코드 저장
  await supabase.from("story_assets").insert({
    story_id: storyId,
    user_id: user.id,
    file_path: filePath,
    file_name: file.name,
    file_size: file.size,
    mime_type: file.type,
  });

  const {
    data: { publicUrl },
  } = supabase.storage.from("story-assets").getPublicUrl(filePath);

  return { url: publicUrl, path: filePath };
}
