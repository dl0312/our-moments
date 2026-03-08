"use client";

import { useEffect, useCallback, useRef } from "react";
import { useEditorStore } from "@/store/useEditorStore";
import { updateStory } from "@/services/story/actions";
import { EditorToolbar } from "./EditorToolbar";
import { EditorSidebar } from "./EditorSidebar";
import { EditorCanvas } from "./EditorCanvas";
import { BlockPropertyPanel } from "./BlockPropertyPanel";
import type { Story } from "@/types/story";

interface EditorShellProps {
  initialStory: Story;
}

export function EditorShell({ initialStory }: EditorShellProps) {
  const setStory = useEditorStore((s) => s.setStory);
  const story = useEditorStore((s) => s.story);
  const blocks = useEditorStore((s) => s.blocks);
  const isDirty = useEditorStore((s) => s.isDirty);
  const setIsSaving = useEditorStore((s) => s.setIsSaving);
  const markClean = useEditorStore((s) => s.markClean);
  const reset = useEditorStore((s) => s.reset);

  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // 초기화
  useEffect(() => {
    setStory(initialStory);
    return () => reset();
  }, [initialStory, setStory, reset]);

  // 자동저장 (2초 debounce)
  const save = useCallback(async () => {
    if (!story) return;
    setIsSaving(true);
    await updateStory(story.id, {
      title: story.title,
      theme: story.theme,
      cover: story.cover,
      blocks,
      metadata: story.metadata,
    });
    markClean();
    setIsSaving(false);
  }, [story, blocks, setIsSaving, markClean]);

  useEffect(() => {
    if (!isDirty) return;
    clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(save, 2000);
    return () => clearTimeout(saveTimeoutRef.current);
  }, [isDirty, save]);

  // 페이지 떠날 때 저장
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden" && isDirty) {
        save();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [isDirty, save]);

  // 키보드 단축키
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          useEditorStore.getState().redo();
        } else {
          useEditorStore.getState().undo();
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [save]);

  if (!story) return null;

  return (
    <div className="flex flex-col h-screen bg-base-200">
      <EditorToolbar onSave={save} />
      <div className="flex flex-1 overflow-hidden">
        <EditorSidebar />
        <EditorCanvas />
        <BlockPropertyPanel />
      </div>
    </div>
  );
}
