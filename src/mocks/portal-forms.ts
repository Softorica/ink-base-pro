import { denied } from "@/mocks/booking-access";
import { db } from "@/mocks/db";
import { presentIssued, reissueOutdated } from "@/mocks/form-api";
import { signIssued } from "@/mocks/form-sign";
import { formStatus } from "@/mocks/form-status";

import { portalClient } from "./portal-access";

function currentVersion(templateId: string, fallback: number) {
  return db.formTemplates.find((item) => item.id === templateId)?.currentVersion ?? fallback;
}

function owned(id: string) {
  const access = portalClient("client.forms");
  if ("error" in access) {
    return access;
  }
  const item = db.issuedForms.find((entry) => entry.id === id);
  if (!item || item.clientId !== access.client.id || item.organizationId !== access.client.organizationId) {
    return denied();
  }
  return { item, client: access.client };
}

export function listPortalForms() {
  const access = portalClient("client.forms");
  if ("error" in access) {
    return access;
  }
  return {
    data: {
      forms: db.issuedForms
        .filter((item) => item.clientId === access.client.id && item.organizationId === access.client.organizationId)
        .map((item) => ({
          id: item.id,
          templateName: db.formTemplates.find((entry) => entry.id === item.templateId)?.name ?? "",
          status: formStatus(item, currentVersion(item.templateId, item.versionNumber)),
          versionNumber: item.versionNumber,
        })),
    },
  };
}

export function portalForm(id: string) {
  const found = owned(id);
  if ("error" in found) {
    return found;
  }
  return { data: presentIssued(found.item, false) };
}

export function signPortalForm(id: string, body: unknown) {
  const found = owned(id);
  if ("error" in found) {
    return found;
  }
  const result = signIssued(found.item, body, currentVersion(found.item.templateId, found.item.versionNumber));
  return "error" in result ? result : { data: presentIssued(found.item, false) };
}

export function resignPortalForm(id: string) {
  const found = owned(id);
  if ("error" in found) {
    return found;
  }
  const created = reissueOutdated(found.item);
  return "error" in created ? created : { data: presentIssued(created.data, false) };
}
