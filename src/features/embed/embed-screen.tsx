"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { FormField } from "@/components/shared/form-field";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { embedSnippet } from "@/features/embed/embed-code";
import { useEmbed, useSaveEmbed } from "@/features/embed/use-embed";
import { PublicStudio } from "@/features/public-studio/public-studio";
import { ApiError } from "@/lib/api/client";
import { EMBED_SIZES, EMBED_THEMES, originIssue, type EmbedSettings } from "@/schemas/embed";
import type { PublicStudioView } from "@/schemas/public-studio";

export function EmbedScreen() {
  const query = useEmbed();
  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  return <EmbedForm settings={query.data.settings} view={query.data.view} />;
}

function EmbedForm({ settings, view }: { settings: EmbedSettings; view: PublicStudioView }) {
  const t = useTranslations("publicSite");
  const save = useSaveEmbed();
  const [theme, setTheme] = useState(settings.theme);
  const [size, setSize] = useState(settings.size);
  const [origin, setOrigin] = useState(settings.origin);
  const [branchId, setBranchId] = useState(settings.branchId);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [snippet, setSnippet] = useState("");

  async function copy() {
    const issue = originIssue(origin);
    if (issue) {
      setError(issue);
      setNotice("");
      return;
    }
    setError("");
    const next = { theme, size, origin, branchId };
    try {
      await save.mutateAsync(next);
      const code = embedSnippet(window.location.origin, view.slug, next);
      await navigator.clipboard.writeText(code);
      setSnippet(code);
      setNotice(t("copied"));
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.fields.origin?.[0] ?? "origin");
      }
    }
  }

  return (
    <div className="min-w-0 space-y-4">
      <header>
        <h1 className="text-xl font-semibold">{t("embedTitle")}</h1>
        <p className="text-sm text-muted-foreground">{t("embedSummary")}</p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="embed-theme">{t("theme")}</Label>
          <select id="embed-theme" className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={theme} onChange={(event) => setTheme(event.target.value as EmbedSettings["theme"])}>
            {EMBED_THEMES.map((item) => <option key={item} value={item}>{t(item)}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="embed-size">{t("size")}</Label>
          <select id="embed-size" className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={size} onChange={(event) => setSize(event.target.value as EmbedSettings["size"])}>
            {EMBED_SIZES.map((item) => <option key={item} value={item}>{t(item)}</option>)}
          </select>
        </div>
        <FormField id="embed-origin" label={t("origin")} error={error}>
          <Input id="embed-origin" value={origin} aria-invalid={Boolean(error)} onChange={(event) => setOrigin(event.target.value)} />
        </FormField>
        <div className="space-y-1.5">
          <Label htmlFor="embed-branch">{t("branch")}</Label>
          <select id="embed-branch" className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={branchId} onChange={(event) => setBranchId(event.target.value)}>
            <option value="">{t("allBranches")}</option>
            {view.branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
          </select>
        </div>
      </div>
      <Button type="button" disabled={save.isPending} onClick={() => void copy()}>{t("copy")}</Button>
      {notice ? <p className="text-sm">{notice}</p> : null}
      <FormField id="embed-code" label={t("code")}>
        <textarea id="embed-code" readOnly className="h-24 w-full max-w-full break-all rounded-md border border-input bg-transparent px-3 py-2 text-sm" value={snippet} />
      </FormField>
      {!view.published ? <p className="text-sm text-muted-foreground">{t("unpublishedNote")}</p> : null}
      <section aria-label={t("preview")} className="min-w-0 space-y-2">
        <h2 className="text-sm font-semibold">{t("preview")}</h2>
        <PublicStudio view={view} theme={theme} branchId={branchId} />
      </section>
    </div>
  );
}
