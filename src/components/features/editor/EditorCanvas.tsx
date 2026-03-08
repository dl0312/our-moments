"use client";

import { useEditorStore } from "@/store/useEditorStore";
import { BlockRenderer } from "./BlockRenderer";
import { cn } from "@/lib/utils";
import type { StoryCover } from "@/types/story";

export function EditorCanvas() {
  const blocks = useEditorStore((s) => s.blocks);
  const selectedBlockId = useEditorStore((s) => s.selectedBlockId);
  const selectBlock = useEditorStore((s) => s.selectBlock);
  const story = useEditorStore((s) => s.story);

  const theme = story?.theme;
  const palette = theme?.palette;
  const cover = (story?.cover || {}) as StoryCover;
  const isCoverSelected = selectedBlockId === "cover";

  return (
    <main
      className="flex-1 overflow-y-auto p-4 md:p-8"
      onClick={() => selectBlock(null)}
      style={{
        backgroundColor: palette?.background || undefined,
        fontFamily: theme?.typography?.bodyFont || undefined,
      }}
    >
      <div
        className="max-w-2xl mx-auto space-y-6 min-h-full pb-32 rounded-2xl p-6 md:p-8 shadow-sm"
        style={{
          backgroundColor: palette?.surface || palette?.background || undefined,
          color: palette?.text || undefined,
        }}
      >
        {/* Cover */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            selectBlock("cover");
          }}
          className={cn(
            "relative rounded-xl transition-all cursor-pointer overflow-hidden",
            isCoverSelected
              ? "ring-2 ring-primary/50 ring-offset-2 ring-offset-base-200"
              : "hover:ring-1 hover:ring-base-300"
          )}
        >
          <div
            className="relative min-h-[200px] flex flex-col items-center justify-center px-6 py-16 text-center"
            style={{
              backgroundColor: palette?.cover || palette?.background || undefined,
              backgroundImage: cover.imageUrl
                ? `url(${cover.imageUrl})`
                : undefined,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            {cover.imageUrl && (
              <div className="absolute inset-0 bg-black/30 pointer-events-none" />
            )}
            <div className="relative z-10 space-y-2">
                <>
                  <h1
                    className="text-3xl font-bold"
                    style={{
                      fontFamily:
                        theme?.typography?.titleFont ||
                        "Pretendard, var(--font-noto-sans-kr), 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
                      color: cover.imageUrl ? "white" : palette?.text,
                    }}
                  >
                    {cover.headline || story?.title || "Cover"}
                  </h1>
                  {cover.subheadline && (
                    <p
                      className="text-lg opacity-70"
                      style={{
                        color: cover.imageUrl ? "white" : palette?.text,
                      }}
                    >
                      {cover.subheadline}
                    </p>
                  )}
                </>
            </div>
          </div>

          {/* Cover label */}
          <div className="absolute top-2 left-3 px-2 py-0.5 rounded-md bg-black/20 text-white text-[10px] font-medium uppercase tracking-wider">
            Cover
          </div>
        </div>

        {/* Blocks */}
        {blocks.map((block) => (
          <div
            key={block.id}
            onClick={(e) => {
              e.stopPropagation();
              selectBlock(block.id);
            }}
            className={cn(
              "relative rounded-xl transition-all cursor-pointer",
              block.hidden && "opacity-40",
              selectedBlockId === block.id
                ? "ring-2 ring-primary/50 ring-offset-2 ring-offset-base-200"
                : "hover:ring-1 hover:ring-base-300"
            )}
          >
            <BlockRenderer block={block} isEditing={false} />
          </div>
        ))}

        {blocks.length === 0 && (
          <div className="flex items-center justify-center h-64 text-base-content/30">
            <p className="text-center">
              Click + to add your first block
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
