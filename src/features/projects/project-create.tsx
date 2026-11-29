"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { FormField } from "@/components/shared/form-field";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCreateProject, useProjectList } from "@/features/projects/use-projects";
import { ApiError } from "@/lib/api/client";
import { projectFieldErrors } from "@/schemas/projects";

const control = "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm";

export function ProjectCreate() {
  const t = useTranslations("projects");
  const router = useRouter();
  const query = useProjectList({ search: "", status: "", artist: "", clientId: "" });
  const create = useCreateProject();
  const [clientId, setClientId] = useState("");
  const [style, setStyle] = useState("");
  const [size, setSize] = useState("");
  const [placement, setPlacement] = useState("");
  const [estimate, setEstimate] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (query.error instanceof ApiError && query.error.code === "FORBIDDEN") {
    return <PermissionDenied />;
  }
  if (query.isLoading) {
    return <LoadingState />;
  }
  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const fields = projectFieldErrors({ clientId, style, size, placement, estimate });
    const next: Record<string, string> = {};
    for (const [key, codes] of Object.entries(fields)) {
      const code = codes[0];
      if (code) {
        next[key] = code;
      }
    }
    setErrors(next);
    if (Object.keys(next).length === 0) {
      create.mutate({ clientId, style, size, placement, estimate }, { onSuccess: (id) => router.push(`/projects/${id}`) });
    }
  }

  return (
    <div className="space-y-4">
      <Link href="/projects" className="text-sm text-primary">{t("back")}</Link>
      <h1 className="text-xl font-semibold">{t("create")}</h1>
      <form className="grid gap-3 sm:grid-cols-2" onSubmit={submit}>
        <FormField id="project-client" label={t("client")} error={errors.clientId ? t(errors.clientId) : undefined}>
          <select id="project-client" className={control} value={clientId} onChange={(event) => setClientId(event.target.value)}>
            <option value="">{t("chooseClient")}</option>
            {query.data.clients.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </FormField>
        <FormField id="project-style" label={t("style")} error={errors.style ? t(errors.style) : undefined}>
          <Input id="project-style" value={style} onChange={(event) => setStyle(event.target.value)} />
        </FormField>
        <FormField id="project-size" label={t("size")} error={errors.size ? t(errors.size) : undefined}>
          <Input id="project-size" value={size} onChange={(event) => setSize(event.target.value)} />
        </FormField>
        <FormField id="project-placement" label={t("placement")} error={errors.placement ? t(errors.placement) : undefined}>
          <Input id="project-placement" value={placement} onChange={(event) => setPlacement(event.target.value)} />
        </FormField>
        <FormField id="project-estimate" label={t("estimate")} error={errors.estimate ? t(errors.estimate) : undefined}>
          <Input id="project-estimate" inputMode="numeric" value={estimate} onChange={(event) => setEstimate(event.target.value)} />
        </FormField>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={create.isPending}>{t("create")}</Button>
        </div>
      </form>
    </div>
  );
}
