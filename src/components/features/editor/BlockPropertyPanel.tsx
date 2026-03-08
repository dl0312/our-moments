"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useEditorStore } from "@/store/useEditorStore";
import { useTranslations } from "next-intl";
import { X, Plus, Trash2, ImagePlus, Italic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { ImageUploader } from "./ImageUploader";
import { cn } from "@/lib/utils";
import type {
  Block,
  BlockStyle,
  TextStyle,
  FontSize,
  FontWeight,
  PolaroidContent,
  MessengerContent,
  MessengerMessage,
  MessageContent,
  GalleryContent,
  ChapterContent,
  EndingContent,
  RingboxContent,
  StoryCover,
  StoryMetadata,
  StoryTheme,
} from "@/types/story";

export function BlockPropertyPanel() {
  const t = useTranslations("Editor");
  const story = useEditorStore((s) => s.story);
  const selectedBlockId = useEditorStore((s) => s.selectedBlockId);
  const blocks = useEditorStore((s) => s.blocks);
  const selectBlock = useEditorStore((s) => s.selectBlock);
  const activeTab = useEditorStore((s) => s.propertyPanelTab);
  const setPropertyPanelTab = useEditorStore((s) => s.setPropertyPanelTab);
  const [sheetDragY, setSheetDragY] = useState(0);
  const [isSheetDragging, setIsSheetDragging] = useState(false);
  const dragStartYRef = useRef<number | null>(null);
  const dragPointerIdRef = useRef<number | null>(null);
  const sheetDragYRef = useRef(0);

  const isCover = selectedBlockId === "cover";
  const block = isCover ? null : blocks.find((b) => b.id === selectedBlockId);
  const hasSelection = isCover || Boolean(block);
  const visibleTab = !hasSelection && activeTab === "content" ? "global" : activeTab;

  const closePanel = () => {
    selectBlock(null);
    setPropertyPanelTab("content");
    setSheetDragY(0);
    sheetDragYRef.current = 0;
    setIsSheetDragging(false);
    dragStartYRef.current = null;
    dragPointerIdRef.current = null;
  };

  if (!story) return null;

  const blockTypeLabel: Record<string, string> = {
    polaroid: "Polaroid",
    messenger: "Messenger",
    message: "Message",
    gallery: "Gallery",
    chapter: "Chapter",
    ending: "Ending",
    ringbox: "Ring Box",
  };

  const panelTitle =
    visibleTab === "global"
      ? t("globalSettings.title")
      : isCover
        ? "Cover"
        : blockTypeLabel[block!.type] || block!.type;

  const handleSheetPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    // Enable drag-to-close on both mouse and touch devices.
    dragStartYRef.current = e.clientY;
    dragPointerIdRef.current = e.pointerId;
    sheetDragYRef.current = 0;
    setSheetDragY(0);
    setIsSheetDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleSheetPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (
      dragStartYRef.current == null ||
      dragPointerIdRef.current == null ||
      e.pointerId !== dragPointerIdRef.current
    ) {
      return;
    }
    const delta = e.clientY - dragStartYRef.current;
    const nextY = Math.max(0, Math.min(delta, 240));
    sheetDragYRef.current = nextY;
    setSheetDragY(nextY);
    if (nextY > 0) {
      e.preventDefault();
    }
  };

  const handleSheetPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragPointerIdRef.current !== e.pointerId) return;
    const shouldClose = sheetDragYRef.current > 110;
    setIsSheetDragging(false);
    dragStartYRef.current = null;
    dragPointerIdRef.current = null;
    if (shouldClose) {
      selectBlock(null);
      setSheetDragY(0);
      sheetDragYRef.current = 0;
      return;
    }
    setSheetDragY(0);
    sheetDragYRef.current = 0;
  };

  const panelBody = (
    <>
      <div className="px-4 py-3 border-b border-base-300">
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-base-200 p-1">
          <button
            type="button"
            onClick={() => setPropertyPanelTab("content")}
            disabled={!hasSelection}
            className={cn(
              "h-8 rounded-md text-xs font-medium transition-colors cursor-pointer",
              visibleTab === "content"
                ? "bg-base-100 shadow-sm text-base-content"
                : "text-base-content/60",
              !hasSelection && "cursor-not-allowed opacity-50"
            )}
          >
            {t("contentSettings")}
          </button>
          <button
            type="button"
            onClick={() => setPropertyPanelTab("global")}
            className={cn(
              "h-8 rounded-md text-xs font-medium transition-colors cursor-pointer",
              visibleTab === "global"
                ? "bg-base-100 shadow-sm text-base-content"
                : "text-base-content/60"
            )}
          >
            {t("globalSettings.title")}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {visibleTab === "global" ? (
          <GlobalSettingsForm />
        ) : hasSelection ? (
          isCover ? <CoverForm /> : <BlockForm block={block!} />
        ) : (
          <p className="text-sm text-base-content/50 text-center py-8">
            {t("globalSettings.selectBlockHint")}
          </p>
        )}
      </div>
    </>
  );

  return (
    <>
      <aside className="w-80 border-l border-base-300 bg-base-100 flex-col shrink-0 hidden lg:flex">
        {/* Header */}
        <div className="h-12 flex items-center justify-between px-4 border-b border-base-300 shrink-0">
          <span className="text-sm font-semibold">{panelTitle}</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={closePanel}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        {panelBody}
      </aside>

      <Sheet
        open={hasSelection || activeTab === "global"}
        onOpenChange={(open) => !open && closePanel()}
      >
        <SheetContent
          side="bottom"
          className="h-[78vh] p-0 lg:hidden rounded-t-2xl border-t border-base-300"
          style={{
            transform: `translateY(${sheetDragY}px)`,
            transition: isSheetDragging ? "none" : "transform 0.2s ease-out",
          }}
        >
          <SheetTitle className="sr-only">{panelTitle}</SheetTitle>
          <div
            className="h-12 flex items-center px-4 border-b border-base-300 shrink-0 relative"
            style={{ touchAction: "none" }}
            onPointerDown={handleSheetPointerDown}
            onPointerMove={handleSheetPointerMove}
            onPointerUp={handleSheetPointerUp}
            onPointerCancel={handleSheetPointerUp}
          >
            <div className="absolute top-1 left-1/2 -translate-x-1/2 h-1.5 w-10 rounded-full bg-base-content/20 cursor-grab active:cursor-grabbing" />
            <span className="block text-sm font-semibold">{panelTitle}</span>
          </div>
          {panelBody}
        </SheetContent>
      </Sheet>
    </>
  );
}

function BlockForm({ block }: { block: Block }) {
  switch (block.type) {
    case "polaroid":
      return <PolaroidForm block={block} />;
    case "messenger":
      return <MessengerForm block={block} />;
    case "message":
      return <MessageForm block={block} />;
    case "gallery":
      return <GalleryForm block={block} />;
    case "chapter":
      return <ChapterForm block={block} />;
    case "ending":
      return <EndingForm block={block} />;
    case "ringbox":
      return <RingboxForm block={block} />;
    default:
      return (
        <p className="text-sm text-base-content/50 text-center py-8">
          This block type doesn&apos;t have properties yet.
        </p>
      );
  }
}

/* ─── Cover ─── */

function CoverForm() {
  const story = useEditorStore((s) => s.story);
  const updateCover = useEditorStore((s) => s.updateCover);
  const storyId = story?.id || "";
  const cover = (story?.cover || {}) as StoryCover;

  const update = (patch: Partial<StoryCover>) => {
    updateCover({ ...cover, ...patch });
  };

  return (
    <>
      <Field label="Cover Image">
        {cover.imageUrl ? (
          <div className="space-y-2">
            <img
              src={cover.imageUrl}
              alt=""
              className="w-full aspect-video object-cover rounded-lg"
            />
            <div className="flex gap-2">
              <ImageUploader
                storyId={storyId}
                onUpload={(url) => update({ imageUrl: url })}
                className="btn btn-sm btn-ghost flex-1 gap-1"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                Change
              </ImageUploader>
              <Button
                variant="ghost"
                size="sm"
                className="text-error hover:text-error"
                onClick={() => update({ imageUrl: "" })}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ) : (
          <ImageUploader
            storyId={storyId}
            onUpload={(url) => update({ imageUrl: url })}
            className="btn btn-sm btn-outline btn-block gap-1"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            Add cover image
          </ImageUploader>
        )}
      </Field>
      <Field label="Headline">
        <TextInput
          value={cover.headline || ""}
          onChange={(v) => update({ headline: v })}
          placeholder="Enter headline"
        />
      </Field>
      <Field label="Subheadline">
        <TextInput
          value={cover.subheadline || ""}
          onChange={(v) => update({ subheadline: v })}
          placeholder="Enter subheadline"
        />
      </Field>
    </>
  );
}

const PRETENDARD_FONT =
  "Pretendard, var(--font-noto-sans-kr), 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
const LIGHT_DEFAULT_PALETTE = {
  background: "#F8FAFC",
  surface: "transparent",
  cover: "#EEF2FF",
  text: "#1F2937",
  accent: "#6366F1",
} as const;

const FONT_OPTIONS = [
  { value: PRETENDARD_FONT, label: "Pretendard (기본)" },
  { value: "var(--font-noto-sans-kr), 'Noto Sans KR', sans-serif", label: "Noto Sans KR" },
  { value: "var(--font-nanum-gothic), 'Nanum Gothic', sans-serif", label: "Nanum Gothic" },
  { value: "var(--font-noto-serif-kr), 'Noto Serif KR', serif", label: "Noto Serif KR" },
  { value: "var(--font-nanum-pen), 'Nanum Pen Script', cursive", label: "Nanum Pen Script" },
  { value: "var(--font-gaegu), 'Gaegu', cursive", label: "Gaegu" },
  { value: "var(--font-geist-mono), monospace", label: "Geist Mono" },
] as const;

function GlobalSettingsForm() {
  const t = useTranslations("Editor.globalSettings");
  const story = useEditorStore((s) => s.story);
  const updateTheme = useEditorStore((s) => s.updateTheme);
  const updateMetadata = useEditorStore((s) => s.updateMetadata);

  if (!story) return null;

  const storyId = story.id;
  const theme = (story.theme || { name: "Custom" }) as StoryTheme;
  const palette = theme.palette || {};
  const typography = theme.typography || {};
  const metadata = (story.metadata || {}) as StoryMetadata;
  const sharePreview = metadata.sharePreview || {};

  const patchTheme = (patch: Partial<StoryTheme>) => {
    updateTheme({
      ...theme,
      name: theme.name || "Custom",
      palette: {
        ...palette,
        ...(patch.palette || {}),
      },
      typography: {
        ...typography,
        ...(patch.typography || {}),
      },
      ...patch,
    });
  };

  const patchMetadata = (patch: Partial<StoryMetadata>) => {
    updateMetadata({
      ...metadata,
      ...patch,
    });
  };

  const patchSharePreview = (patch: Partial<NonNullable<StoryMetadata["sharePreview"]>>) => {
    patchMetadata({
      sharePreview: {
        ...sharePreview,
        ...patch,
      },
    });
  };

  return (
    <>
      <Field label={t("colors.title")}>
        <div className="space-y-2">
          <ColorInput
            label={t("colors.background")}
            value={palette.background || LIGHT_DEFAULT_PALETTE.background}
            pickerFallback={LIGHT_DEFAULT_PALETTE.background}
            onChange={(value) => patchTheme({ palette: { background: value } })}
          />
          <ColorInput
            label={t("colors.surface")}
            value={palette.surface || LIGHT_DEFAULT_PALETTE.surface}
            pickerFallback={palette.background || LIGHT_DEFAULT_PALETTE.background}
            onChange={(value) => patchTheme({ palette: { surface: value } })}
          />
          <ColorInput
            label={t("colors.cover")}
            value={
              palette.cover ||
              palette.background ||
              LIGHT_DEFAULT_PALETTE.cover
            }
            pickerFallback={LIGHT_DEFAULT_PALETTE.cover}
            onChange={(value) => patchTheme({ palette: { cover: value } })}
          />
          <ColorInput
            label={t("colors.text")}
            value={palette.text || LIGHT_DEFAULT_PALETTE.text}
            pickerFallback={LIGHT_DEFAULT_PALETTE.text}
            onChange={(value) => patchTheme({ palette: { text: value } })}
          />
          <ColorInput
            label={t("colors.accent")}
            value={palette.accent || LIGHT_DEFAULT_PALETTE.accent}
            pickerFallback={LIGHT_DEFAULT_PALETTE.accent}
            onChange={(value) => patchTheme({ palette: { accent: value } })}
          />
        </div>
      </Field>

      <Field label={t("typography.title")}>
        <div className="space-y-2">
          <FontSelect
            label={t("typography.titleFont")}
            value={typography.titleFont || PRETENDARD_FONT}
            onChange={(value) => patchTheme({ typography: { titleFont: value } })}
          />
          <FontSelect
            label={t("typography.bodyFont")}
            value={typography.bodyFont || PRETENDARD_FONT}
            onChange={(value) => patchTheme({ typography: { bodyFont: value } })}
          />
        </div>
      </Field>

      <Field label={t("sharePreview.title")}>
        <div className="space-y-3">
          <label className="flex items-center justify-between rounded-lg border border-base-300 px-3 py-2">
            <span className="text-xs text-base-content/70">
              {t("sharePreview.enabled")}
            </span>
            <input
              type="checkbox"
              className="toggle toggle-sm"
              checked={Boolean(sharePreview.enabled)}
              onChange={(e) => patchSharePreview({ enabled: e.target.checked })}
            />
          </label>

          {sharePreview.enabled && (
            <div className="space-y-2">
              <TextInput
                value={sharePreview.title || ""}
                onChange={(v) => patchSharePreview({ title: v })}
                placeholder={t("sharePreview.titlePlaceholder")}
              />
              <TextArea
                value={sharePreview.description || ""}
                onChange={(v) => patchSharePreview({ description: v })}
                placeholder={t("sharePreview.descriptionPlaceholder")}
                rows={3}
              />
              <div className="space-y-2">
                <TextInput
                  value={sharePreview.imageUrl || ""}
                  onChange={(v) => patchSharePreview({ imageUrl: v })}
                  placeholder={t("sharePreview.imagePlaceholder")}
                />
                <ImageUploader
                  storyId={storyId}
                  onUpload={(url) => patchSharePreview({ imageUrl: url })}
                  className="btn btn-sm btn-outline btn-block gap-1"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  {t("sharePreview.uploadImage")}
                </ImageUploader>
              </div>
              <p className="text-xs text-base-content/50">
                {t("sharePreview.help")}
              </p>
            </div>
          )}
        </div>
      </Field>
    </>
  );
}

/* ─── Shared ─── */

const FONT_SIZES: { value: FontSize; label: string }[] = [
  { value: "xs", label: "XS" },
  { value: "sm", label: "S" },
  { value: "base", label: "M" },
  { value: "lg", label: "L" },
  { value: "xl", label: "XL" },
  { value: "2xl", label: "2XL" },
  { value: "3xl", label: "3XL" },
  { value: "4xl", label: "4XL" },
];

const FONT_WEIGHTS: { value: FontWeight; label: string }[] = [
  { value: "normal", label: "Regular" },
  { value: "medium", label: "Medium" },
  { value: "semibold", label: "Semibold" },
  { value: "bold", label: "Bold" },
];

function TextStyleControl({
  label,
  style,
  onChange,
}: {
  label: string;
  style?: TextStyle;
  onChange: (s: TextStyle) => void;
}) {
  const current: TextStyle = style || {};

  return (
    <Field label={label}>
      <div className="space-y-2">
        {/* Font size */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-base-content/40 w-8 shrink-0">Size</span>
          <select
            value={current.fontSize || "base"}
            onChange={(e) =>
              onChange({ ...current, fontSize: e.target.value as FontSize })
            }
            className="select select-xs select-bordered flex-1 text-xs"
          >
            {FONT_SIZES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {/* Font weight + italic */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-base-content/40 w-8 shrink-0">Style</span>
          <select
            value={current.fontWeight || "normal"}
            onChange={(e) =>
              onChange({ ...current, fontWeight: e.target.value as FontWeight })
            }
            className="select select-xs select-bordered flex-1 text-xs"
          >
            {FONT_WEIGHTS.map((w) => (
              <option key={w.value} value={w.value}>
                {w.label}
              </option>
            ))}
          </select>
          <button
            onClick={() => onChange({ ...current, italic: !current.italic })}
            className={cn(
              "btn btn-xs btn-square",
              current.italic ? "btn-primary" : "btn-ghost"
            )}
          >
            <Italic className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </Field>
  );
}

function useBlockStyle(block: Block) {
  const updateBlock = useEditorStore((s) => s.updateBlock);
  const blockStyle = block.style || {};

  const updateStyle = (patch: Partial<BlockStyle>) => {
    updateBlock(block.id, { style: { ...blockStyle, ...patch } });
  };

  return { blockStyle, updateStyle };
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="text-xs font-medium text-base-content/60 uppercase tracking-wide">
      {children}
    </label>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function toHexColor(value: string, fallback: string): string {
  const trimmed = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`;
  }
  return fallback;
}

function ColorInput({
  label,
  value,
  onChange,
  pickerFallback = "#FFFFFF",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  pickerFallback?: string;
}) {
  const normalized = toHexColor(value, pickerFallback);
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-base-content/60 w-20 shrink-0">{label}</span>
      <input
        type="color"
        value={normalized}
        onChange={(e) => onChange(e.target.value)}
        className="h-8 w-10 rounded border border-base-300 bg-transparent p-1 cursor-pointer"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input input-xs input-bordered flex-1 font-mono"
      />
    </div>
  );
}

function FontSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-base-content/60 w-20 shrink-0">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="select select-sm select-bordered flex-1"
        style={{ fontFamily: value }}
      >
        {FONT_OPTIONS.map((font) => (
          <option key={font.value} value={font.value} style={{ fontFamily: font.value }}>
            {font.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="input input-sm input-bordered w-full text-sm"
    />
  );
}

function TextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="textarea textarea-bordered textarea-sm w-full text-sm leading-relaxed"
    />
  );
}

/* ─── Polaroid ─── */

function PolaroidForm({ block }: { block: Block }) {
  const t = useTranslations("Editor.polaroid");
  const updateBlock = useEditorStore((s) => s.updateBlock);
  const storyId = useEditorStore((s) => s.story?.id) || "";
  const content = block.content as PolaroidContent;
  const { blockStyle, updateStyle } = useBlockStyle(block);

  const update = (patch: Partial<PolaroidContent>) => {
    updateBlock(block.id, { content: { ...content, ...patch } });
  };

  return (
    <>
      <Field label={t("uploadImage")}>
        {content.imageUrl ? (
          <div className="space-y-2">
            <img
              src={content.imageUrl}
              alt=""
              className="w-full aspect-square object-cover rounded-lg"
            />
            <ImageUploader
              storyId={storyId}
              onUpload={(url) => update({ imageUrl: url })}
              className="btn btn-sm btn-ghost btn-block gap-1"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              Change image
            </ImageUploader>
          </div>
        ) : (
          <ImageUploader
            storyId={storyId}
            onUpload={(url) => update({ imageUrl: url })}
            className="btn btn-sm btn-outline btn-block gap-1"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            {t("uploadImage")}
          </ImageUploader>
        )}
      </Field>
      <Field label={t("caption")}>
        <TextInput
          value={content.caption || ""}
          onChange={(v) => update({ caption: v })}
          placeholder={t("caption")}
        />
      </Field>
      <Field label={t("date")}>
        <TextInput
          value={content.date || ""}
          onChange={(v) => update({ date: v })}
          placeholder="2024-12-25"
        />
      </Field>
      <TextStyleControl
        label="Caption Style"
        style={blockStyle.bodyStyle}
        onChange={(s) => updateStyle({ bodyStyle: s })}
      />
    </>
  );
}

/* ─── Message ─── */

function MessageForm({ block }: { block: Block }) {
  const t = useTranslations("Editor.message");
  const updateBlock = useEditorStore((s) => s.updateBlock);
  const content = block.content as MessageContent;
  const { blockStyle, updateStyle } = useBlockStyle(block);

  const update = (patch: Partial<MessageContent>) => {
    updateBlock(block.id, { content: { ...content, ...patch } });
  };

  return (
    <>
      <Field label={t("headline")}>
        <TextInput
          value={content.headline || ""}
          onChange={(v) => update({ headline: v })}
          placeholder={t("headline")}
        />
      </Field>
      <TextStyleControl
        label="Headline Style"
        style={blockStyle.titleStyle}
        onChange={(s) => updateStyle({ titleStyle: s })}
      />
      <Field label={t("body")}>
        <TextArea
          value={content.body || ""}
          onChange={(v) => update({ body: v })}
          placeholder={t("body")}
          rows={5}
        />
      </Field>
      <TextStyleControl
        label="Body Style"
        style={blockStyle.bodyStyle}
        onChange={(s) => updateStyle({ bodyStyle: s })}
      />
    </>
  );
}

/* ─── Chapter ─── */

function ChapterForm({ block }: { block: Block }) {
  const t = useTranslations("Editor.chapter");
  const updateBlock = useEditorStore((s) => s.updateBlock);
  const content = block.content as ChapterContent;
  const { blockStyle, updateStyle } = useBlockStyle(block);

  const update = (patch: Partial<ChapterContent>) => {
    updateBlock(block.id, { content: { ...content, ...patch } });
  };

  return (
    <>
      <Field label={t("title")}>
        <TextInput
          value={content.title || ""}
          onChange={(v) => update({ title: v })}
          placeholder={t("title")}
        />
      </Field>
      <TextStyleControl
        label="Title Style"
        style={blockStyle.titleStyle}
        onChange={(s) => updateStyle({ titleStyle: s })}
      />
      <Field label={t("subtitle")}>
        <TextInput
          value={content.subtitle || ""}
          onChange={(v) => update({ subtitle: v })}
          placeholder={t("subtitle")}
        />
      </Field>
      <TextStyleControl
        label="Subtitle Style"
        style={blockStyle.bodyStyle}
        onChange={(s) => updateStyle({ bodyStyle: s })}
      />
      <Field label={t("date")}>
        <TextInput
          value={content.date || ""}
          onChange={(v) => update({ date: v })}
          placeholder="2024-12-25"
        />
      </Field>
    </>
  );
}

/* ─── Ending ─── */

function EndingForm({ block }: { block: Block }) {
  const t = useTranslations("Editor.ending");
  const updateBlock = useEditorStore((s) => s.updateBlock);
  const storyId = useEditorStore((s) => s.story?.id) || "";
  const content = block.content as EndingContent;
  const { blockStyle, updateStyle } = useBlockStyle(block);

  const update = (patch: Partial<EndingContent>) => {
    updateBlock(block.id, { content: { ...content, ...patch } });
  };

  return (
    <>
      <Field label={t("headline")}>
        <TextInput
          value={content.headline || ""}
          onChange={(v) => update({ headline: v })}
          placeholder={t("headline")}
        />
      </Field>
      <TextStyleControl
        label="Headline Style"
        style={blockStyle.titleStyle}
        onChange={(s) => updateStyle({ titleStyle: s })}
      />
      <Field label={t("subheadline")}>
        <TextInput
          value={content.subheadline || ""}
          onChange={(v) => update({ subheadline: v })}
          placeholder={t("subheadline")}
        />
      </Field>
      <TextStyleControl
        label="Subheadline Style"
        style={blockStyle.bodyStyle}
        onChange={(s) => updateStyle({ bodyStyle: s })}
      />
      <Field label={t("backgroundImage")}>
        {content.backgroundImageUrl ? (
          <div className="space-y-2">
            <img
              src={content.backgroundImageUrl}
              alt=""
              className="w-full aspect-video object-cover rounded-lg"
            />
            <div className="flex gap-2">
              <ImageUploader
                storyId={storyId}
                onUpload={(url) => update({ backgroundImageUrl: url })}
                className="btn btn-sm btn-ghost flex-1 gap-1"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                Change
              </ImageUploader>
              <Button
                variant="ghost"
                size="sm"
                className="text-error hover:text-error"
                onClick={() => update({ backgroundImageUrl: "" })}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ) : (
          <ImageUploader
            storyId={storyId}
            onUpload={(url) => update({ backgroundImageUrl: url })}
            className="btn btn-sm btn-outline btn-block gap-1"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            {t("backgroundImage")}
          </ImageUploader>
        )}
      </Field>
    </>
  );
}

/* ─── Gallery ─── */

function GalleryForm({ block }: { block: Block }) {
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
    <>
      <Field label={`Images (${images.length})`}>
        <div className="space-y-2">
          {images.map((url, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 group"
            >
              <img
                src={url}
                alt=""
                className="w-12 h-12 rounded-lg object-cover shrink-0"
              />
              <span className="text-xs text-base-content/50 truncate flex-1">
                Image {idx + 1}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 opacity-0 group-hover:opacity-100 text-error"
                onClick={() => removeImage(idx)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
          <ImageUploader
            storyId={storyId}
            onUpload={(url) => update({ images: [...images, url] })}
            className="btn btn-sm btn-outline btn-block gap-1"
          >
            <Plus className="h-3.5 w-3.5" />
            {t("uploadImages")}
          </ImageUploader>
        </div>
      </Field>
      <Field label={t("caption")}>
        <TextInput
          value={content.caption || ""}
          onChange={(v) => update({ caption: v })}
          placeholder={t("caption")}
        />
      </Field>
    </>
  );
}

/* ─── Messenger ─── */

function MessengerForm({ block }: { block: Block }) {
  const t = useTranslations("Editor.messenger");
  const updateBlock = useEditorStore((s) => s.updateBlock);
  const storyId = useEditorStore((s) => s.story?.id) || "";
  const content = block.content as MessengerContent;
  const { blockStyle, updateStyle } = useBlockStyle(block);
  const messages = content.messages || [];
  const participants = content.participants || ["", ""];
  const avatars = content.participantAvatars || ["", ""];

  const update = (patch: Partial<MessengerContent>) => {
    updateBlock(block.id, { content: { ...content, ...patch } });
  };

  const updateParticipant = (idx: number, name: string) => {
    const updated = [...participants];
    updated[idx] = name;
    update({ participants: updated });
  };

  const updateMessage = (idx: number, patch: Partial<MessengerMessage>) => {
    const updated = messages.map((m, i) =>
      i === idx ? { ...m, ...patch } : m
    );
    update({ messages: updated });
  };

  const addMessage = () => {
    update({
      messages: [
        ...messages,
        {
          sender: participants[messages.length % 2] || "",
          text: "",
          time: "",
        },
      ],
    });
  };

  const removeMessage = (idx: number) => {
    update({ messages: messages.filter((_, i) => i !== idx) });
  };

  return (
    <>
      <Field label="Style">
        <div className="flex gap-1">
          {(["facebook", "imessage", "kakaotalk"] as const).map((v) => (
            <button
              key={v}
              onClick={() => updateStyle({ variant: v })}
              className={cn(
                "btn btn-xs flex-1",
                (blockStyle.variant || "facebook") === v
                  ? "btn-primary"
                  : "btn-ghost"
              )}
            >
              {v === "facebook" ? "Facebook" : v === "imessage" ? "iMessage" : "KakaoTalk"}
            </button>
          ))}
        </div>
      </Field>
      <Field label={t("participants")}>
        <div className="space-y-3">
          {participants.map((p, i) => (
            <div key={i} className="flex items-center gap-2">
              <ImageUploader
                storyId={storyId}
                onUpload={(url) => {
                  const updated = [...avatars];
                  while (updated.length <= i) updated.push("");
                  updated[i] = url;
                  update({ participantAvatars: updated });
                }}
                className="shrink-0 cursor-pointer"
              >
                {avatars[i] ? (
                  <img
                    src={avatars[i]}
                    alt=""
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div
                    className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-[10px] text-base-content/40 border-2 border-dashed border-base-300 hover:border-primary transition-colors"
                  >
                    +
                  </div>
                )}
              </ImageUploader>
              <TextInput
                value={p}
                onChange={(v) => updateParticipant(i, v)}
                placeholder={`Person ${i + 1}`}
              />
            </div>
          ))}
        </div>
      </Field>

      <Field label={`Messages (${messages.length})`}>
        <div className="space-y-3">
          {messages.map((msg, idx) => {
            const isFirst = msg.sender === participants[0];
            return (
              <div
                key={idx}
                className="p-3 rounded-xl bg-base-200/70 space-y-2 group relative"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: isFirst
                          ? "hsl(var(--p))"
                          : "hsl(var(--b3))",
                      }}
                    />
                    <select
                      value={msg.sender}
                      onChange={(e) =>
                        updateMessage(idx, { sender: e.target.value })
                      }
                      className="select select-xs bg-transparent text-xs font-medium border-none focus:outline-none p-0"
                    >
                      {participants.map((p, i) => (
                        <option key={i} value={p}>
                          {p || `Person ${i + 1}`}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 opacity-0 group-hover:opacity-100 text-error"
                    onClick={() => removeMessage(idx)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
                <TextArea
                  value={msg.text}
                  onChange={(v) => updateMessage(idx, { text: v })}
                  placeholder={t("message")}
                  rows={2}
                />
                <TextInput
                  value={msg.time || ""}
                  onChange={(v) => updateMessage(idx, { time: v })}
                  placeholder="오후 3:42"
                />
              </div>
            );
          })}

          <Button
            variant="outline"
            size="sm"
            className="w-full gap-1"
            onClick={addMessage}
          >
            <Plus className="h-3.5 w-3.5" />
            {t("addMessage")}
          </Button>
        </div>
      </Field>
    </>
  );
}

/* ─── Ringbox ─── */

function RingboxForm({ block }: { block: Block }) {
  const t = useTranslations("Editor.ringbox");
  const updateBlock = useEditorStore((s) => s.updateBlock);
  const content = block.content as RingboxContent;
  const { blockStyle, updateStyle } = useBlockStyle(block);

  const update = (patch: Partial<RingboxContent>) => {
    updateBlock(block.id, { content: { ...content, ...patch } });
  };

  return (
    <>
      <Field label={t("message")}>
        <TextInput
          value={content.message || ""}
          onChange={(v) => update({ message: v })}
          placeholder={t("messagePlaceholder")}
        />
      </Field>
      <TextStyleControl
        label="Message Style"
        style={blockStyle.titleStyle}
        onChange={(s) => updateStyle({ titleStyle: s })}
      />
      <Field label={t("boxColor")}>
        <ColorInput
          label={t("boxColor")}
          value={content.boxColor || "#85D1D0"}
          pickerFallback="#85D1D0"
          onChange={(v) => update({ boxColor: v })}
        />
      </Field>
      <Field label={t("autoOpenDelay")}>
        <input
          type="number"
          value={content.autoOpenDelay ?? 2700}
          onChange={(e) => update({ autoOpenDelay: Number(e.target.value) })}
          min={0}
          step={100}
          className="input input-sm input-bordered w-full text-sm"
        />
      </Field>
    </>
  );
}
