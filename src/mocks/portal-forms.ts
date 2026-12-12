import { denied, failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { presentIssued } from "@/mocks/form-api";
import { signIssued } from "@/mocks/form-sign";
import { formStatus } from "@/mocks/form-status";
import { issuedFormSchema } from "@/schemas/forms";

import { portalClient } from "./portal-access";

const OUTDATED = "This form is outdated. A new signature is required.";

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
  const current = currentVersion(found.item.templateId, found.item.versionNumber);
  if (formStatus(found.item, current) !== "outdated") {
    return failure("VALIDATION", OUTDATED, { form: ["current"] });
  }
  const template = db.formTemplates.find((item) => item.id === found.item.templateId);
  const version = template?.versions.find((item) => item.number === current);
  if (!template || !version) {
    return failure("NOT_FOUND", "That form was not found.", { id: ["Unknown id"] });
  }
  const created = issuedFormSchema.parse({
    id: `frm_${crypto.randomUUID().slice(0, 8)}`,
    organizationId: found.item.organizationId,
    templateId: template.id,
    versionNumber: current,
    clientId: found.item.clientId,
    bookingId: found.item.bookingId,
    token: `sign_${crypto.randomUUID().slice(0, 8)}`,
    consentText: version.consentText,
    fields: version.fields,
  });
  db.issuedForms.push(created);
  saveMockRecords();
  return { data: presentIssued(created, false) };
}
