import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { getStory } from "@/services/story/queries";
import { EditorShell } from "@/components/features/editor/EditorShell";

interface Props {
  params: Promise<{ storyId: string }>;
}

export default async function EditorPage({ params }: Props) {
  const { storyId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return redirect("/login");

  const story = await getStory(storyId);
  if (!story) return redirect("/dashboard");

  return <EditorShell initialStory={story} />;
}
