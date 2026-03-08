"use client";

import { useEditorStore } from "@/store/useEditorStore";
import { useTranslations } from "next-intl";
import { Plus, X } from "lucide-react";
import type { Block, MessengerContent, MessengerMessage } from "@/types/story";
import { cn } from "@/lib/utils";
import {
  MESSENGER_VARIANTS,
  VARIANT_LABELS,
  type MessengerVariant,
} from "@/lib/story/messengerVariants";
import { ImageUploader } from "../ImageUploader";

interface Props {
  block: Block;
  isEditing: boolean;
}

export function MessengerEditor({ block, isEditing }: Props) {
  const t = useTranslations("Editor.messenger");
  const updateBlock = useEditorStore((s) => s.updateBlock);
  const content = block.content as MessengerContent;
  const variant = (block.style?.variant || "facebook") as MessengerVariant;
  const style = MESSENGER_VARIANTS[variant];

  const messages = content.messages || [];
  const participants = content.participants || ["", ""];
  const avatars = content.participantAvatars || ["", ""];

  const update = (patch: Partial<MessengerContent>) => {
    updateBlock(block.id, { content: { ...content, ...patch } });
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
        { sender: participants[messages.length % 2] || "", text: "", time: "" },
      ],
    });
  };

  const removeMessage = (idx: number) => {
    update({ messages: messages.filter((_, i) => i !== idx) });
  };

  const storyId = useEditorStore.getState().story?.id || "";

  const initials = (name: string) =>
    name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?";

  const getAvatarUrl = (senderName: string) => {
    const idx = participants.indexOf(senderName);
    return idx >= 0 ? avatars[idx] : "";
  };

  const updateAvatar = (participantIdx: number, url: string) => {
    const updated = [...avatars];
    while (updated.length <= participantIdx) updated.push("");
    updated[participantIdx] = url;
    update({ participantAvatars: updated });
  };

  return (
    <div className="p-4">
      <div
        className="max-w-sm mx-auto p-4 space-y-3"
        style={{
          backgroundColor: style.containerBg,
          borderRadius: style.containerRadius,
          border: style.containerBorder,
        }}
      >
        {/* Header */}
        {style.headerBg && (
          <div
            className="-mx-4 -mt-4 mb-3 px-4 py-2 text-center text-sm font-semibold"
            style={{
              backgroundColor: style.headerBg,
              color: style.headerText || "#fff",
              borderRadius: `${style.containerRadius} ${style.containerRadius} 0 0`,
            }}
          >
            {VARIANT_LABELS[variant]}
          </div>
        )}

        {/* Participants (editing only) */}
        {isEditing && (
          <div className="flex gap-2 mb-3">
            {participants.map((p, i) => (
              <div key={i} className="flex items-center gap-1.5 flex-1">
                <ImageUploader
                  storyId={storyId}
                  onUpload={(url) => updateAvatar(i, url)}
                  className="shrink-0 cursor-pointer"
                >
                  {avatars[i] ? (
                    <img
                      src={avatars[i]}
                      alt=""
                      className="w-7 h-7 rounded-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[9px] font-bold"
                      style={{ backgroundColor: style.avatarBg }}
                    >
                      {initials(p)}
                    </div>
                  )}
                </ImageUploader>
                <input
                  value={p}
                  onChange={(e) => {
                    const updated = [...participants];
                    updated[i] = e.target.value;
                    update({ participants: updated });
                  }}
                  placeholder={`${t("participants")} ${i + 1}`}
                  className="input input-xs input-bordered flex-1 text-xs min-w-0"
                  style={{ backgroundColor: "rgba(255,255,255,0.7)" }}
                />
              </div>
            ))}
          </div>
        )}

        {/* Messages */}
        {messages.map((msg, idx) => {
          const isRight = msg.sender === participants[0];
          const bubbleBg = isRight ? style.rightBg : style.leftBg;
          const bubbleText = isRight ? style.rightText : style.leftText;
          const bubbleRadius = isRight ? style.rightRadius : style.leftRadius;

          return (
            <div
              key={idx}
              className={cn(
                "flex",
                isRight ? "justify-end" : "justify-start"
              )}
            >
              {/* Avatar (left side) */}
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
                {/* Sender name */}
                {msg.sender && !isRight && (
                  <span
                    className="text-[10px] mb-0.5 px-1"
                    style={{ color: style.nameColor }}
                  >
                    {msg.sender}
                  </span>
                )}

                <div className="flex items-end gap-1 group">
                  {isEditing && !isRight && (
                    <button
                      onClick={() => removeMessage(idx)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity mb-1"
                    >
                      <X className="h-3 w-3 text-error" />
                    </button>
                  )}

                  {/* Time (side - before bubble for right) */}
                  {style.timePosition === "side" && isRight && msg.time && (
                    <span
                      className="text-[10px] mb-0.5"
                      style={{ color: style.timeColor }}
                    >
                      {msg.time}
                    </span>
                  )}

                  {/* Bubble */}
                  <div
                    className="px-3 py-2 text-sm relative"
                    style={{
                      backgroundColor: bubbleBg,
                      color: bubbleText,
                      borderRadius: bubbleRadius,
                    }}
                  >
                    {isEditing ? (
                      <textarea
                        value={msg.text}
                        onChange={(e) =>
                          updateMessage(idx, { text: e.target.value })
                        }
                        placeholder={t("message")}
                        className="bg-transparent w-full outline-none resize-none min-h-[1.5em] text-sm"
                        style={{ color: bubbleText }}
                        rows={1}
                      />
                    ) : (
                      <p>{msg.text || "..."}</p>
                    )}
                  </div>

                  {/* Time (side - after bubble for left) */}
                  {style.timePosition === "side" && !isRight && msg.time && (
                    <span
                      className="text-[10px] mb-0.5"
                      style={{ color: style.timeColor }}
                    >
                      {msg.time}
                    </span>
                  )}

                  {isEditing && isRight && (
                    <button
                      onClick={() => removeMessage(idx)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity mb-1"
                    >
                      <X className="h-3 w-3 text-error" />
                    </button>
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
            </div>
          );
        })}

        {isEditing && (
          <button
            onClick={addMessage}
            className="btn btn-ghost btn-xs btn-block mt-2"
            style={{ color: style.nameColor }}
          >
            <Plus className="h-3 w-3 mr-1" />
            {t("addMessage")}
          </button>
        )}
      </div>
    </div>
  );
}
