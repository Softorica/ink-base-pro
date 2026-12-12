"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SignatureCanvas } from "@/features/forms/signature-canvas";
import { ApiError } from "@/lib/api/client";
import type { FormField, IssuedView } from "@/schemas/forms";

const control = "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm";

export function SignForm({ form, pending, error, onSubmit, padHeight }: { form: IssuedView; pending: boolean; error: unknown; onSubmit: (body: unknown) => void; padHeight?: number }) {
  const t = useTranslations("consent");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [signer, setSigner] = useState("");
  const [typed, setTyped] = useState("");
  const [drawn, setDrawn] = useState("");
  const message = error instanceof ApiError ? error.message : "";

  function submit(event: FormEvent) {
    event.preventDefault();
    const signature = drawn ? { method: "drawn" as const, data: drawn } : typed.trim() ? { method: "typed" as const, data: typed.trim() } : null;
    onSubmit({
      signer,
      signature,
      answers: form.fields.filter((field) => field.type !== "signature").map((field) => ({ fieldId: field.id, value: answers[field.id] ?? "" })),
    });
  }

  return (
    <form className="grid max-w-full gap-3" onSubmit={submit}>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      {form.fields.filter((field) => field.type !== "signature").map((field) => (
        <Answer key={field.id} field={field} value={answers[field.id] ?? ""} onChange={(value) => setAnswers((current) => ({ ...current, [field.id]: value }))} />
      ))}
      <div className="space-y-1.5">
        <Label htmlFor="form-signer">{t("signer")}</Label>
        <Input id="form-signer" value={signer} onChange={(event) => setSigner(event.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="form-typed">{t("typedSignature")}</Label>
        <Input id="form-typed" value={typed} onChange={(event) => setTyped(event.target.value)} />
      </div>
      <SignatureCanvas label={t("drawnSignature")} onChange={setDrawn} height={padHeight} />
      <Button type="submit" disabled={pending}>{t("sign")}</Button>
    </form>
  );
}

function Answer({ field, value, onChange }: { field: FormField; value: string; onChange: (value: string) => void }) {
  const t = useTranslations("consent");
  const id = `answer-${field.id}`;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{field.label}</Label>
      {field.type === "long" ? (
        <textarea id={id} className="min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" value={value} onChange={(event) => onChange(event.target.value)} />
      ) : field.type === "yesno" ? (
        <select id={id} className={control} value={value} onChange={(event) => onChange(event.target.value)}>
          <option value="">{t("choose")}</option>
          <option value="Yes">{t("yes")}</option>
          <option value="No">{t("no")}</option>
        </select>
      ) : field.type === "choice" ? (
        <select id={id} className={control} value={value} onChange={(event) => onChange(event.target.value)}>
          <option value="">{t("choose")}</option>
          {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      ) : (
        <Input id={id} type={field.type === "date" ? "date" : "text"} value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </div>
  );
}
