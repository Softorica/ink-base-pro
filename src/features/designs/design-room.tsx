"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAddVersion, useApproveDesign, useDesignComment, useRequestApproval } from "@/features/projects/use-projects";
import { ApiError } from "@/lib/api/client";
import type { ProjectDetail } from "@/schemas/projects";

const mockTools = process.env.NEXT_PUBLIC_MOCK_TOOLS === "1";

export function DesignRoom({ project, sharedNotes }: { project: ProjectDetail; sharedNotes: string[] }) {
  const t = useTranslations("projects");
  const versions = useAddVersion(project.id);
  const request = useRequestApproval(project.id);
  const approve = useApproveDesign(project.id);
  const comment = useDesignComment(project.id);
  const [notes, setNotes] = useState("");
  const [shared, setShared] = useState(false);
  const [alert, setAlert] = useState("");
  const message = approve.error instanceof ApiError ? approve.error.message : alert;

  function addVersion(event: FormEvent) {
    event.preventDefault();
    versions.mutate({ notes, shared }, { onSuccess: () => { setNotes(""); setShared(false); } });
  }

  return (
    <section className="space-y-3" aria-label={t("designs")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{t("designs")}</h2>
        <Button type="button" variant="outline" disabled={request.isPending} onClick={() => request.mutate(undefined, { onSuccess: () => setAlert(t("approvalRequested")) })}>{t("requestApproval")}</Button>
      </div>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      {project.approval ? (
        <p data-testid="approval-record" className="text-sm">
          {t("approvedBy", { name: project.clientName, hash: project.approval.hash, at: project.approval.at })}
        </p>
      ) : null}
      <ul className="space-y-3">
        {project.designs.map((design) => (
          <li key={design.id}>
            <section aria-label={`${t("version")} ${design.number}`} className="rounded-md border border-border p-3 text-sm">
            <p className="font-medium">{t("version")} {design.number}</p>
            <p>{design.notes}</p>
            <p data-testid={design.number === project.designs.at(-1)?.number ? "design-hash" : undefined}>{design.hash}</p>
            <p className="text-muted-foreground">{design.shared ? t("sharedFlag") : t("privateFlag")}</p>
            <ul className="mt-2 space-y-1">
              {design.comments.map((item) => <li key={item.id}>{item.body}</li>)}
            </ul>
            <CommentBox id={design.id} onSubmit={(body) => comment.mutate({ designId: design.id, body })} />
            {mockTools ? (
              <Button type="button" variant="outline" className="mt-2" disabled={approve.isPending} onClick={() => approve.mutate(design.id)}>{t("simulate")}</Button>
            ) : null}
            </section>
          </li>
        ))}
      </ul>
      <div>
        <h3 className="mb-2 text-sm font-semibold">{t("sharedList")}</h3>
        <ul aria-label={t("sharedList")} className="space-y-1 text-sm">
          {sharedNotes.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </div>
      <form aria-label={t("versionDesign")} className="grid gap-3 sm:grid-cols-2" onSubmit={addVersion}>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="version-notes">{t("versionNotes")}</Label>
          <Input id="version-notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
        </div>
        <label className="flex items-center gap-2 text-sm" htmlFor="version-shared">
          <input id="version-shared" type="checkbox" className="size-4 accent-primary" checked={shared} onChange={(event) => setShared(event.target.checked)} />
          {t("shareWithClient")}
        </label>
        <Button type="submit" disabled={versions.isPending}>{t("versionDesign")}</Button>
      </form>
    </section>
  );
}

function CommentBox({ id, onSubmit }: { id: string; onSubmit: (body: string) => void }) {
  const t = useTranslations("projects");
  const [body, setBody] = useState("");
  return (
    <form className="mt-2 flex flex-wrap gap-2" onSubmit={(event) => { event.preventDefault(); onSubmit(body); setBody(""); }}>
      <Label htmlFor={`design-comment-${id}`} className="sr-only">{t("comment")}</Label>
      <Input id={`design-comment-${id}`} value={body} onChange={(event) => setBody(event.target.value)} />
      <Button type="submit" variant="outline">{t("addComment")}</Button>
    </form>
  );
}
