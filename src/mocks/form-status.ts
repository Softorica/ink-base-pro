import { db } from "@/mocks/db";
import type { IssuedForm } from "@/schemas/forms";

function consentExpired(item: IssuedForm) {
  if (item.expiresAt) {
    return Date.parse(item.expiresAt) <= Date.now();
  }
  if (!item.signedAt) {
    return false;
  }
  return Date.now() - Date.parse(item.signedAt) > 365 * 24 * 60 * 60 * 1000;
}

export function formStatus(item: IssuedForm, currentVersion: number) {
  if (item.versionNumber < currentVersion) {
    return "outdated" as const;
  }
  return item.signedAt ? "signed" as const : "pending" as const;
}

export function bookingConsent(organizationId: string, bookingId: string) {
  const issued = db.issuedForms.filter((item) => item.organizationId === organizationId && item.bookingId === bookingId);
  const templateIds = [...new Set(issued.map((item) => item.templateId))];
  const statuses = templateIds.map((templateId) => {
    const template = db.formTemplates.find((entry) => entry.id === templateId);
    const current = template?.currentVersion ?? 0;
    const group = issued.filter((item) => item.templateId === templateId);
    if (group.some((item) => item.versionNumber === current && item.revokedAt)) {
      return "revoked" as const;
    }
    if (group.some((item) => item.versionNumber === current && item.signedAt && consentExpired(item))) {
      return "expired" as const;
    }
    if (group.some((item) => item.versionNumber === current && item.signedAt)) {
      return "signed" as const;
    }
    if (group.some((item) => formStatus(item, current) === "outdated")) {
      return "outdated" as const;
    }
    return "pending" as const;
  });
  if (statuses.includes("revoked")) {
    return "revoked" as const;
  }
  if (statuses.includes("expired")) {
    return "expired" as const;
  }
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
