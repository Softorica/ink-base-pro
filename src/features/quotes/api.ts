import { apiRequest } from "@/lib/api/client";
import { quoteFormSchema, quoteViewSchema, type Quote, type QuoteForm, type QuoteView } from "@/schemas/quotes";

export function fetchQuotes() {
  return apiRequest<{ quotes: QuoteView[] }>("/quotes").then((result) => ({
    quotes: result.data.quotes.map((item) => quoteViewSchema.parse(item)),
  }));
}

export function fetchQuote(id: string) {
  return apiRequest<QuoteView>(`/quotes/${id}`).then((result) => quoteViewSchema.parse(result.data));
}

export function fetchQuotePrefill(inquiryId: string) {
  const query = inquiryId ? `?inquiry=${encodeURIComponent(inquiryId)}` : "";
  return apiRequest<QuoteForm>(`/quotes/prefill${query}`).then((result) => quoteFormSchema.parse(result.data));
}

export function saveQuote(input: Pick<Quote, "clientId" | "inquiryId" | "taxProfileId" | "status" | "validUntil" | "lines">, id = "") {
  return apiRequest<QuoteView>(id ? `/quotes/${id}` : "/quotes", { method: "POST", body: input }).then((result) => quoteViewSchema.parse(result.data));
}
