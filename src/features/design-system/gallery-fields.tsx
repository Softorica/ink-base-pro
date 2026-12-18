"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { SectionCard } from "@/components/shared/section-card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export function GalleryFields() {
  const t = useTranslations("design");
  const [on, setOn] = useState(false);
  return (
    <SectionCard title={t("fields")}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="design-name">{t("name")}</Label>
          <Input id="design-name" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="design-choice">{t("choice")}</Label>
          <Select id="design-choice" defaultValue="first">
            <option value="first">{t("one")}</option>
            <option value="second">{t("two")}</option>
          </Select>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="design-notes">{t("notes")}</Label>
          <Textarea id="design-notes" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="design-invalid">{t("name")}</Label>
          <Input id="design-invalid" aria-invalid="true" defaultValue="" />
        </div>
        <label className="flex items-center gap-2 text-sm" htmlFor="design-agree">
          <Checkbox id="design-agree" />
          {t("agree")}
        </label>
        <label className="flex items-center gap-2 text-sm" htmlFor="design-switch">
          <Switch id="design-switch" checked={on} onCheckedChange={setOn} />
          {t("alerts")}
        </label>
      </div>
    </SectionCard>
  );
}
