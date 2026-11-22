"use client";

import { useTranslations } from "next-intl";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NO_SCREEN } from "@/lib/navigation";

type PlaceholderPageProps = {
  title: string;
  moduleName: string;
  screenId: string;
  detail?: string;
};

export function PlaceholderPage({ title, moduleName, screenId, detail }: PlaceholderPageProps) {
  const t = useTranslations("states");
  const screen =
    screenId === NO_SCREEN ? t("noScreen") : t("plannedScreen", { screenId });

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <h1 className="text-2xl font-medium">{title}</h1>
        <p className="text-sm text-muted-foreground">{moduleName}</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>{detail ?? t("comingSoon", { module: moduleName })}</CardTitle>
        </CardHeader>
        {detail ? null : (
          <CardContent>
            <p className="text-muted-foreground">{screen}</p>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
