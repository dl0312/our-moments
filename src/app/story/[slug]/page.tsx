import { notFound } from "next/navigation";
import { getPublishedStory } from "@/services/story/queries";
import { PlaybackShell } from "@/components/features/playback/PlaybackShell";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const story = await getPublishedStory(slug);

  if (!story) return { title: "Moment not found" };

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const sharePreview = story.metadata?.sharePreview;
  const hasShareOverride = Boolean(sharePreview?.enabled);
  const metaTitle =
    sharePreview?.title || story.cover.headline || story.title || "Our Moments";
  const metaDescription =
    sharePreview?.description || story.cover.subheadline || "A moment made with love";
  const rawImageUrl = sharePreview?.imageUrl || story.cover.imageUrl;
  const imageUrl = rawImageUrl
    ? rawImageUrl.startsWith("http")
      ? rawImageUrl
      : `${appUrl}${rawImageUrl.startsWith("/") ? rawImageUrl : `/${rawImageUrl}`}`
    : undefined;

  return {
    title: metaTitle,
    description: metaDescription,
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url: `${appUrl}/story/${slug}`,
      type: hasShareOverride ? "website" : "article",
      ...(imageUrl && {
        images: [{ url: imageUrl, width: 1200, height: 630 }],
      }),
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: metaDescription,
      ...(imageUrl && { images: [imageUrl] }),
    },
  };
}

export default async function StoryPage({ params }: Props) {
  const { slug } = await params;
  const story = await getPublishedStory(slug);

  if (!story) return notFound();

  return (
    <PlaybackShell
      blocks={story.blocks}
      theme={story.theme}
      cover={story.cover}
      title={story.title}
      enablePolaroidZoom
    />
  );
}
