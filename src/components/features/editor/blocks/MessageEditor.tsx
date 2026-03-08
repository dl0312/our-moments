"use client";

import { useEditorStore } from "@/store/useEditorStore";
import { useTranslations } from "next-intl";
import { textStyleToCSS } from "@/lib/story/textStyle";
import type { Block, MessageContent } from "@/types/story";

interface Props {
  block: Block;
  isEditing: boolean;
}

export function MessageEditor({ block, isEditing }: Props) {
  const t = useTranslations("Editor.message");
  const updateBlock = useEditorStore((s) => s.updateBlock);
  const content = block.content as MessageContent;
  const titleCSS = textStyleToCSS(block.style?.titleStyle);
  const bodyCSS = textStyleToCSS(block.style?.bodyStyle);

  const update = (patch: Partial<MessageContent>) => {
    updateBlock(block.id, { content: { ...content, ...patch } });
  };

  return (
    <div className="p-6 text-center space-y-3">
      {isEditing ? (
        <>
          <input
            type="text"
            value={content.headline || ""}
            onChange={(e) => update({ headline: e.target.value })}
            placeholder={t("headline")}
            className="w-full text-center text-2xl font-bold bg-transparent border-b border-dashed border-base-300 outline-none py-2"
            style={titleCSS}
          />
          <textarea
            value={content.body || ""}
            onChange={(e) => update({ body: e.target.value })}
            placeholder={t("body")}
            className="w-full text-center bg-transparent border-b border-dashed border-base-300 outline-none py-2 resize-none min-h-[80px] leading-relaxed"
            rows={3}
            style={bodyCSS}
          />
        </>
      ) : (
        <>
          <h2 className="text-2xl font-bold" style={titleCSS}>
            {content.headline || t("headline")}
          </h2>
          <p className="leading-relaxed whitespace-pre-wrap opacity-80" style={bodyCSS}>
            {content.body || t("body")}
          </p>
        </>
      )}
    </div>
  );
}
