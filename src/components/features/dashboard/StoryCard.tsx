"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { deleteStory, duplicateStory } from "@/services/story/actions";
import type { Story } from "@/types/story";
import { Edit, Copy, Trash2, ExternalLink, Globe, QrCode, Check } from "lucide-react";
import { useState } from "react";

interface StoryCardProps {
  story: Story;
  onRefresh: () => void;
}

export function StoryCard({ story, onRefresh }: StoryCardProps) {
  const t = useTranslations("Story");
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const palette = story.theme.palette;
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    (typeof window !== "undefined" ? window.location.origin : "");
  const shareUrl = story.slug ? `${appUrl}/story/${story.slug}` : "";
  const qrImageUrl = shareUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=360x360&data=${encodeURIComponent(shareUrl)}`
    : "";

  const handleDelete = async () => {
    if (!confirm(t("deleteConfirmDescription"))) return;
    setIsDeleting(true);
    await deleteStory(story.id);
    onRefresh();
  };

  const handleDuplicate = async () => {
    const result = await duplicateStory(story.id);
    if (result.data) {
      router.push(`/editor/${result.data.id}`);
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1500);
  };

  return (
    <div className="group card bg-base-100 border border-base-300 hover:shadow-lg transition-all duration-300 overflow-hidden">
      {/* Preview strip */}
      <div
        className="h-32 flex items-center justify-center relative cursor-pointer"
        style={{ backgroundColor: palette?.background || "#f5f5f5" }}
        onClick={() => router.push(`/editor/${story.id}`)}
      >
        <p
          className="text-xl font-bold px-4 text-center truncate"
          style={{
            color: palette?.text || "#333",
            fontFamily: story.theme.typography?.titleFont || "Pretendard, var(--font-noto-sans-kr), 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
          }}
        >
          {story.cover.headline || story.title || t("untitled")}
        </p>

        {/* Status badge */}
        <div className="absolute top-2 right-2">
          {story.is_published ? (
            <span className="badge badge-sm badge-success gap-1 rounded-full px-2 border-none text-[10px]">
              <Globe className="h-3 w-3" />
              {t("published")}
            </span>
          ) : (
            <span className="badge badge-sm badge-ghost">{t("draft")}</span>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <h3
          className="font-semibold truncate text-sm cursor-pointer hover:text-primary"
          onClick={() => router.push(`/editor/${story.id}`)}
        >
          {story.title || t("untitled")}
        </h3>
        <p className="text-xs text-base-content/50 mt-0.5">
          {t("lastEdited")}{" "}
          {new Date(story.updated_at).toLocaleDateString()}
        </p>

        {/* Actions */}
        <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => router.push(`/editor/${story.id}`)}
            className="btn btn-ghost btn-xs"
            title={t("edit")}
          >
            <Edit className="h-3 w-3" />
          </button>
          <button
            onClick={handleDuplicate}
            className="btn btn-ghost btn-xs"
            title={t("duplicate")}
          >
            <Copy className="h-3 w-3" />
          </button>
          {story.is_published && story.slug && (
            <>
              <button
                onClick={() => setIsQrOpen(true)}
                className="btn btn-ghost btn-xs"
                title={t("qrCode")}
              >
                <QrCode className="h-3 w-3" />
              </button>
              <button
                onClick={() => window.open(`/story/${story.slug}`, "_blank")}
                className="btn btn-ghost btn-xs"
                title={t("present")}
              >
                <ExternalLink className="h-3 w-3" />
              </button>
            </>
          )}
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="btn btn-ghost btn-xs text-error ml-auto"
            title={t("delete")}
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </div>

      {isQrOpen && story.slug && (
        <dialog className="modal modal-open" onClick={() => setIsQrOpen(false)}>
          <div
            className="modal-box max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-semibold text-base">{t("qrTitle")}</h3>
            <p className="text-sm text-base-content/60 mt-1">
              {t("qrDescription")}
            </p>

            <div className="mt-4 rounded-lg border border-base-300 bg-base-200 p-3">
              {qrImageUrl ? (
                <img
                  src={qrImageUrl}
                  alt={t("qrCode")}
                  className="w-full rounded-md bg-white"
                />
              ) : null}
            </div>

            <div className="mt-4 flex gap-2">
              <button
                onClick={handleCopyLink}
                className="btn btn-sm btn-primary flex-1 border-none"
              >
                {isCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    {t("linkCopied")}
                  </>
                ) : (
                  t("copyLink")
                )}
              </button>
              <a
                href={qrImageUrl}
                download={`${story.slug}-qr.png`}
                className="btn btn-sm btn-ghost"
              >
                {t("downloadQr")}
              </a>
            </div>

            <div className="modal-action mt-4">
              <button className="btn btn-sm" onClick={() => setIsQrOpen(false)}>
                {t("cancel")}
              </button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
