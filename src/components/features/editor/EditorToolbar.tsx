"use client";

import { useEditorStore } from "@/store/useEditorStore";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { publishStory, unpublishStory } from "@/services/story/actions";
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Save,
  Eye,
  SlidersHorizontal,
  Globe,
  GlobeLock,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface EditorToolbarProps {
  onSave: () => Promise<void>;
}

export function EditorToolbar({ onSave }: EditorToolbarProps) {
  const t = useTranslations("Editor");
  const router = useRouter();
  const story = useEditorStore((s) => s.story);
  const updateTitle = useEditorStore((s) => s.updateTitle);
  const isSaving = useEditorStore((s) => s.isSaving);
  const isDirty = useEditorStore((s) => s.isDirty);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const canUndo = useEditorStore((s) => s.canUndo);
  const canRedo = useEditorStore((s) => s.canRedo);
  const setStory = useEditorStore((s) => s.setStory);
  const selectBlock = useEditorStore((s) => s.selectBlock);
  const setPropertyPanelTab = useEditorStore((s) => s.setPropertyPanelTab);
  const [isPublishing, setIsPublishing] = useState(false);

  if (!story) return null;

  const handlePublish = async () => {
    setIsPublishing(true);
    // 저장 먼저
    await onSave();
    if (story.is_published) {
      const result = await unpublishStory(story.id);
      if (result.data) setStory(result.data);
    } else {
      const result = await publishStory(story.id);
      if (result.data) setStory(result.data);
    }
    setIsPublishing(false);
  };

  return (
    <div className="h-14 border-b border-base-300 bg-base-100 flex items-center px-4 gap-2 shrink-0">
      {/* Back */}
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        onClick={() => router.push("/dashboard")}
      >
        <ArrowLeft className="h-4 w-4" />
      </Button>

      {/* Title */}
      <input
        type="text"
        value={story.title}
        onChange={(e) => updateTitle(e.target.value)}
        placeholder={t("untitled")}
        className="bg-transparent border-none outline-none text-lg font-semibold flex-1 min-w-0 px-2"
      />

      {/* Save status */}
      <span className="text-xs text-base-content/40 hidden sm:block">
        {isSaving ? t("saving") : isDirty ? "" : t("saved")}
      </span>

      {/* Undo/Redo */}
      <div className="flex gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={undo}
          disabled={!canUndo()}
        >
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={redo}
          disabled={!canRedo()}
        >
          <Redo2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Save */}
      <Button
        variant="ghost"
        size="sm"
        onClick={onSave}
        disabled={isSaving || !isDirty}
        className="gap-1"
      >
        {isSaving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        <span className="hidden sm:inline">{t("save")}</span>
      </Button>

      {/* Preview */}
      <Button
        variant="ghost"
        size="sm"
        onClick={async () => {
          if (isDirty) await onSave();
          window.open(`/editor/${story.id}/preview`, "_blank");
        }}
        className="gap-1"
      >
        <Eye className="h-4 w-4" />
        <span className="hidden sm:inline">{t("preview")}</span>
      </Button>

      {/* Global Settings */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          selectBlock(null);
          setPropertyPanelTab("global");
        }}
        className="gap-1"
      >
        <SlidersHorizontal className="h-4 w-4" />
        <span className="hidden sm:inline">{t("globalSettings.title")}</span>
      </Button>

      {/* Publish */}
      <Button
        size="sm"
        onClick={handlePublish}
        disabled={isPublishing}
        className="gap-1 rounded-full"
        variant={story.is_published ? "outline" : "default"}
      >
        {isPublishing ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : story.is_published ? (
          <GlobeLock className="h-4 w-4" />
        ) : (
          <Globe className="h-4 w-4" />
        )}
        <span className="hidden sm:inline">
          {story.is_published ? t("unpublish") : t("publish")}
        </span>
      </Button>
    </div>
  );
}
