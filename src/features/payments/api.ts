import { apiRequest } from "@/lib/api/client";
import { collectContextSchema, paymentViewSchema, type PaymentView } from "@/schemas/payments";

export type CollectInput = {
  invoiceId: string;
  bookingId: string;
  amount: string;
  cashReceived?: string;
  bankName?: string;
  reference?: string;
  transferDate?: string;
  evidence?: string;
};

export function fetchPayments() {
  return apiRequest<{ payments: PaymentView[]; dualControl: boolean }>("/payments").then((result) => ({
    payments: result.data.payments.map((item) => paymentViewSchema.parse(item)),
    dualControl: result.data.dualControl,
  }));
}

export function fetchPayment(id: string) {
  return apiRequest<PaymentView>(`/payments/${id}`).then((result) => paymentViewSchema.parse(result.data));
}

export function fetchCollect(invoiceId: string, bookingId: string) {
  const params = new URLSearchParams();
  if (invoiceId) params.set("invoice", invoiceId);
  if (bookingId) params.set("booking", bookingId);
  const query = params.size ? `?${params.toString()}` : "";
  return apiRequest(`/payments/collect${query}`).then((result) => collectContextSchema.parse(result.data));
}

function post(path: string, body: CollectInput) {
  return apiRequest<PaymentView>(path, { method: "POST", body }).then((result) => paymentViewSchema.parse(result.data));
}

export function recordCash(body: CollectInput) {
  return post("/payments/cash", body);
}

export function recordBank(body: CollectInput) {
  return post("/payments/bank", body);
}

export function checkoutCard(body: CollectInput) {
  return post("/payments/checkout", body);
}

export function recordGift(body: CollectInput) {
  return post("/payments/gift", body);
}

export function verifyPayment(id: string) {
  return apiRequest<PaymentView>(`/payments/${id}/verify`, { method: "POST", body: {} }).then((result) => paymentViewSchema.parse(result.data));
}

export function rejectPayment(id: string) {
  return apiRequest<PaymentView>(`/payments/${id}/reject`, { method: "POST", body: {} }).then((result) => paymentViewSchema.parse(result.data));
}

export function applyProviderEvent(id: string) {
  return apiRequest<PaymentView>(`/payments/${id}/provider-event`, { method: "POST", body: {} }).then((result) => paymentViewSchema.parse(result.data));
}
