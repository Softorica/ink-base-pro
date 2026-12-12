import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { hygieneLogSchema, lotSchema, movementSchema, purchaseOrderSchema, stockItemSchema, supplierSchema } from "@/schemas/inventory";

const branchSchema = z.object({ id: z.string(), name: z.string() });

const listSchema = z.object({
  items: z.array(stockItemSchema.extend({ units: z.number().int(), alert: z.boolean() })),
  suppliers: z.array(supplierSchema),
  orders: z.array(purchaseOrderSchema),
  hygiene: z.array(hygieneLogSchema),
  branches: z.array(branchSchema),
});

const itemSchema = stockItemSchema.extend({
  units: z.number().int(),
  lots: z.array(lotSchema),
  movements: z.array(movementSchema.extend({ actorName: z.string() })),
  branches: z.array(branchSchema),
});

export type StockList = z.infer<typeof listSchema>;
export type StockDetail = z.infer<typeof itemSchema>;

export function fetchStock() {
  return apiRequest("/inventory").then((result) => listSchema.parse(result.data));
}

export function fetchItem(id: string) {
  return apiRequest(`/inventory/${id}`).then((result) => itemSchema.parse(result.data));
}

export function postItem(id: string, action: string, body: Record<string, string>) {
  return apiRequest(`/inventory/${id}/${action}`, { method: "POST", body }).then((result) => itemSchema.parse(result.data));
}

export function createOrder(body: Record<string, string>) {
  return apiRequest("/inventory/orders", { method: "POST", body });
}

export function receiveOrder(id: string) {
  return apiRequest(`/inventory/${id}/receive-order`, { method: "POST", body: {} });
}

export function attachHygiene(body: Record<string, string>) {
  return apiRequest("/inventory/hygiene", { method: "POST", body });
}
