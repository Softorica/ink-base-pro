"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

export function StepActions({
  pending,
  showBack = true,
  continueLabel,
  onBack,
  onSave,
  onContinue,
}: {
  pending: boolean;
  showBack?: boolean;
  continueLabel?: string;
  onBack?: () => void;
  onSave: () => void;
  onContinue: () => void;
}) {
  const t = useTranslations("onboarding");

  return (
    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
      {showBack && onBack ? (
        <Button type="button" variant="outline" disabled={pending} onClick={onBack}>
          {t("back")}
        </Button>
      ) : (
        <span />
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="button" variant="outline" disabled={pending} onClick={onSave}>
          {t("save")}
        </Button>
        <Button type="button" disabled={pending} onClick={onContinue}>
          {continueLabel ?? t("continue")}
        </Button>
      </div>
    </div>
  );
}
