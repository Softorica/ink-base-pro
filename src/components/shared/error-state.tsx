"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

type ErrorStateProps = {
  message?: string;
  onRetry: () => void;
};

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const t = useTranslations("states");

  return (
    <Card>
      <CardHeader>
        <h1 className="text-lg font-semibold">{t("errorTitle")}</h1>
      </CardHeader>
      {message ? (
        <CardContent>
          <p className="text-muted-foreground">{message}</p>
        </CardContent>
      ) : null}
      <CardFooter>
        <Button type="button" onClick={onRetry}>
          {t("retry")}
        </Button>
      </CardFooter>
    </Card>
  );
}
