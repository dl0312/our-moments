"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { createStory } from "@/services/story/actions";
import { WizardStepPurpose } from "./WizardStepPurpose";
import { WizardStepRecipient } from "./WizardStepRecipient";
import { WizardStepMood } from "./WizardStepMood";
import { WizardStepDetails } from "./WizardStepDetails";
import { WizardStepGenerating } from "./WizardStepGenerating";
import { WizardStepPreview } from "./WizardStepPreview";
import type { Block, StoryTheme, StoryCover } from "@/types/story";
import type { PURPOSE_OPTIONS, MOOD_OPTIONS } from "@/lib/ai/generate-story-schema";
import { ArrowLeft } from "lucide-react";

type Purpose = (typeof PURPOSE_OPTIONS)[number];
type Mood = (typeof MOOD_OPTIONS)[number];

interface GeneratedStory {
  title: string;
  theme: StoryTheme;
  cover: StoryCover;
  blocks: Block[];
}

interface Props {
  usage: { used: number; limit: number; canGenerate: boolean };
}

export function AIWizard({ usage }: Props) {
  const t = useTranslations("Create.aiWizard");
  const locale = useLocale();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [purpose, setPurpose] = useState<Purpose | null>(null);
  const [recipientName, setRecipientName] = useState("");
  const [specialDate, setSpecialDate] = useState("");
  const [mood, setMood] = useState<Mood | null>(null);
  const [additionalDetails, setAdditionalDetails] = useState("");
  const [generatedStory, setGeneratedStory] = useState<GeneratedStory | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalSteps = 4;

  async function handleGenerate() {
    setStep(5);
    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch("/api/ai/generate-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          purpose,
          recipientName,
          specialDate: specialDate || undefined,
          mood,
          additionalDetails: additionalDetails || undefined,
          locale,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        if (data.code === "LIMIT_REACHED") {
          throw new Error(t("error.limitReached"));
        }
        throw new Error(data.message || t("error.generationFailed"));
      }

      const data = await response.json();
      setGeneratedStory(data);
      setStep(6);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error.generationFailed"));
      setStep(4);
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleAccept() {
    if (!generatedStory) return;

    const result = await createStory({
      title: generatedStory.title,
      mode: "ai",
      purpose: purpose || undefined,
      theme: generatedStory.theme,
      cover: generatedStory.cover,
      blocks: generatedStory.blocks,
    });

    if (result.data) {
      router.push(`/editor/${result.data.id}`);
    }
  }

  function handleRegenerate() {
    setGeneratedStory(null);
    handleGenerate();
  }

  const canGoBack = step > 1 && step <= 4;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold mb-2">{t("title")}</h1>
        <p className="text-base-content/60">{t("subtitle")}</p>
      </div>

      {/* Progress bar */}
      {step <= 4 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            {canGoBack && (
              <button
                onClick={() => setStep(step - 1)}
                className="btn btn-ghost btn-sm gap-1"
              >
                <ArrowLeft className="h-4 w-4" />
                {t("back")}
              </button>
            )}
            <span className="text-sm text-base-content/50 ml-auto">
              {t("step", { current: step, total: totalSteps })}
            </span>
          </div>
          <div className="w-full bg-base-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-amber-500 to-orange-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Steps */}
      {step === 1 && (
        <WizardStepPurpose
          selected={purpose}
          onSelect={(p) => {
            setPurpose(p);
            setStep(2);
          }}
        />
      )}
      {step === 2 && (
        <WizardStepRecipient
          name={recipientName}
          date={specialDate}
          onNameChange={setRecipientName}
          onDateChange={setSpecialDate}
          onNext={() => setStep(3)}
        />
      )}
      {step === 3 && (
        <WizardStepMood
          selected={mood}
          onSelect={(m) => {
            setMood(m);
            setStep(4);
          }}
        />
      )}
      {step === 4 && (
        <WizardStepDetails
          details={additionalDetails}
          onDetailsChange={setAdditionalDetails}
          usage={usage}
          error={error}
          onGenerate={handleGenerate}
        />
      )}
      {step === 5 && <WizardStepGenerating />}
      {step === 6 && generatedStory && (
        <WizardStepPreview
          story={generatedStory}
          onAccept={handleAccept}
          onRegenerate={handleRegenerate}
        />
      )}
    </div>
  );
}
