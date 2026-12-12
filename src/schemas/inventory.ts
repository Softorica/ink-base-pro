import { z } from "zod";

export const MOVEMENT_KINDS = ["receive", "consume", "transfer", "adjust"] as const;

export const stockItemSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  sku: z.string().min(1),
  name: z.string().min(1),
  branchId: z.string().min(1),
  reorderLimit: z.number().int().nonnegative(),
  unit: z.string().default("unit"),
});

export const lotSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  itemId: z.string().min(1),
  code: z.string().min(1),
  expiresOn: z.string().min(1),
  units: z.number().int(),
  branchId: z.string().min(1),
  recalled: z.boolean().default(false),
});

export const movementSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  itemId: z.string().min(1),
  lotId: z.string().min(1),
  kind: z.enum(MOVEMENT_KINDS),
  units: z.number().int(),
  branchId: z.string().min(1),
  actorId: z.string().default(""),
  reason: z.string().default(""),
  sessionId: z.string().default(""),
  createdAt: z.string().min(1),
});

export const supplierSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  name: z.string().min(1),
});

export const purchaseOrderSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  supplierId: z.string().min(1),
  itemId: z.string().min(1),
  units: z.number().int().positive(),
  status: z.enum(["open", "received"]),
  lotCode: z.string().default(""),
  expiresOn: z.string().default(""),
});

export const lotLinkSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  sessionId: z.string().min(1),
  lotId: z.string().min(1),
  units: z.number().int().positive(),
});

export const hygieneLogSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  sessionId: z.string().min(1),
  checklist: z.string().min(1),
  actorId: z.string().default(""),
});

export type StockItem = z.infer<typeof stockItemSchema>;
export type Lot = z.infer<typeof lotSchema>;
export type Movement = z.infer<typeof movementSchema>;
export type Supplier = z.infer<typeof supplierSchema>;
export type PurchaseOrder = z.infer<typeof purchaseOrderSchema>;
export type HygieneLog = z.infer<typeof hygieneLogSchema>;
export type LotLink = z.infer<typeof lotLinkSchema>;
