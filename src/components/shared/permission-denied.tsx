"use client";

import { useTranslations } from "next-intl";

import { StudioArt } from "@/components/illustrations/studio-art";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function PermissionDenied() {
  const t = useTranslations("states");

  return (
    <Card>
      <CardHeader>
        <StudioArt name="generic" />
        <h1 className="text-lg font-semibold">{t("deniedTitle")}</h1>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">{t("deniedBody")}</p>
      </CardContent>
    </Card>
  );
}
