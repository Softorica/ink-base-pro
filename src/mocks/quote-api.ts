import { can } from "@/lib/permissions";
import { quoteTotals } from "@/lib/quote-totals";
import { denied, failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { quoteLineSchema, quoteSchema, type Quote } from "@/schemas/quotes";
import { useSessionStore } from "@/stores/session-store";

const ACCEPTED = "An accepted quote cannot be changed.";
const EXPIRED = "This quote has expired.";

export function handleQuotes(path: string, method: string, body: unknown) {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.quotes")) {
    return denied();
  }
  const url = new URL(path, "http://mock.local");
  const parts = url.pathname.split("/").filter(Boolean);
  const id = parts[1] ?? "";
  if (method === "GET" && id === "prefill") {
    return { data: formFor(session.organizationId, url.searchParams.get("inquiry") ?? "") };
  }
  if (method === "GET" && !id) {
    return { data: { quotes: db.quotes.filter((item) => item.organizationId === session.organizationId).map((item) => view(item)) } };
  }
  if (method === "GET" && id) {
    const quote = owned(id, session.organizationId);
    return quote ? { data: view(quote) } : failure("NOT_FOUND", "That quote was not found.", { id: ["Unknown id"] });
  }
  if (method === "POST" && !id) {
    return create(session.organizationId, body);
  }
  if (method === "POST" && id) {
    return save(id, session.organizationId, body);
  }
  return failure("NOT_FOUND", "That quote was not found.", { id: ["Unknown id"] });
}

function create(organizationId: string, body: unknown) {
  const parsed = readQuote(body);
  if ("error" in parsed) {
    return parsed;
  }
  const quote = quoteSchema.parse({ id: `qte_${crypto.randomUUID().slice(0, 8)}`, organizationId, ...parsed });
  db.quotes.push(quote);
  saveMockRecords();
  return { data: view(quote) };
}

function save(id: string, organizationId: string, body: unknown) {
  const current = owned(id, organizationId);
  if (!current) {
    return failure("NOT_FOUND", "That quote was not found.", { id: ["Unknown id"] });
  }
  if (current.status === "accepted") {
    return failure("VALIDATION", ACCEPTED, { status: ["accepted"] });
  }
  if (current.status === "expired") {
    return failure("VALIDATION", EXPIRED, { status: ["expired"] });
  }
  const parsed = readQuote(body);
  if ("error" in parsed) {
    return parsed;
  }
  const next = quoteSchema.parse({ ...current, ...parsed });
  const index = db.quotes.findIndex((item) => item.id === current.id);
  db.quotes[index] = next;
  saveMockRecords();
  return { data: view(next) };
}

function formFor(organizationId: string, inquiryId: string) {
  const inquiry = db.inquiries.find((item) => item.id === inquiryId && item.organizationId === organizationId);
  const services = db.services.filter((item) => item.organizationId === organizationId && item.visibility === "published");
  const service = services.find((item) => item.id === inquiry?.serviceId) ?? services[0];
  const tax = db.taxProfiles.find((item) => item.organizationId === organizationId && item.status === "published" && !item.exemption);
  const draft = quoteSchema.parse({
    id: "new",
    organizationId,
    clientId: inquiry?.clientId ?? "",
    inquiryId: inquiry?.id ?? "",
    taxProfileId: tax?.id ?? "",
    status: "draft",
    validUntil: inquiry?.quote?.validUntil ?? "",
    lines: [{
      id: "line_new",
      serviceId: service?.id ?? "",
      quantity: 1,
      rateMinor: inquiry?.quote?.amountMinor ?? service?.price.amountMinor ?? 0,
      discountMinor: 0,
    }],
  });
  return {
    clients: db.clients.filter((item) => item.organizationId === organizationId && !item.archived).map((item) => ({ id: item.id, name: item.displayName })),
    services: services.map((item) => ({ id: item.id, name: item.name, rateMinor: item.price.amountMinor })),
    taxes: db.taxProfiles.filter((item) => item.organizationId === organizationId && item.status === "published").map((item) => ({ id: item.id, name: item.name })),
    draft: view(draft, inquiry?.name ?? ""),
  };
}

function readQuote(body: unknown) {
  const record = body && typeof body === "object" ? body as Record<string, unknown> : {};
  const status = record.status;
  if (status !== "draft" && status !== "sent" && status !== "accepted" && status !== "expired") {
    return failure("VALIDATION", "Choose a quote status.", { status: ["invalid"] });
  }
  const lines = Array.isArray(record.lines) ? record.lines : [];
  const parsed = lines.map((line, index) => quoteLineSchema.safeParse({ ...(line as object), id: `line_${index + 1}` }));
  if (parsed.some((item) => !item.success)) {
    return failure("VALIDATION", "Each line needs a service, quantity, and rate.", { lines: ["invalid"] });
  }
  return {
    clientId: String(record.clientId ?? ""),
    inquiryId: String(record.inquiryId ?? ""),
    taxProfileId: String(record.taxProfileId ?? ""),
    status,
    validUntil: String(record.validUntil ?? ""),
    lines: parsed.flatMap((item) => item.success ? [item.data] : []),
  };
}

function view(quote: Quote, inquiryName = "") {
  const tax = db.taxProfiles.find((item) => item.id === quote.taxProfileId);
  const totals = quoteTotals(quote.lines, tax ? { rateBps: tax.rateBps, inclusive: tax.inclusive, exemption: tax.exemption } : null);
  const inquiry = db.inquiries.find((item) => item.id === quote.inquiryId);
  return {
    ...quote,
    clientName: db.clients.find((item) => item.id === quote.clientId)?.displayName ?? "",
    inquiryName: inquiryName || inquiry?.name || "",
    currency: "USD",
    ...totals,
  };
}

function owned(id: string, organizationId: string) {
  return db.quotes.find((item) => item.id === id && item.organizationId === organizationId) ?? null;
}
