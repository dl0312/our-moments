"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { MOOD_OPTIONS } from "@/lib/ai/generate-story-schema";

type Mood = (typeof MOOD_OPTIONS)[number];

const MOOD_EMOJIS: Record<Mood, string> = {
  romantic: "💕",
  fun: "🎉",
  elegant: "✨",
  warm: "☀️",
  nostalgic: "📷",
};

const MOOD_GRADIENTS: Record<Mood, string> = {
  romantic: "from-rose-100 to-pink-100",
  fun: "from-yellow-100 to-amber-100",
  elegant: "from-violet-100 to-purple-100",
  warm: "from-orange-100 to-amber-100",
  nostalgic: "from-stone-100 to-zinc-100",
};

const MOODS: Mood[] = ["romantic", "fun", "elegant", "warm", "nostalgic"];

interface Props {
  selected: Mood | null;
  onSelect: (mood: Mood) => void;
}

export function WizardStepMood({ selected, onSelect }: Props) {
  const t = useTranslations("Create.aiWizard.mood");

  return (
    <div>
      <h2 className="text-xl font-semibold text-center mb-6">{t("title")}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
        {MOODS.map((mood) => (
          <button
            key={mood}
            onClick={() => onSelect(mood)}
            className={cn(
              "flex items-center gap-4 p-5 rounded-2xl border-2 transition-all duration-200 cursor-pointer text-left",
              "hover:shadow-md hover:-translate-y-0.5",
              selected === mood
                ? "border-primary bg-primary/5"
                : "border-base-300 bg-base-100",
            )}
          >
            <div
              className={cn(
                "h-12 w-12 rounded-xl bg-gradient-to-br flex items-center justify-center text-2xl shrink-0",
                MOOD_GRADIENTS[mood],
              )}
            >
              {MOOD_EMOJIS[mood]}
            </div>
            <div>
              <div className="font-semibold">{t(mood)}</div>
              <div className="text-sm text-base-content/50">
                {t(`${mood}Desc`)}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
