"use client";

import { useTranslations } from "next-intl";
import { Sparkles, AlertCircle } from "lucide-react";
import { useRouter } from "@/i18n/routing";

interface Props {
  details: string;
  onDetailsChange: (details: string) => void;
  usage: { used: number; limit: number; canGenerate: boolean };
  error: string | null;
  onGenerate: () => void;
}

export function WizardStepDetails({
  details,
  onDetailsChange,
  usage,
  error,
  onGenerate,
}: Props) {
  const t = useTranslations("Create.aiWizard.details");
  const router = useRouter();

  return (
    <div>
      <h2 className="text-xl font-semibold text-center mb-6">{t("title")}</h2>
      <div className="max-w-md mx-auto space-y-4">
        <div>
          <textarea
            value={details}
            onChange={(e) => onDetailsChange(e.target.value)}
            placeholder={t("placeholder")}
            className="textarea textarea-bordered w-full h-32 resize-none"
            maxLength={500}
          />
          <div className="text-right text-xs text-base-content/40 mt-1">
            {details.length}/500
          </div>
        </div>

        {/* Usage info */}
        <div className="text-center text-sm text-base-content/50">
          {usage.limit === -1
            ? t("usageUnlimited")
            : t("usageInfo", { used: usage.used, limit: usage.limit })}
        </div>

        {/* Error message */}
        {error && (
          <div className="alert alert-error text-sm">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}

        {/* Generate button or upgrade CTA */}
        {usage.canGenerate ? (
          <button
            onClick={onGenerate}
            className="btn btn-primary w-full gap-2"
          >
            <Sparkles className="h-4 w-4" />
            {t("generate")}
          </button>
        ) : (
          <div className="space-y-2">
            <p className="text-center text-sm text-warning font-medium">
              {t("upgradeNeeded")}
            </p>
            <button
              onClick={() => router.push("/pricing")}
              className="btn btn-outline btn-primary w-full"
            >
              {t("upgradeCTA")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
