"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { imageFromFile } from "@/features/profile/image-file";
import type { ProfileInput } from "@/schemas/onboarding";

const emptyPiece = { title: "", category: "", gallery: "Main", coverName: "", coverUrl: "", consent: false };

export function PortfolioEditor({ value, onChange }: { value: ProfileInput; onChange: (next: ProfileInput) => void }) {
  const t = useTranslations("profile");
  const forms = useTranslations("forms.errors");
  const [piece, setPiece] = useState(emptyPiece);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function add() {
    const nextErrors: Record<string, string> = {};
    if (piece.title.trim().length < 2) {
      nextErrors.title = "required";
    }
    if (!piece.category.trim()) {
      nextErrors.category = "required";
    }
    if (!piece.consent) {
      nextErrors.consent = "consent";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    onChange({
      ...value,
      portfolio: [
        ...value.portfolio,
        {
          id: crypto.randomUUID(),
          title: piece.title.trim(),
          category: piece.category.trim(),
          gallery: piece.gallery.trim() || "Main",
          coverName: piece.coverName,
          coverUrl: piece.coverUrl,
          consent: true,
        },
      ],
    });
    setPiece(emptyPiece);
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    const current = value.portfolio[index];
    const swap = value.portfolio[target];
    if (!current || !swap) {
      return;
    }
    const portfolio = value.portfolio.slice();
    portfolio[index] = swap;
    portfolio[target] = current;
    onChange({ ...value, portfolio });
  }

  return (
    <section aria-labelledby="portfolio-heading" className="space-y-3 rounded-md border border-border p-3">
      <h2 id="portfolio-heading" className="text-sm font-semibold">{t("portfolio")}</h2>
      {value.portfolio.length === 0 ? <p className="text-sm text-muted-foreground">{t("portfolioEmpty")}</p> : null}
      <ul aria-label={t("portfolio")} className="space-y-2">
        {value.portfolio.map((item, index) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border p-2 text-sm">
            <span>{item.title} · {item.category} · {item.gallery}</span>
            <span className="flex gap-2">
              <Button type="button" variant="outline" disabled={index === 0} onClick={() => move(index, -1)}>{t("moveUp", { title: item.title })}</Button>
              <Button type="button" variant="outline" disabled={index === value.portfolio.length - 1} onClick={() => move(index, 1)}>{t("moveDown", { title: item.title })}</Button>
            </span>
          </li>
        ))}
      </ul>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField id="piece-title" label={t("pieceTitle")} error={errors.title}>
          <Input id="piece-title" value={piece.title} onChange={(event) => setPiece({ ...piece, title: event.target.value })} />
        </FormField>
        <FormField id="piece-category" label={t("pieceCategory")} error={errors.category}>
          <Input id="piece-category" value={piece.category} onChange={(event) => setPiece({ ...piece, category: event.target.value })} />
        </FormField>
        <FormField id="piece-gallery" label={t("gallery")}>
          <Input id="piece-gallery" value={piece.gallery} onChange={(event) => setPiece({ ...piece, gallery: event.target.value })} />
        </FormField>
        <FormField id="piece-cover" label={t("cover")}>
          <input id="piece-cover" className="block w-full max-w-full text-sm" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) {
              return;
            }
            const image = imageFromFile(file);
            setPiece({ ...piece, coverName: image.name, coverUrl: image.previewUrl });
          }} />
        </FormField>
      </div>
      {piece.coverUrl ? <span role="img" aria-label={piece.coverName} className="block h-16 w-16 rounded-md bg-cover" style={{ backgroundImage: `url("${piece.coverUrl}")` }} /> : null}
      <label className="flex items-center gap-2 text-sm" htmlFor="piece-consent">
        <input id="piece-consent" type="checkbox" className="size-4 accent-primary" checked={piece.consent} onChange={(event) => setPiece({ ...piece, consent: event.target.checked })} />
        {t("consent")}
      </label>
      {errors.consent ? <p className="text-sm text-destructive">{forms("consent")}</p> : null}
      <Button type="button" onClick={add}>{t("addPiece")}</Button>
    </section>
  );
}
