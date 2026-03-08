"use client";

import { useEditorStore } from "@/store/useEditorStore";
import { useTranslations } from "next-intl";
import { ImagePlus } from "lucide-react";
import { textStyleToCSS } from "@/lib/story/textStyle";
import type { Block, PolaroidContent } from "@/types/story";
import { ImageUploader } from "../ImageUploader";

interface Props {
  block: Block;
  isEditing: boolean;
}

export function PolaroidEditor({ block, isEditing }: Props) {
  const t = useTranslations("Editor.polaroid");
  const updateBlock = useEditorStore((s) => s.updateBlock);
  const content = block.content as PolaroidContent;
  const bodyCSS = textStyleToCSS(block.style?.bodyStyle);

  const update = (patch: Partial<PolaroidContent>) => {
    updateBlock(block.id, { content: { ...content, ...patch } });
  };

  return (
    <div className="flex justify-center p-6">
      <div className="relative group">
        {/* Polaroid frame */}
        <div
          className="relative transform rotate-[1.5deg] group-hover:rotate-0 transition-transform duration-500 ease-out"
          style={{
            background: "linear-gradient(165deg, #fefefe 0%, #f8f6f1 40%, #f5f2eb 100%)",
            padding: "12px 12px 52px 12px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.12), 0 1px 4px rgba(0,0,0,0.08), inset 0 0 40px rgba(0,0,0,0.02)",
            width: "280px",
          }}
        >
          {/* Subtle paper texture overlay */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.03]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            }}
          />

          {/* Image area */}
          {content.imageUrl ? (
            <div className="relative aspect-square overflow-hidden bg-gray-100">
              <img
                src={content.imageUrl}
                alt={content.caption || ""}
                className="w-full h-full object-cover"
                style={{
                  filter: "blur(0.3px) saturate(0.7) contrast(1.13) brightness(1.13)",
                }}
              />
              {/* Film grain + vignette + sepia tint overlay */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundImage: [
                    "radial-gradient(ellipse, transparent, rgba(0,0,0,0.45))",
                    "linear-gradient(0deg, rgba(153,119,34,0.15), rgba(153,119,34,0.15))",
                  ].join(", "),
                }}
              />
              {/* Film grain texture */}
              <div
                className="absolute inset-0 pointer-events-none opacity-[0.08] mix-blend-overlay"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")`,
                  backgroundSize: "150px 150px",
                }}
              />
              {/* Date stamp */}
              {content.date && (
                <span
                  className="absolute bottom-2 right-3 z-10"
                  style={{
                    fontFamily: "'DS-Digital', 'Courier New', 'Consolas', monospace",
                    fontSize: "13px",
                    color: "#ff6e2a",
                    textShadow: "0 0 6px rgba(255,110,42,0.5)",
                    letterSpacing: "2px",
                    fontWeight: 700,
                  }}
                >
                  {formatDateStamp(content.date)}
                </span>
              )}
              {isEditing && (
                <ImageUploader
                  storyId={useEditorStore.getState().story?.id || ""}
                  onUpload={(url) => update({ imageUrl: url })}
                  className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                />
              )}
            </div>
          ) : (
            <div className="aspect-square bg-gray-100 flex items-center justify-center">
              {isEditing ? (
                <ImageUploader
                  storyId={useEditorStore.getState().story?.id || ""}
                  onUpload={(url) => update({ imageUrl: url })}
                  className="w-full h-full flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
                >
                  <div className="text-center text-gray-400">
                    <ImagePlus className="h-8 w-8 mx-auto mb-2" />
                    <p className="text-sm">{t("uploadImage")}</p>
                  </div>
                </ImageUploader>
              ) : (
                <ImagePlus className="h-8 w-8 text-gray-300" />
              )}
            </div>
          )}

          {/* Caption area */}
          <div className="mt-3 text-center relative z-10 px-1">
            {isEditing ? (
              <>
                <input
                  type="text"
                  value={content.caption || ""}
                  onChange={(e) => update({ caption: e.target.value })}
                  placeholder={t("caption")}
                  className="w-full text-center text-base bg-transparent border-b border-dashed border-gray-300 outline-none py-1"
                  style={{
                    fontFamily: "var(--font-nanum-pen), 'Georgia', serif",
                    fontSize: bodyCSS.fontSize || "18px",
                    color: "#4a4540",
                    ...bodyCSS,
                  }}
                />
                <input
                  type="text"
                  value={content.date || ""}
                  onChange={(e) => update({ date: e.target.value })}
                  placeholder={t("date")}
                  className="w-full text-center text-[11px] bg-transparent border-b border-dashed border-gray-300 outline-none py-1 mt-1"
                  style={{
                    fontFamily: "'Courier New', monospace",
                    color: "#9a9590",
                  }}
                />
              </>
            ) : (
              content.caption && (
                <p
                  className="text-base"
                  style={{
                    fontFamily: "var(--font-nanum-pen), 'Georgia', serif",
                    fontSize: bodyCSS.fontSize || "18px",
                    color: "#4a4540",
                    ...bodyCSS,
                  }}
                >
                  {content.caption}
                </p>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Converts various date formats to film-camera stamp style: '24 04 03 */
function formatDateStamp(date: string): string {
  // Try parsing as Date
  const d = new Date(date);
  if (!isNaN(d.getTime())) {
    const yy = String(d.getFullYear()).slice(2);
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `'${yy} ${mm} ${dd}`;
  }
  // Fallback: return as-is
  return date;
}
