"use client";

import { useEditorStore } from "@/store/useEditorStore";
import { useTranslations } from "next-intl";
import { textStyleToCSS } from "@/lib/story/textStyle";
import type { Block, ChapterContent } from "@/types/story";

interface Props {
  block: Block;
  isEditing: boolean;
}

export function ChapterEditor({ block, isEditing }: Props) {
  const t = useTranslations("Editor.chapter");
  const updateBlock = useEditorStore((s) => s.updateBlock);
  const content = block.content as ChapterContent;
  const titleCSS = textStyleToCSS(block.style?.titleStyle);
  const bodyCSS = textStyleToCSS(block.style?.bodyStyle);

  const update = (patch: Partial<ChapterContent>) => {
    updateBlock(block.id, { content: { ...content, ...patch } });
  };

  return (
    <div className="py-12 px-6 text-center space-y-2">
      {isEditing ? (
        <>
          <input
            type="text"
            value={content.title || ""}
            onChange={(e) => update({ title: e.target.value })}
            placeholder={t("title")}
            className="w-full text-center text-3xl font-bold bg-transparent border-b border-dashed border-base-300 outline-none py-2"
            style={titleCSS}
          />
          <input
            type="text"
            value={content.subtitle || ""}
            onChange={(e) => update({ subtitle: e.target.value })}
            placeholder={t("subtitle")}
            className="w-full text-center text-lg bg-transparent border-b border-dashed border-base-300 outline-none py-1 opacity-70"
            style={bodyCSS}
          />
          <input
            type="text"
            value={content.date || ""}
            onChange={(e) => update({ date: e.target.value })}
            placeholder={t("date")}
            className="w-full text-center text-sm bg-transparent border-b border-dashed border-base-300 outline-none py-1 opacity-50"
          />
        </>
      ) : (
        <>
          <h1 className="text-3xl font-bold" style={titleCSS}>
            {content.title || t("title")}
          </h1>
          {content.subtitle && (
            <p className="text-lg opacity-70" style={bodyCSS}>{content.subtitle}</p>
          )}
          {content.date && (
            <p className="text-sm opacity-40">{content.date}</p>
          )}
        </>
      )}
    </div>
  );
}
