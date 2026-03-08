"use client";

import type { Block } from "@/types/story";
import { PolaroidEditor } from "./blocks/PolaroidEditor";
import { MessengerEditor } from "./blocks/MessengerEditor";
import { MessageEditor } from "./blocks/MessageEditor";
import { GalleryEditor } from "./blocks/GalleryEditor";
import { ChapterEditor } from "./blocks/ChapterEditor";
import { EndingEditor } from "./blocks/EndingEditor";
import { RingboxEditor } from "./blocks/RingboxEditor";

interface BlockRendererProps {
  block: Block;
  isEditing: boolean;
}

export function BlockRenderer({ block, isEditing }: BlockRendererProps) {
  switch (block.type) {
    case "polaroid":
      return <PolaroidEditor block={block} isEditing={isEditing} />;
    case "messenger":
      return <MessengerEditor block={block} isEditing={isEditing} />;
    case "message":
      return <MessageEditor block={block} isEditing={isEditing} />;
    case "gallery":
      return <GalleryEditor block={block} isEditing={isEditing} />;
    case "chapter":
      return <ChapterEditor block={block} isEditing={isEditing} />;
    case "ending":
      return <EndingEditor block={block} isEditing={isEditing} />;
    case "ringbox":
      return <RingboxEditor block={block} isEditing={isEditing} />;
    default:
      return (
        <div className="p-4 border border-dashed border-base-300 rounded-xl text-center text-sm text-base-content/50">
          {block.type} block (coming soon)
        </div>
      );
  }
}
