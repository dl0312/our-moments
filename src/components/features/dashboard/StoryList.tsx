"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { getUserStories } from "@/services/story/queries";
import { StoryCard } from "./StoryCard";
import type { Story } from "@/types/story";
import { Plus, BookHeart } from "lucide-react";

export function StoryList() {
  const t = useTranslations("Story");
  const router = useRouter();
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);

  const loadStories = async () => {
    setLoading(true);
    const data = await getUserStories();
    setStories(data);
    setLoading(false);
  };

  useEffect(() => {
    loadStories();
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-52 rounded-xl bg-base-200 animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <BookHeart className="h-5 w-5" />
          {t("myStories")}
        </h2>
        <button
          onClick={() => router.push("/create")}
          className="btn btn-primary btn-sm rounded-full gap-1 border-none"
        >
          <Plus className="h-4 w-4" />
          {t("newStory")}
        </button>
      </div>

      {stories.length === 0 ? (
        <div className="text-center py-16 space-y-4">
          <BookHeart className="h-12 w-12 mx-auto text-base-content/20" />
          <div>
            <p className="text-lg font-medium text-base-content/60">
              {t("noStories")}
            </p>
            <p className="text-sm text-base-content/40 mt-1">
              {t("noStoriesDescription")}
            </p>
          </div>
          <button
            onClick={() => router.push("/create")}
            className="btn btn-primary rounded-full gap-1 border-none"
          >
            <Plus className="h-4 w-4" />
            {t("newStory")}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stories.map((story) => (
            <StoryCard
              key={story.id}
              story={story}
              onRefresh={loadStories}
            />
          ))}
        </div>
      )}
    </div>
  );
}
