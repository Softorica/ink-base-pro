import { can } from "@/lib/permissions";
import { parseMoneyInput } from "@/lib/money-input";
import { denied, failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { nextInvoiceNumber, presentInvoice } from "@/mocks/invoice-present";
import { prefillInvoice } from "@/mocks/invoice-prefill";
import { invoiceSchema, type Invoice, type InvoiceLine } from "@/schemas/invoices";
import { deliverMail } from "@/mocks/notify";
import { useSessionStore } from "@/stores/session-store";

const LOCKED = "An issued invoice cannot be changed.";
const NEGATIVE = "Quantity cannot be negative.";
const TAX = "Choose a valid tax profile.";
const CENTS = "Enter the amount in cents.";

export function handleInvoices(path: string, method: string, body: unknown) {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, "studio.invoices")) {
    return denied();
  }
  const url = new URL(path, "http://mock.local");
  const parts = url.pathname.split("/").filter(Boolean);
  const id = parts[1] ?? "";
  const org = session.organizationId;
  if (method === "GET" && id === "prefill") {
    return { data: formFor(org, url.searchParams) };
  }
  if (method === "GET" && !id) {
    const clientId = url.searchParams.get("client") ?? "";
    const rows = db.invoices.filter((item) => item.organizationId === org && (!clientId || item.clientId === clientId));
    return { data: { invoices: rows.map(presentInvoice) } };
  }
  if (method === "GET" && id) {
    const invoice = owned(id, org);
    return invoice ? { data: presentInvoice(invoice) } : failure("NOT_FOUND", "That invoice was not found.", { id: ["Unknown id"] });
  }
  if (method === "POST" && !id) {
    return create(org, body);
  }
  if (method === "POST" && parts[2] === "issue") {
    return issue(id, org);
  }
  if (method === "POST" && parts[2] === "send") {
    return send(id, org);
  }
  if (method === "POST" && id) {
    return save(id, org, body);
  }
  return failure("NOT_FOUND", "That invoice was not found.", { id: ["Unknown id"] });
}

function formFor(organizationId: string, params: URLSearchParams) {
  return {
    clients: db.clients.filter((item) => item.organizationId === organizationId && !item.archived).map((item) => ({ id: item.id, name: item.displayName })),
    taxes: db.taxProfiles.filter((item) => item.organizationId === organizationId && item.status === "published").map((item) => ({ id: item.id, name: item.name })),
    draft: presentInvoice(prefillInvoice(organizationId, {
      bookingId: params.get("booking") ?? "",
      sessionId: params.get("session") ?? "",
      quoteId: params.get("quote") ?? "",
    })),
  };
}

function create(organizationId: string, body: unknown) {
  const parsed = readInvoice(organizationId, body);
  if ("error" in parsed) {
    return parsed;
  }
  const issueNow = Boolean((body as { issue?: boolean } | null)?.issue);
  const invoice = invoiceSchema.parse({
    id: `inv_${crypto.randomUUID().slice(0, 8)}`,
    organizationId,
    ...parsed,
    status: "draft",
  });
  db.invoices.push(invoice);
  const stored = issueNow ? lockInvoice(invoice) : invoice;
  replace(stored);
  return { data: presentInvoice(stored) };
}

function save(id: string, organizationId: string, body: unknown) {
  const current = owned(id, organizationId);
  if (!current) {
    return failure("NOT_FOUND", "That invoice was not found.", { id: ["Unknown id"] });
  }
  if (current.status !== "draft") {
    return failure("VALIDATION", LOCKED, { status: ["issued"] });
  }
  const parsed = readInvoice(organizationId, body);
  if ("error" in parsed) {
    return parsed;
  }
  const next = invoiceSchema.parse({ ...current, ...parsed, status: "draft", number: "" });
  replace(next);
  return { data: presentInvoice(next) };
}

function issue(id: string, organizationId: string) {
  const current = owned(id, organizationId);
  if (!current) {
    return failure("NOT_FOUND", "That invoice was not found.", { id: ["Unknown id"] });
  }
  if (current.status === "void") {
    return failure("VALIDATION", "A void invoice cannot be issued.", { status: ["void"] });
  }
  if (current.status !== "draft") {
    return { data: presentInvoice(current) };
  }
  const stored = lockInvoice(current);
  replace(stored);
  return { data: presentInvoice(stored) };
}

function lockInvoice(invoice: Invoice) {
  const view = presentInvoice({ ...invoice, status: "issued", snapshots: [] });
  return invoiceSchema.parse({
    ...invoice,
    status: "issued",
    number: invoice.number || nextInvoiceNumber(invoice.organizationId),
    snapshots: view.snapshots,
  });
}

function send(id: string, organizationId: string) {
  const current = owned(id, organizationId);
  if (!current || current.status === "draft") {
    return failure("VALIDATION", "Issue the invoice before sending it.", { status: ["draft"] });
  }
  const client = db.clients.find((item) => item.id === current.clientId);
  deliverMail({
    organizationId,
    to: client?.contact.email ?? "",
    kind: "invoice",
    href: `/invoices/${current.id}`,
    event: "invoice-sent",
    transactional: true,
    clientId: client?.id,
  });
  return { data: presentInvoice(current) };
}

function readInvoice(organizationId: string, body: unknown) {
  const record = body && typeof body === "object" ? body as Record<string, unknown> : {};
  const clientId = String(record.clientId ?? "");
  const dueDate = String(record.dueDate ?? "");
  if (!db.clients.some((item) => item.id === clientId && item.organizationId === organizationId)) {
    return failure("VALIDATION", "Choose a customer.", { clientId: ["required"] });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    return failure("VALIDATION", "Choose a due date.", { dueDate: ["required"] });
  }
  const lines = readLines(organizationId, record.lines);
  if ("error" in lines) {
    return lines;
  }
  return {
    clientId,
    bookingId: String(record.bookingId ?? ""),
    projectSessionId: String(record.projectSessionId ?? ""),
    quoteId: String(record.quoteId ?? ""),
    dueDate,
    depositMinor: Number(record.depositMinor ?? 0) || 0,
    lines: lines.lines,
    snapshots: [] as Invoice["snapshots"],
  };
}

function readLines(organizationId: string, value: unknown) {
  const rows = Array.isArray(value) ? value : [];
  const lines: InvoiceLine[] = [];
  for (const [index, row] of rows.entries()) {
    const record = row && typeof row === "object" ? row as Record<string, unknown> : {};
    const quantity = Number(record.quantity);
    if (quantity < 0) {
      return failure("VALIDATION", NEGATIVE, { quantity: ["negative"] });
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return failure("VALIDATION", "Enter a quantity.", { quantity: ["required"] });
    }
    const rateMinor = typeof record.rate === "string" ? parseMoneyInput(record.rate) : null;
    const discountMinor = typeof record.discount === "string" ? parseMoneyInput(record.discount || "0") : null;
    if (rateMinor === null || discountMinor === null) {
      return failure("VALIDATION", CENTS, { rate: ["cents"] });
    }
    const taxProfileId = String(record.taxProfileId ?? "");
    const tax = db.taxProfiles.find((item) => item.id === taxProfileId && item.organizationId === organizationId && item.status === "published");
    if (!tax) {
      return failure("VALIDATION", TAX, { taxProfileId: ["invalid"] });
    }
    lines.push({
      id: `line_${index + 1}`,
      description: String(record.description ?? "").trim() || tax.name,
      quantity,
      rateMinor,
      discountMinor,
      taxProfileId,
    });
  }
  if (lines.length === 0) {
    return failure("VALIDATION", "Add a line item.", { lines: ["required"] });
  }
  return { lines };
}

function owned(id: string, organizationId: string) {
  return db.invoices.find((item) => item.id === id && item.organizationId === organizationId) ?? null;
}

function replace(invoice: Invoice) {
  const index = db.invoices.findIndex((item) => item.id === invoice.id);
  if (index >= 0) {
    db.invoices[index] = invoice;
  }
  saveMockRecords();
}
