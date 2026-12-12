import { checkoutCard, listPayments, readCollect, readPayment, recordBank, recordCash, recordGift } from "@/mocks/payment-logic";
import { applyProviderEvent, rejectBank, verifyBank } from "@/mocks/payment-review";

type Body = {
  invoiceId?: string;
  bookingId?: string;
  amount?: string;
  cashReceived?: string;
  bankName?: string;
  reference?: string;
  transferDate?: string;
  evidence?: string;
};

export function handlePayments(path: string, method: string, body: unknown) {
  const url = new URL(path, "http://mock.local");
  const parts = url.pathname.split("/").filter(Boolean);
  const id = parts[1] ?? "";
  const action = parts[2] ?? "";
  const payload = (body ?? {}) as Body;
  if (method === "GET" && id === "collect") {
    return readCollect(url.searchParams.get("invoice") ?? "", url.searchParams.get("booking") ?? "");
  }
  if (method === "GET" && !id) {
    return listPayments();
  }
  if (method === "GET" && id) {
    return readPayment(id);
  }
  if (method === "POST" && id === "cash") {
    return recordCash(payload);
  }
  if (method === "POST" && id === "bank") {
    return recordBank(payload);
  }
  if (method === "POST" && id === "checkout") {
    return checkoutCard(payload);
  }
  if (method === "POST" && id === "gift") {
    return recordGift(payload);
  }
  if (method === "POST" && action === "verify") {
    return verifyBank(id);
  }
  if (method === "POST" && action === "reject") {
    return rejectBank(id);
  }
  if (method === "POST" && action === "provider-event") {
    return applyProviderEvent(id);
  }
  return { error: { code: "NOT_FOUND", message: "No mock resource matches this path.", fields: {} } };
}
