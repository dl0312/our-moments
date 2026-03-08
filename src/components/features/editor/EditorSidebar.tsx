"use client";

import { useEditorStore } from "@/store/useEditorStore";
import { useTranslations } from "next-intl";
import { BlockAddMenu } from "./BlockAddMenu";
import { cn } from "@/lib/utils";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  Eye,
  EyeOff,
  Trash2,
  Copy,
  Camera,
  MessageCircle,
  Mail,
  Image as ImageIcon,
  BookOpen,
  Clapperboard,
  CalendarDays,
  FileText,
  MapPin,
  Mic,
  Hash,
  Music2,
  Gem,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Block, BlockType } from "@/types/story";

const BLOCK_ICONS: Record<BlockType, LucideIcon> = {
  polaroid: Camera,
  messenger: MessageCircle,
  message: Mail,
  gallery: ImageIcon,
  chapter: BookOpen,
  ending: Clapperboard,
  timeline: CalendarDays,
  letter: FileText,
  map: MapPin,
  voice: Mic,
  count: Hash,
  playlist: Music2,
  ringbox: Gem,
};

export function EditorSidebar() {
  const t = useTranslations("Editor");
  const blocks = useEditorStore((s) => s.blocks);
  const selectedBlockId = useEditorStore((s) => s.selectedBlockId);
  const selectBlock = useEditorStore((s) => s.selectBlock);
  const moveBlock = useEditorStore((s) => s.moveBlock);
  const removeBlock = useEditorStore((s) => s.removeBlock);
  const duplicateBlock = useEditorStore((s) => s.duplicateBlock);
  const toggleBlockHidden = useEditorStore((s) => s.toggleBlockHidden);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const fromIdx = blocks.findIndex((b) => b.id === active.id);
    const toIdx = blocks.findIndex((b) => b.id === over.id);
    if (fromIdx !== -1 && toIdx !== -1) {
      moveBlock(fromIdx, toIdx);
    }
  };

  return (
    <aside className="w-72 border-r border-base-300 bg-base-100 flex flex-col shrink-0 hidden md:flex">
      <div className="p-3 border-b border-base-300 flex items-center justify-between">
        <h2 className="font-semibold text-sm">{t("blocks")}</h2>
        <BlockAddMenu />
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={blocks.map((b) => b.id)}
            strategy={verticalListSortingStrategy}
          >
            {blocks.map((block) => (
              <SortableBlockItem
                key={block.id}
                block={block}
                isSelected={block.id === selectedBlockId}
                onSelect={() => selectBlock(block.id)}
                onRemove={() => removeBlock(block.id)}
                onDuplicate={() => duplicateBlock(block.id)}
                onToggleHidden={() => toggleBlockHidden(block.id)}
                blockLabel={t(`blockTypes.${block.type}`)}
              />
            ))}
          </SortableContext>
        </DndContext>

        {blocks.length === 0 && (
          <div className="text-center py-8 text-base-content/40 text-sm">
            {t("addBlock")}
          </div>
        )}
      </div>
    </aside>
  );
}

function SortableBlockItem({
  block,
  isSelected,
  onSelect,
  onRemove,
  onDuplicate,
  onToggleHidden,
  blockLabel,
}: {
  block: Block;
  isSelected: boolean;
  onSelect: () => void;
  onRemove: () => void;
  onDuplicate: () => void;
  onToggleHidden: () => void;
  blockLabel: string;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  const BlockIcon = BLOCK_ICONS[block.type];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-all text-sm",
        isSelected
          ? "bg-primary/10 border border-primary/30"
          : "hover:bg-base-200 border border-transparent",
        block.hidden && "opacity-50",
        isDragging && "z-50 shadow-lg bg-base-100"
      )}
      onClick={onSelect}
    >
      <button
        className="cursor-grab active:cursor-grabbing text-base-content/30 hover:text-base-content/60"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <span className="text-base-content/70">
        <BlockIcon className="h-4 w-4" />
      </span>
      <span className="flex-1 truncate font-medium">{blockLabel}</span>

      {/* Actions (hover) */}
      <div className="hidden group-hover:flex items-center gap-0.5">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleHidden();
          }}
          className="btn btn-ghost btn-xs btn-square"
          title={block.hidden ? "Show" : "Hide"}
        >
          {block.hidden ? (
            <EyeOff className="h-3 w-3" />
          ) : (
            <Eye className="h-3 w-3" />
          )}
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDuplicate();
          }}
          className="btn btn-ghost btn-xs btn-square"
        >
          <Copy className="h-3 w-3" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="btn btn-ghost btn-xs btn-square text-error"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
