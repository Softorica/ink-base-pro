"use client";

import { useTranslations } from "next-intl";
import { useState, type InputHTMLAttributes } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isAuthErrorCode } from "@/schemas/auth";

type PasswordFieldProps = {
  id: string;
  label: string;
  error?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

export function PasswordField({ id, label, error, ...props }: PasswordFieldProps) {
  const t = useTranslations("auth");
  const [visible, setVisible] = useState(false);
  const message = error ? (isAuthErrorCode(error) ? t(`errors.${error}`) : error) : null;

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex gap-2">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={props.autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? `${id}-error` : undefined}
          {...props}
        />
        <button
          type="button"
          className="h-9 shrink-0 rounded-md border border-border px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? t("hidePassword") : t("showPassword")}
        </button>
      </div>
      {message ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {message}
        </p>
      ) : null}
    </div>
  );
}
