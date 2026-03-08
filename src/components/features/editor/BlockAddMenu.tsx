"use client";

import { useEditorStore } from "@/store/useEditorStore";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { MVP_BLOCK_TYPES, type BlockType } from "@/types/story";
import { useState, useRef, useEffect } from "react";

const BLOCK_ICONS: Record<BlockType, string> = {
  polaroid: "📸",
  messenger: "💬",
  message: "✉️",
  gallery: "🖼️",
  chapter: "📖",
  ending: "🎬",
  timeline: "📅",
  letter: "📝",
  map: "📍",
  voice: "🎤",
  count: "🔢",
  playlist: "🎵",
  ringbox: "💍",
};

export function BlockAddMenu() {
  const t = useTranslations("Editor");
  const addBlock = useEditorStore((s) => s.addBlock);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="btn btn-ghost btn-sm btn-square"
      >
        <Plus className="h-4 w-4" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 z-50 w-48 bg-base-100 border border-base-300 rounded-xl shadow-xl p-1">
          {MVP_BLOCK_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => {
                addBlock(type);
                setOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-base-200 transition-colors"
            >
              <span>{BLOCK_ICONS[type]}</span>
              <span>{t(`blockTypes.${type}`)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
