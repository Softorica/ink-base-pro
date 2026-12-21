"use client";

import { Eye, EyeOff, Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type InputHTMLAttributes, type ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isAuthErrorCode } from "@/schemas/auth";

type PasswordFieldProps = {
  id: string;
  label: string;
  error?: string;
  labelAction?: ReactNode;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

export function PasswordField({ id, label, error, labelAction, ...props }: PasswordFieldProps) {
  const t = useTranslations("auth");
  const [visible, setVisible] = useState(false);
  const message = error ? (isAuthErrorCode(error) ? t(`errors.${error}`) : error) : null;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={id}>{label}</Label>
        {labelAction}
      </div>
      <div className="relative">
        <Lock aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? `${id}-error` : undefined}
          {...props}
          type={visible ? "text" : "password"}
          className="h-11 rounded-xl pr-11 pl-10"
        />
        <button
          type="button"
          className="absolute top-1/2 right-1 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          aria-pressed={visible}
          aria-label={visible ? t("hidePassword") : t("showPassword")}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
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
