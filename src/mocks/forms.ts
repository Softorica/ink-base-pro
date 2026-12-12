import { formTemplateSchema, issuedFormSchema, type FormField, type FormTemplate, type IssuedForm } from "@/schemas/forms";

function ago(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().replace(/\.\d{3}Z$/, "Z");
}

function field(
  id: string,
  label: string,
  type: FormField["type"],
  required = false,
  purpose: FormField["purpose"] = "answer",
  options: string[] = [],
): FormField {
  return { id, label, type, required, purpose, options };
}

function consentFields(prefix: string, notes: boolean) {
  const rows = [
    field(`${prefix}_name`, "Full name", "short", true),
    field(`${prefix}_dob`, "Date of birth", "date", true, "dateOfBirth"),
    field(`${prefix}_health`, "I am in good health", "yesno", true),
    field(`${prefix}_guard`, "Guardian name", "short", false, "guardian"),
    field(`${prefix}_rel`, "Guardian relationship", "short", false, "guardian"),
    field(`${prefix}_sign`, "Signature", "signature", true),
  ];
  if (notes) {
    rows.splice(5, 0, field(`${prefix}_notes`, "Notes", "long"));
  }
  return rows;
}

function healthFields(prefix: string) {
  return [
    field(`${prefix}_all`, "Allergies", "short", true),
    field(`${prefix}_cond`, "Any medical conditions", "yesno", true),
    field(`${prefix}_skin`, "Skin type", "choice", true, "answer", ["Dry", "Oily", "Combination"]),
  ];
}

function template(
  id: string,
  organizationId: string,
  name: string,
  versions: { number: number; days: number; consentText: string; fields: FormField[] }[],
): FormTemplate {
  const latest = versions[versions.length - 1];
  return formTemplateSchema.parse({
    id,
    organizationId,
    name,
    consentText: latest?.consentText ?? "",
    fields: latest?.fields ?? [],
    currentVersion: latest?.number ?? 0,
    versions: versions.map((item) => ({
      number: item.number,
      publishedAt: ago(item.days),
      consentText: item.consentText,
      fields: item.fields,
    })),
  });
}

export const formTemplates: FormTemplate[] = [
  template("tmpl_nl_consent", "org_northline", "Tattoo consent", [
    { number: 1, days: 20, consentText: "I consent to the tattoo described for this visit.", fields: consentFields("nlc", false) },
    { number: 2, days: 2, consentText: "I consent to the tattoo and the aftercare instructions.", fields: consentFields("nlc", true) },
  ]),
  template("tmpl_nl_health", "org_northline", "Health questionnaire", [
    { number: 1, days: 12, consentText: "These answers are for the artist.", fields: healthFields("nlh") },
  ]),
  template("tmpl_hb_consent", "org_harbor", "Tattoo consent", [
    { number: 1, days: 18, consentText: "I consent to the tattoo described for this visit.", fields: consentFields("hbc", false) },
    { number: 2, days: 3, consentText: "I consent to the tattoo and the aftercare instructions.", fields: consentFields("hbc", true) },
  ]),
  template("tmpl_hb_health", "org_harbor", "Health questionnaire", [
    { number: 1, days: 9, consentText: "These answers are for the artist.", fields: healthFields("hbh") },
  ]),
];

function answerFor(item: FormField) {
  if (item.type === "yesno") {
    return "Yes";
  }
  if (item.type === "date") {
    return "1990-04-02";
  }
  if (item.type === "choice") {
    return item.options[0] ?? "";
  }
  return "On file";
}

function issue(input: {
  id: string;
  organizationId: string;
  templateId: string;
  versionNumber: number;
  clientId: string;
  bookingId?: string;
  token: string;
  signed?: { signer: string; days: number };
}): IssuedForm {
  const source = formTemplates.find((item) => item.id === input.templateId);
  const version = source?.versions.find((item) => item.number === input.versionNumber);
  const fields = version?.fields ?? [];
  const signed = input.signed;
  return issuedFormSchema.parse({
    ...input,
    bookingId: input.bookingId ?? "",
    consentText: version?.consentText ?? "",
    fields,
    answers: signed ? fields.filter((item) => item.type !== "signature").map((item) => ({ fieldId: item.id, value: answerFor(item) })) : [],
    signature: signed ? { method: "typed", data: signed.signer, signer: signed.signer } : null,
    signedAt: signed ? ago(signed.days) : null,
  });
}

export const issuedForms: IssuedForm[] = [
  issue({ id: "frm_nl_old", organizationId: "org_northline", templateId: "tmpl_nl_consent", versionNumber: 1, clientId: "cli_alex", bookingId: "bkg_nl_1", token: "sign_nl_old", signed: { signer: "Alex Rivera", days: 6 } }),
  issue({ id: "frm_nl_alex_wait", organizationId: "org_northline", templateId: "tmpl_nl_consent", versionNumber: 2, clientId: "cli_alex", bookingId: "bkg_nl_soon", token: "sign_nl_alex_wait" }),
  issue({ id: "frm_nl_pending", organizationId: "org_northline", templateId: "tmpl_nl_consent", versionNumber: 2, clientId: "cli_juniper", bookingId: "bkg_nl_2", token: "sign_nl_pending" }),
  issue({ id: "frm_nl_signed", organizationId: "org_northline", templateId: "tmpl_nl_consent", versionNumber: 2, clientId: "cli_sloane", token: "sign_nl_signed", signed: { signer: "Sloane Park", days: 1 } }),
  issue({ id: "frm_nl_health_wait", organizationId: "org_northline", templateId: "tmpl_nl_health", versionNumber: 1, clientId: "cli_miles", bookingId: "bkg_nl_3", token: "sign_nl_health" }),
  issue({ id: "frm_nl_h5", organizationId: "org_northline", templateId: "tmpl_nl_health", versionNumber: 1, clientId: "cli_alex", token: "sign_nl_h5", signed: { signer: "Alex Rivera", days: 4 } }),
  issue({ id: "frm_nl_h6", organizationId: "org_northline", templateId: "tmpl_nl_health", versionNumber: 1, clientId: "cli_juniper", token: "sign_nl_h6", signed: { signer: "Juniper Cole", days: 3 } }),
  issue({ id: "frm_nl_extra", organizationId: "org_northline", templateId: "tmpl_nl_consent", versionNumber: 2, clientId: "cli_sloane", token: "sign_nl_extra" }),
  issue({ id: "frm_nl_h8", organizationId: "org_northline", templateId: "tmpl_nl_health", versionNumber: 1, clientId: "cli_miles", token: "sign_nl_h8", signed: { signer: "Miles Ortiz", days: 2 } }),
  issue({ id: "frm_hb_old", organizationId: "org_harbor", templateId: "tmpl_hb_consent", versionNumber: 1, clientId: "cli_noah", bookingId: "bkg_hb_1", token: "sign_hb_old", signed: { signer: "Noah Bennett", days: 7 } }),
  issue({ id: "frm_hb_noah_wait", organizationId: "org_harbor", templateId: "tmpl_hb_consent", versionNumber: 2, clientId: "cli_noah", bookingId: "bkg_hb_soon", token: "sign_hb_noah_wait" }),
  issue({ id: "frm_hb_pending", organizationId: "org_harbor", templateId: "tmpl_hb_consent", versionNumber: 2, clientId: "cli_harper", bookingId: "bkg_hb_2", token: "sign_hb_pending" }),
  issue({ id: "frm_hb_signed", organizationId: "org_harbor", templateId: "tmpl_hb_consent", versionNumber: 2, clientId: "cli_eden", token: "sign_hb_signed", signed: { signer: "Eden Brooks", days: 1 } }),
  issue({ id: "frm_hb_health_wait", organizationId: "org_harbor", templateId: "tmpl_hb_health", versionNumber: 1, clientId: "cli_kai", bookingId: "bkg_hb_3", token: "sign_hb_health" }),
  issue({ id: "frm_hb_h5", organizationId: "org_harbor", templateId: "tmpl_hb_health", versionNumber: 1, clientId: "cli_noah", token: "sign_hb_h5", signed: { signer: "Noah Bennett", days: 5 } }),
  issue({ id: "frm_hb_h6", organizationId: "org_harbor", templateId: "tmpl_hb_health", versionNumber: 1, clientId: "cli_harper", token: "sign_hb_h6", signed: { signer: "Harper Quinn", days: 4 } }),
  issue({ id: "frm_hb_extra", organizationId: "org_harbor", templateId: "tmpl_hb_consent", versionNumber: 2, clientId: "cli_eden", token: "sign_hb_extra" }),
  issue({ id: "frm_hb_h8", organizationId: "org_harbor", templateId: "tmpl_hb_health", versionNumber: 1, clientId: "cli_kai", token: "sign_hb_h8", signed: { signer: "Kai Nguyen", days: 2 } }),
  issue({ id: "frm_rx_ready", organizationId: "org_harbor", templateId: "tmpl_hb_consent", versionNumber: 2, clientId: "cli_noah", bookingId: "bkg_rx_ready", token: "sign_rx_ready", signed: { signer: "Noah Bennett", days: 0 } }),
  issue({ id: "frm_rx_forms", organizationId: "org_harbor", templateId: "tmpl_hb_consent", versionNumber: 1, clientId: "cli_eden", bookingId: "bkg_rx_forms", token: "sign_rx_forms", signed: { signer: "Eden Brooks", days: 1 } }),
];
