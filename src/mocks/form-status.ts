import { db } from "@/mocks/db";
import type { IssuedForm } from "@/schemas/forms";

export function formStatus(item: IssuedForm, currentVersion: number) {
  if (item.versionNumber < currentVersion) {
    return "outdated" as const;
  }
  return item.signedAt ? "signed" as const : "pending" as const;
}

export function bookingConsent(organizationId: string, bookingId: string) {
  const statuses = db.issuedForms
    .filter((item) => item.organizationId === organizationId && item.bookingId === bookingId)
    .map((item) => {
      const template = db.formTemplates.find((entry) => entry.id === item.templateId);
      return formStatus(item, template?.currentVersion ?? item.versionNumber);
    });
  if (statuses.includes("outdated")) {
    return "outdated" as const;
  }
  if (statuses.includes("pending")) {
    return "pending" as const;
  }
  if (statuses.includes("signed")) {
    return "signed" as const;
  }
  return "" as const;
}
