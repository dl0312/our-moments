"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { TemplateCard } from "./TemplateCard";
import type { Template } from "@/types/template";
import { cn } from "@/lib/utils";

const CATEGORIES = ["all", "anniversary", "proposal", "birthday", "travel", "general"] as const;

interface TemplateGridProps {
  templates: Template[];
}

export function TemplateGrid({ templates }: TemplateGridProps) {
  const t = useTranslations("Templates");
  const [category, setCategory] = useState<string>("all");

  const filtered =
    category === "all"
      ? templates
      : templates.filter((tmpl) => tmpl.category === category);

  return (
    <div>
      {/* Category Filter */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={cn(
              "btn btn-sm rounded-full whitespace-nowrap border-none",
              category === cat ? "btn-primary" : "btn-ghost"
            )}
          >
            {t(cat)}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-base-content/50">
          <p className="text-lg">{t("noTemplates")}</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </div>
      )}
    </div>
  );
}
