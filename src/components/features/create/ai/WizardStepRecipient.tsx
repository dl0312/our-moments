"use client";

import { useTranslations } from "next-intl";

interface Props {
  name: string;
  date: string;
  onNameChange: (name: string) => void;
  onDateChange: (date: string) => void;
  onNext: () => void;
}

export function WizardStepRecipient({
  name,
  date,
  onNameChange,
  onDateChange,
  onNext,
}: Props) {
  const t = useTranslations("Create.aiWizard.recipient");

  return (
    <div>
      <h2 className="text-xl font-semibold text-center mb-6">{t("title")}</h2>
      <div className="space-y-5 max-w-md mx-auto">
        <div>
          <label className="label">
            <span className="label-text font-medium">{t("nameLabel")}</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder={t("namePlaceholder")}
            className="input input-bordered w-full"
            maxLength={50}
            autoFocus
          />
        </div>
        <div>
          <label className="label">
            <span className="label-text font-medium">{t("dateLabel")}</span>
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => onDateChange(e.target.value)}
            placeholder={t("datePlaceholder")}
            className="input input-bordered w-full"
          />
        </div>
        <button
          onClick={onNext}
          disabled={!name.trim()}
          className="btn btn-primary w-full mt-4"
        >
          {useTranslations("Create.aiWizard")("next")}
        </button>
      </div>
    </div>
  );
}
