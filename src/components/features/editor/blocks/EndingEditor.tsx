"use client";

import { useEditorStore } from "@/store/useEditorStore";
import { useTranslations } from "next-intl";
import { ImagePlus } from "lucide-react";
import { textStyleToCSS } from "@/lib/story/textStyle";
import type { Block, EndingContent } from "@/types/story";
import { ImageUploader } from "../ImageUploader";

interface Props {
  block: Block;
  isEditing: boolean;
}

export function EndingEditor({ block, isEditing }: Props) {
  const t = useTranslations("Editor.ending");
  const updateBlock = useEditorStore((s) => s.updateBlock);
  const storyId = useEditorStore((s) => s.story?.id) || "";
  const content = block.content as EndingContent;
  const titleCSS = textStyleToCSS(block.style?.titleStyle);
  const bodyCSS = textStyleToCSS(block.style?.bodyStyle);

  const update = (patch: Partial<EndingContent>) => {
    updateBlock(block.id, { content: { ...content, ...patch } });
  };

  return (
    <div
      className="relative py-16 px-6 text-center rounded-xl overflow-hidden"
      style={{
        backgroundImage: content.backgroundImageUrl
          ? `url(${content.backgroundImageUrl})`
          : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {content.backgroundImageUrl && (
        <div className="absolute inset-0 bg-black/40" />
      )}

      <div className="relative z-10 space-y-3">
        {isEditing ? (
          <>
            <input
              type="text"
              value={content.headline || ""}
              onChange={(e) => update({ headline: e.target.value })}
              placeholder={t("headline")}
              className="w-full text-center text-3xl font-bold bg-transparent border-b border-dashed border-white/30 outline-none py-2 text-white placeholder:text-white/50"
              style={{
                color: content.backgroundImageUrl ? "white" : undefined,
                ...titleCSS,
              }}
            />
            <input
              type="text"
              value={content.subheadline || ""}
              onChange={(e) => update({ subheadline: e.target.value })}
              placeholder={t("subheadline")}
              className="w-full text-center text-lg bg-transparent border-b border-dashed border-white/30 outline-none py-1 text-white/80 placeholder:text-white/40"
              style={{
                color: content.backgroundImageUrl ? "white" : undefined,
                ...bodyCSS,
              }}
            />
            <div className="mt-4">
              <ImageUploader
                storyId={storyId}
                onUpload={(url) => update({ backgroundImageUrl: url })}
                className="inline-flex items-center gap-2 btn btn-sm btn-ghost text-white/70 hover:text-white"
              >
                <ImagePlus className="h-4 w-4" />
                {t("backgroundImage")}
              </ImageUploader>
            </div>
          </>
        ) : (
          <>
            <h1
              className="text-3xl font-bold"
              style={{
                color: content.backgroundImageUrl ? "white" : undefined,
                ...titleCSS,
              }}
            >
              {content.headline || t("headline")}
            </h1>
            {content.subheadline && (
              <p
                className="text-lg opacity-80"
                style={{
                  color: content.backgroundImageUrl ? "white" : undefined,
                  ...bodyCSS,
                }}
              >
                {content.subheadline}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
