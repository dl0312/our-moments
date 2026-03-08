"use client";

import { useEditorStore } from "@/store/useEditorStore";
import { useTranslations } from "next-intl";
import { ImagePlus, X } from "lucide-react";
import type { Block, GalleryContent } from "@/types/story";
import { ImageUploader } from "../ImageUploader";

interface Props {
  block: Block;
  isEditing: boolean;
}

export function GalleryEditor({ block, isEditing }: Props) {
  const t = useTranslations("Editor.gallery");
  const updateBlock = useEditorStore((s) => s.updateBlock);
  const storyId = useEditorStore((s) => s.story?.id) || "";
  const content = block.content as GalleryContent;

  const images = content.images || [];

  const update = (patch: Partial<GalleryContent>) => {
    updateBlock(block.id, { content: { ...content, ...patch } });
  };

  const removeImage = (idx: number) => {
    update({ images: images.filter((_, i) => i !== idx) });
  };

  return (
    <div className="p-4">
      <div className="grid grid-cols-2 gap-2">
        {images.map((url, idx) => (
          <div
            key={idx}
            className="relative aspect-square rounded-lg overflow-hidden bg-base-200 group"
          >
            <img src={url} alt="" className="w-full h-full object-cover" />
            {isEditing && (
              <button
                onClick={() => removeImage(idx)}
                className="absolute top-1 right-1 btn btn-circle btn-xs bg-black/50 text-white border-none opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        ))}

        {isEditing && (
          <ImageUploader
            storyId={storyId}
            onUpload={(url) => update({ images: [...images, url] })}
            className="aspect-square rounded-lg border-2 border-dashed border-base-300 flex items-center justify-center cursor-pointer hover:bg-base-200 transition-colors"
          >
            <div className="text-center text-base-content/40">
              <ImagePlus className="h-6 w-6 mx-auto mb-1" />
              <p className="text-xs">{t("uploadImages")}</p>
            </div>
          </ImageUploader>
        )}
      </div>

      {/* Caption */}
      {isEditing ? (
        <input
          type="text"
          value={content.caption || ""}
          onChange={(e) => update({ caption: e.target.value })}
          placeholder={t("caption")}
          className="w-full text-center text-sm bg-transparent border-b border-dashed border-base-300 outline-none py-2 mt-3"
        />
      ) : (
        content.caption && (
          <p className="text-center text-sm opacity-60 mt-3">
            {content.caption}
          </p>
        )
      )}
    </div>
  );
}
