import type { StoryTheme } from "@/types/story";

const DEFAULT_FONT_STACK =
  "Pretendard, var(--font-noto-sans-kr), 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";

export const PRESET_THEMES: StoryTheme[] = [
  {
    name: "Soft Daylight",
    palette: {
      background: "#F8FAFC",
      surface: "transparent",
      cover: "#EEF2FF",
      text: "#1F2937",
      accent: "#6366F1",
    },
    typography: { titleFont: DEFAULT_FONT_STACK, bodyFont: DEFAULT_FONT_STACK },
  },
  {
    name: "Midnight Romance",
    palette: {
      background: "#1A1A2E",
      surface: "#16213E",
      text: "#EAEAEA",
      accent: "#E94560",
    },
    typography: { titleFont: DEFAULT_FONT_STACK, bodyFont: DEFAULT_FONT_STACK },
  },
  {
    name: "Soft Blossom",
    palette: {
      background: "#FFF0F5",
      surface: "#FFFFFF",
      text: "#4A2040",
      accent: "#D4749A",
    },
    typography: { titleFont: DEFAULT_FONT_STACK, bodyFont: DEFAULT_FONT_STACK },
  },
  {
    name: "Ocean Breeze",
    palette: {
      background: "#F0F8FF",
      surface: "#FFFFFF",
      text: "#1B3A4B",
      accent: "#4A90D9",
    },
    typography: { titleFont: DEFAULT_FONT_STACK, bodyFont: DEFAULT_FONT_STACK },
  },
  {
    name: "Classic Mono",
    palette: {
      background: "#FAFAFA",
      surface: "#FFFFFF",
      text: "#1A1A1A",
      accent: "#333333",
    },
    typography: { titleFont: DEFAULT_FONT_STACK, bodyFont: DEFAULT_FONT_STACK },
  },
  {
    name: "Forest Green",
    palette: {
      background: "#F5F9F0",
      surface: "#FFFFFF",
      text: "#2D3B2D",
      accent: "#5B8A5B",
    },
    typography: { titleFont: DEFAULT_FONT_STACK, bodyFont: DEFAULT_FONT_STACK },
  },
];

export function getDefaultTheme(): StoryTheme {
  return PRESET_THEMES[0];
}

export function findThemeByName(name: string): StoryTheme | undefined {
  return PRESET_THEMES.find((t) => t.name === name);
}
