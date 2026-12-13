"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { z } from "zod";

import { AdminQuery } from "@/features/admin/admin-state";
import { PlanEditor } from "@/features/admin/plan-editor";
import { apiRequest } from "@/lib/api/client";

const schema = z.array(z.object({
  id: z.string(),
  name: z.string(),
  seats: z.number(),
  branches: z.number(),
  trialDays: z.number(),
  price: z.string(),
  features: z.string(),
}));

export function PlansScreen() {
  const t = useTranslations("admin");
  const query = useQuery({ queryKey: ["admin", "plans"], queryFn: () => apiRequest("/admin/plans").then((result) => schema.parse(result.data)) });
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{t("plans")}</h1>
      <AdminQuery query={query}>
        {(plans) => (
          <div className="grid gap-4 lg:grid-cols-3">
            {plans.map((plan) => <PlanEditor key={plan.id} plan={plan} />)}
          </div>
        )}
      </AdminQuery>
    </div>
  );
}
