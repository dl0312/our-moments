"use client";

import { useState } from "react";
import { useEditorStore } from "@/store/useEditorStore";
import { useTranslations } from "next-intl";
import type { Block, RingboxContent } from "@/types/story";

interface Props {
  block: Block;
  isEditing: boolean;
}

export function RingboxEditor({ block, isEditing }: Props) {
  const t = useTranslations("Editor.ringbox");
  const updateBlock = useEditorStore((s) => s.updateBlock);
  const content = block.content as RingboxContent;
  const [open, setOpen] = useState(false);

  const boxColor = content.boxColor || "#85D1D0";

  const update = (patch: Partial<RingboxContent>) => {
    updateBlock(block.id, { content: { ...content, ...patch } });
  };

  const darken = (hex: string, amount: number) => {
    const num = parseInt(hex.replace("#", ""), 16);
    const r = Math.max(0, (num >> 16) - amount);
    const g = Math.max(0, ((num >> 8) & 0x00ff) - amount);
    const b = Math.max(0, (num & 0x0000ff) - amount);
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
  };

  const borderColor = darken(boxColor, 60);
  const innerDark = darken(boxColor, 100);

  return (
    <div className="flex flex-col items-center py-8">
      {/* Mini ring box preview */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="cursor-pointer focus:outline-none"
        aria-label={open ? "Close ring box" : "Open ring box"}
      >
        <div className="relative" style={{ transform: "scale(0.75)" }}>
          {/* Lid */}
          <div
            style={{
              transition: "all 0.6s ease",
              width: "15rem",
              height: open ? "0rem" : "8rem",
              backgroundColor: open ? innerDark : boxColor,
              borderTopLeftRadius: "0.5rem",
              borderTopRightRadius: "0.5rem",
              borderBottom: open ? "none" : `2px solid ${borderColor}80`,
              overflow: "hidden",
            }}
          />
          {/* Lid inner */}
          <div
            style={{
              transition: "all 1s ease",
              width: "15rem",
              height: open ? "10rem" : "0rem",
              marginTop: open ? "-1rem" : "0rem",
              borderRadius: open ? "1.5rem" : "0rem",
              backgroundColor: innerDark,
              overflow: "hidden",
            }}
          />
          {/* Bottom section */}
          <div className="relative">
            {/* Ring */}
            <div
              style={{
                transition: "all 1s ease",
                position: "absolute",
                zIndex: 45,
                left: "50%",
                transform: "translateX(-50%)",
                top: open ? "-3rem" : "-0.5rem",
                width: "3.5rem",
                height: "3.5rem",
                border: `4px solid ${open ? "rgba(218,218,218,0.47)" : "transparent"}`,
                borderRadius: "100%",
              }}
            >
              {/* Diamond */}
              <div
                style={{
                  transition: "all 1s ease",
                  opacity: open ? 1 : 0,
                  position: "absolute",
                  left: "50%",
                  transform: "translateX(-50%)",
                  top: "-1.2rem",
                  borderStyle: "solid",
                  borderColor: "transparent transparent #D0F2FD transparent",
                  borderWidth: "0 4px 4px 4px",
                  height: 0,
                  width: "8px",
                  boxSizing: "content-box" as const,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: "4px",
                    left: "-4px",
                    width: 0,
                    height: 0,
                    borderStyle: "solid",
                    borderColor: "#C3E7F5 transparent transparent transparent",
                    borderWidth: "11px 10px 0 10px",
                  }}
                />
              </div>
            </div>
            <div
              style={{
                width: "15rem",
                height: "4rem",
                backgroundColor: boxColor,
                borderBottomLeftRadius: "0.75rem",
                borderBottomRightRadius: "0.75rem",
                borderBottom: `2px solid ${borderColor}`,
              }}
            />
          </div>
        </div>
      </button>

      <p className="text-xs text-base-content/40 mt-2">
        {t("clickToToggle")}
      </p>

      {/* Message preview */}
      {content.message && (
        <p className="mt-4 text-lg font-semibold text-center opacity-80">
          {content.message}
        </p>
      )}

      {/* Editing fields */}
      {isEditing && (
        <div className="mt-4 w-full max-w-xs space-y-3">
          <input
            type="text"
            value={content.message || ""}
            onChange={(e) => update({ message: e.target.value })}
            placeholder={t("messagePlaceholder")}
            className="input input-sm input-bordered w-full text-center"
          />
        </div>
      )}
    </div>
  );
}
