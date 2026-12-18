"use client";

import { useTranslations } from "next-intl";

import { StudioArt, type ArtName } from "@/components/illustrations/studio-art";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type EmptyStateProps = {
  title?: string;
  description?: string;
  art?: ArtName;
};

export function EmptyState({ title, description, art = "generic" }: EmptyStateProps) {
  const t = useTranslations("states");

  return (
    <Card>
      <CardHeader>
        <StudioArt name={art} />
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
