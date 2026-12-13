import { db } from "@/mocks/db";

export function featureOn(organizationId: string, key: "loyalty" | "reports-export") {
  const flag = db.flags.find((item) => item.key === key);
  if (!flag || flag.mode === "on") {
    return true;
  }
  if (flag.mode === "off") {
    return false;
  }
  const planId = db.subscriptions.find((item) => item.organizationId === organizationId)?.planId ?? "";
  if (flag.mode === "list") {
    return flag.tenants.includes(organizationId) || flag.plans.includes(planId);
  }
  const bucket = [...organizationId].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 100;
  return bucket < flag.percent;
}
