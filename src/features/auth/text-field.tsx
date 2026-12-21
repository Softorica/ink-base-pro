"use client";

import { useTranslations } from "next-intl";
import type { InputHTMLAttributes, ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isAuthErrorCode } from "@/schemas/auth";

type TextFieldProps = {
  id: string;
  label: string;
  error?: string;
  icon?: ReactNode;
} & InputHTMLAttributes<HTMLInputElement>;

export function TextField({ id, label, error, icon, ...props }: TextFieldProps) {
  const t = useTranslations("auth.errors");
  const message = error ? (isAuthErrorCode(error) ? t(error) : error) : null;

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        {icon ? <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">{icon}</span> : null}
        <Input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? `${id}-error` : undefined}
          {...props}
          className={icon ? "h-11 rounded-xl pr-3 pl-10" : "h-11 rounded-xl"}
        />
      </div>
      {message ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {message}
        </p>
      ) : null}
    </div>
  );
}
