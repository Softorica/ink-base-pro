"use client";

import { useTranslations } from "next-intl";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PermissionDenied() {
  const t = useTranslations("states");

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("deniedTitle")}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">{t("deniedBody")}</p>
      </CardContent>
    </Card>
  );
}
