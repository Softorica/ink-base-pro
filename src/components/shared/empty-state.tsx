"use client";

import { useTranslations } from "next-intl";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type EmptyStateProps = {
  title?: string;
  description?: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  const t = useTranslations("states");

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title ?? t("emptyTitle")}</CardTitle>
      </CardHeader>
      {description ? (
        <CardContent>
          <p className="text-muted-foreground">{description}</p>
        </CardContent>
      ) : null}
    </Card>
  );
}
