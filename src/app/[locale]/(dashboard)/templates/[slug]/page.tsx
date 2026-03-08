import { redirect } from "next/navigation";
import { getTemplate } from "@/services/template/queries";
import { PlaybackShell } from "@/components/features/playback/PlaybackShell";
import type { Block, StoryTheme, StoryCover } from "@/types/story";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function TemplatePreviewPage({ params }: Props) {
  const { slug } = await params;
  const template = await getTemplate(slug);

  if (!template) return redirect("/templates");

  return (
    <PlaybackShell
      blocks={(template.blocks || []) as Block[]}
      theme={template.theme as StoryTheme}
      cover={(template.cover || {}) as StoryCover}
      title={template.name}
    />
  );
}
