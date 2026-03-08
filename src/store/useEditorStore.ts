import { create } from "zustand";
import type {
  Block,
  BlockType,
  Story,
  StoryTheme,
  StoryCover,
  StoryMetadata,
} from "@/types/story";
import { createDefaultBlock } from "@/lib/story/defaults";

interface EditorState {
  // Story data
  story: Story | null;
  blocks: Block[];
  selectedBlockId: string | null;
  propertyPanelTab: "content" | "global";

  // UI state
  isDirty: boolean;
  isSaving: boolean;

  // Undo/Redo
  history: Block[][];
  historyIndex: number;

  // Actions — Story
  setStory: (story: Story) => void;
  updateTitle: (title: string) => void;
  updateTheme: (theme: StoryTheme) => void;
  updateCover: (cover: StoryCover) => void;
  updateMetadata: (metadata: StoryMetadata) => void;

  // Actions — Blocks
  setBlocks: (blocks: Block[]) => void;
  addBlock: (type: BlockType, index?: number) => void;
  updateBlock: (blockId: string, updates: Partial<Block>) => void;
  removeBlock: (blockId: string) => void;
  duplicateBlock: (blockId: string) => void;
  moveBlock: (fromIndex: number, toIndex: number) => void;
  toggleBlockHidden: (blockId: string) => void;
  selectBlock: (blockId: string | null) => void;
  setPropertyPanelTab: (tab: "content" | "global") => void;

  // Actions — Saving
  setIsSaving: (saving: boolean) => void;
  markClean: () => void;

  // Actions — Undo/Redo
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  // Reset
  reset: () => void;
}

function pushHistory(state: EditorState): Partial<EditorState> {
  const newHistory = state.history.slice(0, state.historyIndex + 1);
  newHistory.push(structuredClone(state.blocks));
  // Keep last 50 states
  if (newHistory.length > 50) newHistory.shift();
  return {
    history: newHistory,
    historyIndex: newHistory.length - 1,
    isDirty: true,
  };
}

export const useEditorStore = create<EditorState>((set, get) => ({
  story: null,
  blocks: [],
  selectedBlockId: null,
  propertyPanelTab: "content",
  isDirty: false,
  isSaving: false,
  history: [[]],
  historyIndex: 0,

  setStory: (story) =>
    set({
      story,
      blocks: story.blocks,
      isDirty: false,
      history: [structuredClone(story.blocks)],
      historyIndex: 0,
      selectedBlockId: null,
      propertyPanelTab: "content",
    }),

  updateTitle: (title) =>
    set((s) => ({
      story: s.story ? { ...s.story, title } : null,
      isDirty: true,
    })),

  updateTheme: (theme) =>
    set((s) => ({
      story: s.story ? { ...s.story, theme } : null,
      isDirty: true,
    })),

  updateCover: (cover) =>
    set((s) => ({
      story: s.story ? { ...s.story, cover } : null,
      isDirty: true,
    })),

  updateMetadata: (metadata) =>
    set((s) => ({
      story: s.story ? { ...s.story, metadata } : null,
      isDirty: true,
    })),

  setBlocks: (blocks) => set({ blocks }),

  addBlock: (type, index) =>
    set((s) => {
      const newBlock = createDefaultBlock(type);
      const blocks = [...s.blocks];
      const insertIndex = index ?? blocks.length;
      blocks.splice(insertIndex, 0, newBlock);
      return {
        blocks,
        selectedBlockId: newBlock.id,
        ...pushHistory({ ...s, blocks }),
      };
    }),

  updateBlock: (blockId, updates) =>
    set((s) => {
      const blocks = s.blocks.map((b) =>
        b.id === blockId ? { ...b, ...updates } : b
      );
      return { blocks, ...pushHistory({ ...s, blocks }) };
    }),

  removeBlock: (blockId) =>
    set((s) => {
      const blocks = s.blocks.filter((b) => b.id !== blockId);
      return {
        blocks,
        selectedBlockId:
          s.selectedBlockId === blockId ? null : s.selectedBlockId,
        ...pushHistory({ ...s, blocks }),
      };
    }),

  duplicateBlock: (blockId) =>
    set((s) => {
      const idx = s.blocks.findIndex((b) => b.id === blockId);
      if (idx === -1) return s;
      const clone: Block = {
        ...structuredClone(s.blocks[idx]),
        id: crypto.randomUUID(),
      };
      const blocks = [...s.blocks];
      blocks.splice(idx + 1, 0, clone);
      return {
        blocks,
        selectedBlockId: clone.id,
        ...pushHistory({ ...s, blocks }),
      };
    }),

  moveBlock: (fromIndex, toIndex) =>
    set((s) => {
      const blocks = [...s.blocks];
      const [moved] = blocks.splice(fromIndex, 1);
      blocks.splice(toIndex, 0, moved);
      return { blocks, ...pushHistory({ ...s, blocks }) };
    }),

  toggleBlockHidden: (blockId) =>
    set((s) => {
      const blocks = s.blocks.map((b) =>
        b.id === blockId ? { ...b, hidden: !b.hidden } : b
      );
      return { blocks, ...pushHistory({ ...s, blocks }) };
    }),

  selectBlock: (blockId) => set({ selectedBlockId: blockId }),
  setPropertyPanelTab: (propertyPanelTab) => set({ propertyPanelTab }),

  setIsSaving: (isSaving) => set({ isSaving }),
  markClean: () => set({ isDirty: false }),

  undo: () =>
    set((s) => {
      if (s.historyIndex <= 0) return s;
      const newIndex = s.historyIndex - 1;
      return {
        blocks: structuredClone(s.history[newIndex]),
        historyIndex: newIndex,
        isDirty: true,
      };
    }),

  redo: () =>
    set((s) => {
      if (s.historyIndex >= s.history.length - 1) return s;
      const newIndex = s.historyIndex + 1;
      return {
        blocks: structuredClone(s.history[newIndex]),
        historyIndex: newIndex,
        isDirty: true,
      };
    }),

  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,

  reset: () =>
    set({
      story: null,
      blocks: [],
      selectedBlockId: null,
      propertyPanelTab: "content",
      isDirty: false,
      isSaving: false,
      history: [[]],
      historyIndex: 0,
    }),
}));
