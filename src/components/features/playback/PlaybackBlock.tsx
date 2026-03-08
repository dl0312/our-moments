"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { Block, StoryTheme, BlockStyle } from "@/types/story";
import type {
  PolaroidContent,
  MessengerContent,
  MessageContent,
  GalleryContent,
  ChapterContent,
  EndingContent,
  RingboxContent,
} from "@/types/story";
import { RingboxBlock } from "./RingboxBlock";
import { textStyleToCSS } from "@/lib/story/textStyle";
import { cn } from "@/lib/utils";
import { MESSENGER_VARIANTS, type MessengerVariant } from "@/lib/story/messengerVariants";

interface PlaybackBlockProps {
  block: Block;
  index: number;
  theme: StoryTheme;
  visibleCount?: number;
  onOpenPolaroid?: (payload: { imageUrl: string; caption?: string }) => void;
}

export function PlaybackBlock({ block, index, theme, visibleCount, onOpenPolaroid }: PlaybackBlockProps) {
  return renderBlock(block, theme, visibleCount, onOpenPolaroid);
}

function renderBlock(
  block: Block,
  theme: StoryTheme,
  visibleCount?: number,
  onOpenPolaroid?: (payload: { imageUrl: string; caption?: string }) => void
) {
  const bs = block.style;
  switch (block.type) {
    case "chapter":
      return <ChapterBlock content={block.content as ChapterContent} theme={theme} blockStyle={bs} />;
    case "polaroid":
      return (
        <PolaroidBlock
          content={block.content as PolaroidContent}
          blockStyle={bs}
          onOpenPolaroid={onOpenPolaroid}
        />
      );
    case "message":
      return <MessageBlock content={block.content as MessageContent} blockStyle={bs} />;
    case "messenger":
      return <MessengerBlock content={block.content as MessengerContent} theme={theme} visibleCount={visibleCount} variant={(block.style?.variant || "facebook") as MessengerVariant} />;
    case "gallery":
      return <GalleryBlock content={block.content as GalleryContent} />;
    case "ending":
      return <EndingBlock content={block.content as EndingContent} theme={theme} blockStyle={bs} />;
    case "ringbox":
      return <RingboxBlock content={block.content as RingboxContent} theme={theme} />;
    default:
      return null;
  }
}

function ChapterBlock({ content, theme, blockStyle }: { content: ChapterContent; theme: StoryTheme; blockStyle?: BlockStyle }) {
  const titleCSS = textStyleToCSS(blockStyle?.titleStyle);
  const bodyCSS = textStyleToCSS(blockStyle?.bodyStyle);

  return (
    <div className="py-12 text-center">
      <h2
        className="text-3xl md:text-4xl font-bold mb-2"
        style={{
          fontFamily:
            theme.typography?.titleFont ||
            "Pretendard, var(--font-noto-sans-kr), 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
          ...titleCSS,
        }}
      >
        {content.title}
      </h2>
      {content.subtitle && (
        <p className="text-lg opacity-60" style={bodyCSS}>{content.subtitle}</p>
      )}
      {content.date && (
        <p className="text-sm opacity-40 mt-2">{content.date}</p>
      )}
    </div>
  );
}

function PolaroidBlock({
  content,
  blockStyle,
  onOpenPolaroid,
}: {
  content: PolaroidContent;
  blockStyle?: BlockStyle;
  onOpenPolaroid?: (payload: { imageUrl: string; caption?: string }) => void;
}) {
  const bodyCSS = textStyleToCSS(blockStyle?.bodyStyle);
  if (!content.imageUrl) return null;
  const frame = (
    <div className="relative">
      {/* Tape */}
      <div
        className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 rounded-sm z-10 shadow-sm"
        style={{
          background: "linear-gradient(135deg, rgba(255,235,180,0.7) 0%, rgba(255,220,150,0.5) 100%)",
        }}
      />

      {/* Frame */}
      <div
        className="relative transform rotate-[1.5deg] hover:rotate-0 transition-transform duration-500 ease-out"
        style={{
          background: "linear-gradient(165deg, #fefefe 0%, #f8f6f1 40%, #f5f2eb 100%)",
          padding: "12px 12px 52px 12px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.12), 0 1px 4px rgba(0,0,0,0.08), inset 0 0 40px rgba(0,0,0,0.02)",
          width: "300px",
        }}
      >
        {/* Texture */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          }}
        />

        <div className="relative aspect-square overflow-hidden bg-gray-100">
          <img
            src={content.imageUrl}
            alt={content.caption || ""}
            className="w-full h-full object-cover"
            style={{
              filter: "blur(0.3px) saturate(0.7) contrast(1.13) brightness(1.13)",
            }}
          />
          {/* Film grain + vignette + sepia tint overlay */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: [
                "radial-gradient(ellipse, transparent, rgba(0,0,0,0.45))",
                "linear-gradient(0deg, rgba(153,119,34,0.15), rgba(153,119,34,0.15))",
              ].join(", "),
            }}
          />
          {/* Film grain texture */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.08] mix-blend-overlay"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")`,
              backgroundSize: "150px 150px",
            }}
          />
          {/* Date stamp */}
          {content.date && (
            <span
              className="absolute bottom-2 right-3 z-10"
              style={{
                fontFamily: "'DS-Digital', 'Courier New', 'Consolas', monospace",
                fontSize: "13px",
                color: "#ff6e2a",
                textShadow: "0 0 6px rgba(255,110,42,0.5)",
                letterSpacing: "2px",
                fontWeight: 700,
              }}
            >
              {formatDateStamp(content.date)}
            </span>
          )}
        </div>

        <div className="mt-3 text-center relative z-10 px-1">
          {content.caption && (
            <p
              className="text-base"
              style={{
                fontFamily: "var(--font-nanum-pen), 'Georgia', serif",
                fontSize: bodyCSS.fontSize || "18px",
                color: "#4a4540",
                ...bodyCSS,
              }}
            >
              {content.caption}
            </p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex justify-center">
      {onOpenPolaroid ? (
        <button
          type="button"
          onClick={() =>
            onOpenPolaroid({ imageUrl: content.imageUrl as string, caption: content.caption })
          }
          className="cursor-zoom-in"
          aria-label="폴라로이드 확대 보기"
        >
          {frame}
        </button>
      ) : (
        frame
      )}
    </div>
  );
}

function MessageBlock({ content, blockStyle }: { content: MessageContent; blockStyle?: BlockStyle }) {
  const titleCSS = textStyleToCSS(blockStyle?.titleStyle);
  const bodyCSS = textStyleToCSS(blockStyle?.bodyStyle);

  return (
    <div className="text-center py-8 space-y-4">
      {content.headline && (
        <h2 className="text-2xl font-bold" style={titleCSS}>{content.headline}</h2>
      )}
      {content.body && (
        <p className="leading-relaxed whitespace-pre-wrap opacity-80 max-w-lg mx-auto" style={bodyCSS}>
          {content.body}
        </p>
      )}
    </div>
  );
}

function MessengerBlock({ content, visibleCount, variant = "facebook" }: { content: MessengerContent; theme: StoryTheme; visibleCount?: number; variant?: MessengerVariant }) {
  const style = MESSENGER_VARIANTS[variant];
  const messages = content.messages || [];
  const participants = content.participants || [];
  const avatars = content.participantAvatars || [];
  const shown = visibleCount != null ? messages.slice(0, visibleCount) : messages;

  const initials = (name: string) =>
    name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase() || "?";

  const getAvatarUrl = (senderName: string) => {
    const idx = participants.indexOf(senderName);
    return idx >= 0 ? avatars[idx] : "";
  };

  return (
    <div
      className="max-w-sm mx-auto py-4 px-4 space-y-3"
      style={{
        backgroundColor: style.containerBg,
        borderRadius: style.containerRadius,
      }}
    >
      {/* Header */}
      {style.headerBg && (
        <div
          className="-mx-4 -mt-4 mb-3 px-4 py-2.5 text-center text-sm font-semibold"
          style={{
            backgroundColor: style.headerBg,
            color: style.headerText || "#fff",
            borderRadius: `${style.containerRadius} ${style.containerRadius} 0 0`,
          }}
        />
      )}

      <AnimatePresence>
        {shown.map((msg, idx) => {
          const isRight = msg.sender === participants[0];
          const bubbleBg = isRight ? style.rightBg : style.leftBg;
          const bubbleText = isRight ? style.rightText : style.leftText;
          const bubbleRadius = isRight ? style.rightRadius : style.leftRadius;

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: isRight ? 20 : -20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className={cn("flex", isRight ? "justify-end" : "justify-start")}
            >
              {/* Avatar (left) */}
              {!isRight && style.showAvatar && (
                (() => {
                  const avatarUrl = getAvatarUrl(msg.sender);
                  return avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt=""
                      className="w-8 h-8 rounded-full object-cover mr-2 mt-auto shrink-0"
                    />
                  ) : (
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold mr-2 mt-auto shrink-0"
                      style={{ backgroundColor: style.avatarBg }}
                    >
                      {initials(msg.sender || "")}
                    </div>
                  );
                })()
              )}

              <div
                className={cn(
                  "flex flex-col max-w-[75%]",
                  isRight ? "items-end" : "items-start"
                )}
              >
                {/* Sender name (left only) */}
                {msg.sender && !isRight && (
                  <span
                    className="text-[10px] mb-0.5 px-1"
                    style={{ color: style.nameColor }}
                  >
                    {msg.sender}
                  </span>
                )}

                <div className="flex items-end gap-1">
                  {/* Time (side, before bubble for right) */}
                  {style.timePosition === "side" && isRight && msg.time && (
                    <span className="text-[10px] mb-0.5" style={{ color: style.timeColor }}>
                      {msg.time}
                    </span>
                  )}

                  {/* Bubble */}
                  <div
                    className="px-3 py-2 text-sm"
                    style={{
                      backgroundColor: bubbleBg,
                      color: bubbleText,
                      borderRadius: bubbleRadius,
                    }}
                  >
                    {msg.text}
                  </div>

                  {/* Time (side, after bubble for left) */}
                  {style.timePosition === "side" && !isRight && msg.time && (
                    <span className="text-[10px] mb-0.5" style={{ color: style.timeColor }}>
                      {msg.time}
                    </span>
                  )}
                </div>

                {/* Time (below) */}
                {style.timePosition === "below" && msg.time && (
                  <span
                    className="text-[10px] mt-0.5 px-1"
                    style={{ color: style.timeColor }}
                  >
                    {msg.time}
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

/** Converts various date formats to film-camera stamp style: '24 04 03 */
function formatDateStamp(date: string): string {
  const d = new Date(date);
  if (!isNaN(d.getTime())) {
    const yy = String(d.getFullYear()).slice(2);
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `'${yy} ${mm} ${dd}`;
  }
  return date;
}

function GalleryBlock({ content }: { content: GalleryContent }) {
  const images = (content.images || []).filter(Boolean);
  if (images.length === 0) return null;

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "grid gap-2",
          images.length === 1
            ? "grid-cols-1"
            : images.length <= 4
              ? "grid-cols-2"
              : "grid-cols-3"
        )}
      >
        {images.map((url, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.15 }}
            className="aspect-square rounded-lg overflow-hidden"
          >
            <img src={url} alt="" className="w-full h-full object-cover" />
          </motion.div>
        ))}
      </div>
      {content.caption && (
        <p className="text-center text-sm opacity-60">{content.caption}</p>
      )}
    </div>
  );
}

function EndingBlock({ content, theme, blockStyle }: { content: EndingContent; theme: StoryTheme; blockStyle?: BlockStyle }) {
  const titleCSS = textStyleToCSS(blockStyle?.titleStyle);
  const bodyCSS = textStyleToCSS(blockStyle?.bodyStyle);

  return (
    <div
      className="py-20 text-center relative rounded-2xl overflow-hidden"
      style={{
        backgroundImage: content.backgroundImageUrl
          ? `url(${content.backgroundImageUrl})`
          : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {content.backgroundImageUrl && (
        <div className="absolute inset-0 bg-black/40" />
      )}
      <div className="relative z-10 space-y-3">
        <h2
          className="text-3xl md:text-4xl font-bold"
          style={{
            fontFamily:
              theme.typography?.titleFont ||
              "Pretendard, var(--font-noto-sans-kr), 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
            color: content.backgroundImageUrl ? "white" : undefined,
            ...titleCSS,
          }}
        >
          {content.headline}
        </h2>
        {content.subheadline && (
          <p
            className="text-lg opacity-70"
            style={{
              color: content.backgroundImageUrl ? "white" : undefined,
              ...bodyCSS,
            }}
          >
            {content.subheadline}
          </p>
        )}
      </div>
    </div>
  );
}
