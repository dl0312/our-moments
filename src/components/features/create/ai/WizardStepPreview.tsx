"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Check, RefreshCw, Sparkles } from "lucide-react";
import type { Block, StoryTheme, StoryCover } from "@/types/story";
import { cn } from "@/lib/utils";

interface GeneratedStory {
  title: string;
  theme: StoryTheme;
  cover: StoryCover;
  blocks: Block[];
}

const BLOCK_ICONS: Record<string, string> = {
  chapter: "📖",
  polaroid: "📸",
  messenger: "💬",
  message: "💌",
  gallery: "🖼️",
  ending: "🎬",
  timeline: "📅",
  letter: "✉️",
  count: "🔢",
  playlist: "🎵",
};

interface Props {
  story: GeneratedStory;
  onAccept: () => void;
  onRegenerate: () => void;
}

export function WizardStepPreview({ story, onAccept, onRegenerate }: Props) {
  const t = useTranslations("Create.aiWizard.preview");
  const [isAccepting, setIsAccepting] = useState(false);

  async function handleAccept() {
    setIsAccepting(true);
    await onAccept();
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold mb-1">{t("title")}</h2>
        <p className="text-sm text-base-content/50">{t("subtitle")}</p>
      </div>

      {/* Story preview card */}
      <div
        className="rounded-2xl border border-base-300 overflow-hidden"
        style={{ backgroundColor: story.theme.palette?.background }}
      >
        {/* Cover */}
        <div
          className="p-8 text-center"
          style={{ color: story.theme.palette?.text }}
        >
          <h3
            className="text-2xl font-bold mb-1"
            style={{ fontFamily: story.theme.typography?.titleFont }}
          >
            {story.cover.headline || story.title}
          </h3>
          {story.cover.subheadline && (
            <p className="opacity-60">{story.cover.subheadline}</p>
          )}
        </div>

        {/* Block list */}
        <div className="border-t border-base-300 bg-base-100/80 p-4">
          <div className="text-xs text-base-content/50 mb-3 font-medium">
            {t("blocks", { count: story.blocks.length })}
          </div>
          <div className="space-y-2">
            {story.blocks.map((block, idx) => (
              <div
                key={block.id || idx}
                className="flex items-center gap-3 p-3 rounded-lg bg-base-200/50"
              >
                <span className="text-lg">
                  {BLOCK_ICONS[block.type] || "📄"}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium capitalize">
                    {block.type}
                  </div>
                  <div className="text-xs text-base-content/40 truncate">
                    {getBlockPreview(block)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Theme strip */}
        <div className="flex h-2">
          {Object.values(story.theme.palette || {}).map((color, i) => (
            <div
              key={i}
              className="flex-1"
              style={{ backgroundColor: color as string }}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={onRegenerate}
          className="btn btn-outline flex-1 gap-2"
          disabled={isAccepting}
        >
          <RefreshCw className="h-4 w-4" />
          {t("regenerate")}
        </button>
        <button
          onClick={handleAccept}
          disabled={isAccepting}
          className={cn("btn btn-primary flex-1 gap-2", isAccepting && "loading")}
        >
          {isAccepting ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            <Check className="h-4 w-4" />
          )}
          {t("accept")}
        </button>
      </div>
    </div>
  );
}

function getBlockPreview(block: Block): string {
  const c = block.content as Record<string, unknown>;
  if (c.title) return String(c.title);
  if (c.headline) return String(c.headline);
  if (c.caption) return String(c.caption);
  if (c.body) return String(c.body).slice(0, 60);
  if (c.label) return String(c.label);
  return "";
}
