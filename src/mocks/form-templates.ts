import { failure, stamp } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { FIELD_PURPOSES, FIELD_TYPES, formTemplateSchema, issuedFormSchema, type FormField, type FormTemplate } from "@/schemas/forms";
import { deliverMail } from "@/mocks/notify";

const TYPES = new Set<string>(FIELD_TYPES);
const PURPOSES = new Set<string>(FIELD_PURPOSES);

export function readDraft(body: unknown) {
  const record = body && typeof body === "object" ? body as Record<string, unknown> : {};
  const name = String(record.name ?? "").trim();
  const consentText = String(record.consentText ?? "").trim();
  const fields = Array.isArray(record.fields) ? record.fields : [];
  if (!name) {
    return failure("VALIDATION", "Enter a template name.", { name: ["nameRequired"] });
  }
  if (!consentText) {
    return failure("VALIDATION", "Enter the consent text.", { consentText: ["consentRequired"] });
  }
  const parsed: FormField[] = [];
  for (const item of fields) {
    const row = item && typeof item === "object" ? item as Record<string, unknown> : {};
    const label = String(row.label ?? "").trim();
    const type = String(row.type ?? "");
    const purpose = String(row.purpose ?? "answer");
    const options = Array.isArray(row.options) ? row.options.map((option) => String(option).trim()).filter(Boolean) : [];
    if (!label) {
      return failure("VALIDATION", "Add a field label.", { label: ["labelRequired"] });
    }
    if (!TYPES.has(type) || !PURPOSES.has(purpose)) {
      return failure("VALIDATION", "Choose a field type.", { type: ["typeRequired"] });
    }
    if (type === "choice" && options.length < 2) {
      return failure("VALIDATION", "Add at least two choices.", { options: ["choicesRequired"] });
    }
    parsed.push({
      id: String(row.id || `fld_${crypto.randomUUID().slice(0, 8)}`),
      label,
      type: type as FormField["type"],
      required: Boolean(row.required),
      purpose: purpose as FormField["purpose"],
      options,
    });
  }
  if (parsed.length === 0) {
    return failure("VALIDATION", "Add a field.", { fields: ["required"] });
  }
  return { name, consentText, fields: parsed };
}

export function publishTemplate(template: FormTemplate, body: unknown) {
  const draft = readDraft(body);
  if ("error" in draft) {
    return draft;
  }
  const number = template.currentVersion + 1;
  template.name = draft.name;
  template.consentText = draft.consentText;
  template.fields = draft.fields;
  template.versions.push({
    number,
    publishedAt: stamp(),
    consentText: draft.consentText,
    fields: draft.fields.map((item) => ({ ...item, options: [...item.options] })),
  });
  template.currentVersion = number;
  saveMockRecords();
  return { data: template.id };
}

export function createTemplate(organizationId: string, body: unknown) {
  const draft = readDraft(body);
  if ("error" in draft) {
    return draft;
  }
  const template = formTemplateSchema.parse({
    id: `tmpl_${crypto.randomUUID().slice(0, 8)}`,
    organizationId,
    name: draft.name,
    consentText: draft.consentText,
    fields: draft.fields,
    currentVersion: 0,
    versions: [],
  });
  db.formTemplates.push(template);
  const published = publishTemplate(template, body);
  return "error" in published ? published : { data: { id: template.id } };
}

export function issueTemplate(template: FormTemplate, body: unknown) {
  if (template.currentVersion < 1) {
    return failure("VALIDATION", "Publish the form before sending it.", { version: ["required"] });
  }
  const record = body && typeof body === "object" ? body as Record<string, unknown> : {};
  const clientId = String(record.clientId ?? "");
  const bookingId = String(record.bookingId ?? "");
  const client = db.clients.find((item) => item.id === clientId && item.organizationId === template.organizationId && !item.archived);
  if (!client) {
    return failure("VALIDATION", "Choose a client.", { clientId: ["clientRequired"] });
  }
  const booking = bookingId ? db.bookings.find((item) => item.id === bookingId && item.organizationId === template.organizationId) : null;
  if (bookingId && (!booking || booking.clientId !== client.id)) {
    return failure("VALIDATION", "Choose a booking for this client.", { bookingId: ["invalid"] });
  }
  const version = template.versions.find((item) => item.number === template.currentVersion);
  if (!version) {
    return failure("VALIDATION", "Publish the form before sending it.", { version: ["required"] });
  }
  const token = `tok_${crypto.randomUUID().slice(0, 8)}`;
  const issued = issuedFormSchema.parse({
    id: `frm_${crypto.randomUUID().slice(0, 8)}`,
    organizationId: template.organizationId,
    templateId: template.id,
    versionNumber: version.number,
    clientId: client.id,
    bookingId,
    token,
    consentText: version.consentText,
    fields: version.fields,
  });
  db.issuedForms.push(issued);
  saveMockRecords();
  deliverMail({ organizationId: template.organizationId, to: client.contact.email, kind: "form", href: `/forms/sign/${token}`, event: "form-request", transactional: true, clientId: client.id });
  return { data: { id: issued.id, href: `/forms/sign/${token}` } };
}
