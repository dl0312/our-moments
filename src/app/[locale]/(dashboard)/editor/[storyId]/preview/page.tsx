import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { getStory } from "@/services/story/queries";
import { PlaybackShell } from "@/components/features/playback/PlaybackShell";
import type { Block, StoryTheme, StoryCover } from "@/types/story";

interface Props {
  params: Promise<{ storyId: string }>;
}

export default async function PreviewPage({ params }: Props) {
  const { storyId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return redirect("/login");

  const story = await getStory(storyId);
  if (!story) return redirect("/dashboard");

  return (
    <PlaybackShell
      blocks={(story.blocks || []) as Block[]}
      theme={(story.theme || { name: "default" }) as StoryTheme}
      cover={(story.cover || {}) as StoryCover}
      title={story.title}
    />
  );
}
