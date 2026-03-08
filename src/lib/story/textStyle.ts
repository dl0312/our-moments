import type { TextStyle, FontSize, FontWeight } from "@/types/story";

const FONT_SIZE_MAP: Record<FontSize, string> = {
  xs: "0.75rem",
  sm: "0.875rem",
  base: "1rem",
  lg: "1.125rem",
  xl: "1.25rem",
  "2xl": "1.5rem",
  "3xl": "1.875rem",
  "4xl": "2.25rem",
};

const FONT_WEIGHT_MAP: Record<FontWeight, number> = {
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
};

export function textStyleToCSS(style?: TextStyle): React.CSSProperties {
  if (!style) return {};
  return {
    fontSize: style.fontSize ? FONT_SIZE_MAP[style.fontSize] : undefined,
    fontWeight: style.fontWeight ? FONT_WEIGHT_MAP[style.fontWeight] : undefined,
    fontStyle: style.italic ? "italic" : undefined,
  };
}
