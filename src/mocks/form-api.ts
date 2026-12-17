import { can } from "@/lib/permissions";
import { denied, failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { signIssued } from "@/mocks/form-sign";
import { formStatus } from "@/mocks/form-status";
import { createTemplate, issueTemplate, publishTemplate } from "@/mocks/form-templates";
import { issuedFormSchema, type FormTemplate, type IssuedForm } from "@/schemas/forms";
import { useSessionStore } from "@/stores/session-store";

export function handleForms(path: string, method: string, body: unknown) {
  const url = new URL(path, "http://mock.local");
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts[1] === "sign") {
    return publicForm(parts[2] ?? "", method, body);
  }
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.forms")) {
    return denied();
  }
  if (parts[1] === "issued") {
    return staffIssued(parts[2] ?? "", parts[3] ?? "", method, body, session.organizationId);
  }
  if (method === "GET" && parts.length === 1) {
    return list(session.organizationId, url.searchParams.get("clientId") ?? "");
  }
  if (method === "POST" && parts.length === 1) {
    return can(session.role, "studio.consent.edit") ? createTemplate(session.organizationId, body) : denied();
  }
  const template = db.formTemplates.find((item) => item.id === parts[1]);
  if (!template || template.organizationId !== session.organizationId) {
    return template ? denied() : missing();
  }
  const editable = can(session.role, "studio.consent.edit");
  if (method === "GET") {
    return { data: templateView(template, editable) };
  }
  if (method === "POST" && parts[2] === "publish") {
    if (!editable) {
      return denied();
    }
    const result = publishTemplate(template, body);
    return "error" in result ? result : { data: templateView(template, true) };
  }
  if (method === "POST" && parts[2] === "issue") {
    return issueTemplate(template, body);
  }
  return missing();
}

function publicForm(token: string, method: string, body: unknown) {
  const item = db.issuedForms.find((entry) => entry.token === token);
  if (!item) {
    return missing();
  }
  if (method === "POST") {
    const result = signIssued(item, body, currentVersion(item));
    return "error" in result ? result : { data: presentIssued(item, false) };
  }
  return method === "GET" ? { data: presentIssued(item, false) } : missing();
}

function staffIssued(id: string, action: string, method: string, body: unknown, organizationId: string) {
  const item = db.issuedForms.find((entry) => entry.id === id);
  if (!item || item.organizationId !== organizationId) {
    return item ? denied() : missing();
  }
  if (method === "GET") {
    return { data: presentIssued(item, true) };
  }
  if (method === "POST" && action === "revoke") {
    if (!item.signedAt || item.revokedAt) {
      return failure("VALIDATION", "Consent was revoked.", { consent: ["revoked"] });
    }
    item.revokedAt = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
    saveMockRecords();
    return { data: presentIssued(item, true) };
  }
  if (method === "POST" && action === "sign") {
    const result = signIssued(item, body, currentVersion(item));
    return "error" in result ? result : { data: presentIssued(item, true) };
  }
  return missing();
}

function list(organizationId: string, clientId: string) {
  return {
    data: {
      templates: db.formTemplates.filter((item) => item.organizationId === organizationId).map((item) => ({
        id: item.id,
        name: item.name,
        currentVersion: item.currentVersion,
      })),
      issued: db.issuedForms
        .filter((item) => item.organizationId === organizationId && (!clientId || item.clientId === clientId))
        .map((item) => ({
          id: item.id,
          templateName: templateName(item.templateId),
          clientId: item.clientId,
          clientName: clientName(item.clientId),
          bookingId: item.bookingId,
          status: formStatus(item, currentVersion(item)),
          versionNumber: item.versionNumber,
        })),
    },
  };
}

function templateView(template: FormTemplate, canEdit: boolean) {
  return {
    ...template,
    canEdit,
    clients: db.clients
      .filter((item) => item.organizationId === template.organizationId && !item.archived)
      .map((item) => ({ id: item.id, name: item.displayName })),
    bookings: db.bookings
      .filter((item) => item.organizationId === template.organizationId)
      .map((item) => ({ id: item.id, clientId: item.clientId, label: `${clientName(item.clientId)} · ${item.startsAt.slice(0, 10)}` })),
  };
}

export function presentIssued(item: IssuedForm, staff: boolean) {
  return {
    ...item,
    templateName: templateName(item.templateId),
    clientName: clientName(item.clientId),
    status: formStatus(item, currentVersion(item)),
    canPrint: staff && Boolean(item.signedAt),
  };
}

export function reissueOutdated(item: IssuedForm) {
  const current = currentVersion(item);
  if (formStatus(item, current) !== "outdated") {
    return failure("VALIDATION", "This form is outdated. A new signature is required.", { form: ["current"] });
  }
  const template = db.formTemplates.find((entry) => entry.id === item.templateId);
  const version = template?.versions.find((entry) => entry.number === current);
  if (!template || !version) {
    return missing();
  }
  const created = issuedFormSchema.parse({
    id: `frm_${crypto.randomUUID().slice(0, 8)}`,
    organizationId: item.organizationId,
    templateId: template.id,
    versionNumber: current,
    clientId: item.clientId,
    bookingId: item.bookingId,
    token: `sign_${crypto.randomUUID().slice(0, 8)}`,
    consentText: version.consentText,
    fields: version.fields,
  });
  db.issuedForms.push(created);
  saveMockRecords();
  return { data: created };
}

function currentVersion(item: IssuedForm) {
  return db.formTemplates.find((entry) => entry.id === item.templateId)?.currentVersion ?? item.versionNumber;
}

function templateName(id: string) {
  return db.formTemplates.find((item) => item.id === id)?.name ?? "";
}

function clientName(id: string) {
  return db.clients.find((item) => item.id === id)?.displayName ?? id;
}

function missing() {
  return failure("NOT_FOUND", "That form was not found.", { id: ["Unknown id"] });
}
