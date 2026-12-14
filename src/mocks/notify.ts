import { db, saveMockRecords } from "@/mocks/db";
import { deliverySchema } from "@/schemas/studio-settings";
import { useMockOutboxStore, type MockEmailKind } from "@/stores/mock-outbox-store";

export const FALLBACK_FROM = "InkBase <notifications@inkbase.example>";

export function senderFor(organizationId: string, bounce = false) {
  const domain = db.mailDomains.find((item) => item.organizationId === organizationId);
  if (!bounce && domain?.status === "verified" && domain.fromAddress) {
    return domain.fromAddress;
  }
  return FALLBACK_FROM;
}

export function renderTemplate(organizationId: string, event: string, vars: Record<string, string>) {
  const template = db.messageTemplates.find((item) => item.organizationId === organizationId && item.event === event && item.status === "published");
  const source = template?.body || `Hello {{client.first_name}} from {{studio.name}}.`;
  return source.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, key: string) => vars[key] ?? "");
}

export function deliverMail(input: {
  organizationId: string;
  to: string;
  kind: MockEmailKind;
  href: string;
  event: string;
  transactional: boolean;
  clientId?: string;
  bounce?: boolean;
}) {
  const client = input.clientId ? db.clients.find((item) => item.id === input.clientId) : db.clients.find((item) => item.contact.email === input.to && item.organizationId === input.organizationId);
  const marketing = client ? client.consents.marketing && client.consents.marketingConsent : true;
  if (!input.transactional && !marketing) {
    log(input.organizationId, input.event, input.to, "failed", "Marketing opt-out");
    return { sent: false, reason: "Marketing opt-out", from: "", body: "" };
  }
  const studio = db.organizations.find((item) => item.id === input.organizationId);
  const body = renderTemplate(input.organizationId, input.event, {
    "studio.name": studio?.displayName ?? "",
    "client.first_name": client?.displayName.split(" ")[0] ?? "there",
  });
  const from = senderFor(input.organizationId, input.bounce);
  useMockOutboxStore.getState().add({ to: input.to, kind: input.kind, state: "valid", href: input.href, from, body });
  log(input.organizationId, input.event, input.to, input.bounce ? "bounced" : "sent", input.bounce ? "Bounced, fallback sender used" : "Sent");
  return { sent: true, reason: "", from, body };
}

function log(organizationId: string, event: string, to: string, status: "sent" | "failed" | "bounced", summary: string) {
  db.deliveries.push(deliverySchema.parse({
    id: `del_${crypto.randomUUID().slice(0, 8)}`,
    organizationId,
    event,
    to,
    status,
    summary,
    at: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
  }));
  saveMockRecords();
}
