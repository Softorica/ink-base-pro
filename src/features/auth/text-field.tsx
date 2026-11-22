"use client";

import { useTranslations } from "next-intl";
import type { InputHTMLAttributes } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isAuthErrorCode } from "@/schemas/auth";

type TextFieldProps = {
  id: string;
  label: string;
  error?: string;
} & InputHTMLAttributes<HTMLInputElement>;

export function TextField({ id, label, error, ...props }: TextFieldProps) {
  const t = useTranslations("auth.errors");
  const message = error ? (isAuthErrorCode(error) ? t(error) : error) : null;

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? `${id}-error` : undefined}
        {...props}
      />
      {message ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {message}
        </p>
      ) : null}
    </div>
  );
}
