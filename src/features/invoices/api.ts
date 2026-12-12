import { apiRequest } from "@/lib/api/client";
import { invoiceFormSchema, invoiceViewSchema, type InvoiceForm, type InvoiceView } from "@/schemas/invoices";

export type InvoiceDraftInput = {
  clientId: string;
  bookingId: string;
  projectSessionId: string;
  quoteId: string;
  dueDate: string;
  depositMinor: number;
  lines: Array<{ description: string; quantity: number; rate: string; discount: string; taxProfileId: string }>;
  issue?: boolean;
};

export function fetchInvoices(clientId = "") {
  const query = clientId ? `?client=${encodeURIComponent(clientId)}` : "";
  return apiRequest<{ invoices: InvoiceView[] }>(`/invoices${query}`).then((result) => ({
    invoices: result.data.invoices.map((item) => invoiceViewSchema.parse(item)),
  }));
}

export function fetchInvoice(id: string) {
  return apiRequest<InvoiceView>(`/invoices/${id}`).then((result) => invoiceViewSchema.parse(result.data));
}

export function fetchInvoicePrefill(source: { booking?: string; session?: string; quote?: string }) {
  const params = new URLSearchParams();
  if (source.booking) params.set("booking", source.booking);
  if (source.session) params.set("session", source.session);
  if (source.quote) params.set("quote", source.quote);
  const query = params.size ? `?${params.toString()}` : "";
  return apiRequest<InvoiceForm>(`/invoices/prefill${query}`).then((result) => invoiceFormSchema.parse(result.data));
}

export function saveInvoice(input: InvoiceDraftInput, id = "") {
  return apiRequest<InvoiceView>(id ? `/invoices/${id}` : "/invoices", { method: "POST", body: input }).then((result) => invoiceViewSchema.parse(result.data));
}

export function issueInvoice(id: string) {
  return apiRequest<InvoiceView>(`/invoices/${id}/issue`, { method: "POST", body: {} }).then((result) => invoiceViewSchema.parse(result.data));
}

export function sendInvoice(id: string) {
  return apiRequest<InvoiceView>(`/invoices/${id}/send`, { method: "POST", body: {} }).then((result) => invoiceViewSchema.parse(result.data));
}
