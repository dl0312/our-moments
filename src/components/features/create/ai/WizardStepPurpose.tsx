"use client";

import { useTranslations } from "next-intl";
import { Heart, Cake, Calendar, Plane, Gift, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PURPOSE_OPTIONS } from "@/lib/ai/generate-story-schema";

type Purpose = (typeof PURPOSE_OPTIONS)[number];

const PURPOSE_ICONS: Record<Purpose, typeof Heart> = {
  proposal: Heart,
  birthday: Cake,
  anniversary: Calendar,
  travel: Plane,
  gratitude: Gift,
  other: Sparkles,
};

const PURPOSE_GRADIENTS: Record<Purpose, string> = {
  proposal: "from-rose-500 to-pink-500",
  birthday: "from-violet-500 to-purple-500",
  anniversary: "from-amber-500 to-orange-500",
  travel: "from-sky-500 to-blue-500",
  gratitude: "from-emerald-500 to-green-500",
  other: "from-gray-500 to-slate-500",
};

const PURPOSES: Purpose[] = [
  "proposal",
  "birthday",
  "anniversary",
  "travel",
  "gratitude",
  "other",
];

interface Props {
  selected: Purpose | null;
  onSelect: (purpose: Purpose) => void;
}

export function WizardStepPurpose({ selected, onSelect }: Props) {
  const t = useTranslations("Create.aiWizard.purpose");

  return (
    <div>
      <h2 className="text-xl font-semibold text-center mb-6">{t("title")}</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {PURPOSES.map((purpose) => {
          const Icon = PURPOSE_ICONS[purpose];
          return (
            <button
              key={purpose}
              onClick={() => onSelect(purpose)}
              className={cn(
                "flex flex-col items-center gap-3 p-6 rounded-2xl border-2 transition-all duration-200 cursor-pointer",
                "hover:shadow-lg hover:-translate-y-0.5",
                selected === purpose
                  ? "border-primary bg-primary/5"
                  : "border-base-300 bg-base-100",
              )}
            >
              <div
                className={cn(
                  "h-12 w-12 rounded-xl bg-gradient-to-br flex items-center justify-center text-white",
                  PURPOSE_GRADIENTS[purpose],
                )}
              >
                <Icon className="h-6 w-6" />
              </div>
              <span className="font-medium">{t(purpose)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
