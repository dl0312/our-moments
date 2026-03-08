"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import type { Template } from "@/types/template";
import { Eye, ArrowRight } from "lucide-react";

interface TemplateCardProps {
  template: Template;
}

export function TemplateCard({ template }: TemplateCardProps) {
  const t = useTranslations("Templates");
  const router = useRouter();

  const palette = template.theme.palette;

  return (
    <div className="group card bg-base-100 border border-base-300 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
      {/* Preview */}
      <div
        className="h-48 flex items-center justify-center relative"
        style={{ backgroundColor: palette?.background || "#f5f5f5" }}
      >
        <div className="text-center px-4">
          <p
            className="text-2xl font-bold"
            style={{
              color: palette?.text || "#333",
              fontFamily: template.theme.typography?.titleFont || "Pretendard, var(--font-noto-sans-kr), 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
            }}
          >
            {template.cover.headline || template.name}
          </p>
          {template.cover.subheadline && (
            <p
              className="text-sm mt-1 opacity-70"
              style={{ color: palette?.text || "#333" }}
            >
              {template.cover.subheadline}
            </p>
          )}
        </div>

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
          <button
            onClick={() => router.push(`/templates/${template.slug}`)}
            className="btn btn-sm btn-ghost border border-white/30 text-white hover:border-white/40 hover:bg-white/20 hover:text-white"
          >
            <Eye className="h-4 w-4 mr-1" />
            {t("preview")}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="card-body p-4">
        <h3 className="font-semibold">{template.name}</h3>
        {template.description && (
          <p className="text-sm text-base-content/60 line-clamp-2">
            {template.description}
          </p>
        )}
        <button
          onClick={() => router.push(`/create/template/${template.id}`)}
          className="btn btn-primary btn-sm mt-2 rounded-full border-none"
        >
          {t("useTemplate")}
          <ArrowRight className="h-4 w-4 ml-1" />
        </button>
      </div>
    </div>
  );
}
