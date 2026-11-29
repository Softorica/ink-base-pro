"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { ClientForm } from "@/features/clients/client-form";
import { useCreateClient } from "@/features/clients/use-clients";
import { ApiError } from "@/lib/api/client";

export function ClientCreate() {
  const t = useTranslations("clients");
  const router = useRouter();
  const create = useCreateClient();
  const serverErrors = create.error instanceof ApiError ? firstCode(create.error.fields) : {};

  return (
    <div className="space-y-4">
      <Link href="/clients" className="text-sm text-primary">{t("back")}</Link>
      <header>
        <h1 className="text-xl font-semibold">{t("create")}</h1>
      </header>
      <ClientForm
        submitLabel={t("create")}
        pending={create.isPending}
        serverErrors={serverErrors}
        onSubmit={(input) => create.mutate(input, { onSuccess: (id) => router.push(`/clients/${id}`) })}
      />
    </div>
  );
}

function firstCode(fields: Record<string, string[]>) {
  const next: Record<string, string> = {};
  for (const [key, codes] of Object.entries(fields)) {
    const code = codes[0];
    if (code) {
      next[key] = code;
    }
  }
  return next;
}
