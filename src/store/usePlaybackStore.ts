import { create } from "zustand";
import type { DevicePreset } from "@/types/story";

type PlaybackMode = "scroll" | "autoplay" | "presentation";

interface PlaybackState {
  currentBlockIndex: number;
  isPlaying: boolean;
  progress: number; // 0-1
  mode: PlaybackMode;
  devicePreset: DevicePreset;

  setCurrentBlockIndex: (index: number) => void;
  setIsPlaying: (playing: boolean) => void;
  setProgress: (progress: number) => void;
  setMode: (mode: PlaybackMode) => void;
  setDevicePreset: (preset: DevicePreset) => void;
  nextBlock: (totalBlocks: number) => void;
  prevBlock: () => void;
  reset: () => void;
}

export const usePlaybackStore = create<PlaybackState>((set) => ({
  currentBlockIndex: 0,
  isPlaying: false,
  progress: 0,
  mode: "scroll",
  devicePreset: "auto",

  setCurrentBlockIndex: (index) => set({ currentBlockIndex: index }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setProgress: (progress) => set({ progress }),
  setMode: (mode) => set({ mode }),
  setDevicePreset: (devicePreset) => set({ devicePreset }),

  nextBlock: (totalBlocks) =>
    set((s) => ({
      currentBlockIndex: Math.min(s.currentBlockIndex + 1, totalBlocks - 1),
    })),

  prevBlock: () =>
    set((s) => ({
      currentBlockIndex: Math.max(s.currentBlockIndex - 1, 0),
    })),

  reset: () =>
    set({
      currentBlockIndex: 0,
      isPlaying: false,
      progress: 0,
      mode: "scroll",
      devicePreset: "auto",
    }),
}));
