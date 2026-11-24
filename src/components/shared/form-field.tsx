"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Label } from "@/components/ui/label";

const FORM_ERRORS = [
  "required",
  "email",
  "state",
  "zip",
  "timezone",
  "hours",
  "time",
  "phone",
  "website",
  "duration",
  "price",
  "deposit",
  "free",
  "unique",
  "logo",
  "seats",
  "branchLimit",
  "slug",
  "consent",
  "origin",
  "policy",
] as const;

function isFormError(value: string): value is (typeof FORM_ERRORS)[number] {
  return FORM_ERRORS.some((code) => code === value);
}

export function FormField({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  const t = useTranslations("forms.errors");
  const message = error ? (isFormError(error) ? t(error) : error) : null;

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {message ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {message}
        </p>
      ) : null}
    </div>
  );
}
