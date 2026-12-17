import { z } from "zod";

import { parseMoneyInput } from "@/lib/money-input";
import { pricingModeSchema } from "@/schemas/common";
import { serviceInputSchema, type ServiceInput } from "@/schemas/onboarding";

export const TAX_BEHAVIORS = ["taxable", "exempt", "included"] as const;
export const DEPOSIT_POLICIES = ["none", "fixed", "percentage"] as const;
export const EDITOR_VISIBILITY = ["draft", "published"] as const;
export const SERVICE_VISIBILITY = ["draft", "published", "hidden", "archived"] as const;

const catalogExtraSchema = z.object({
  category: z.string().trim().min(1, "required").max(80, "required"),
  description: z.string().trim().max(500, "required"),
  visibility: z.enum(EDITOR_VISIBILITY),
  taxBehavior: z.enum(TAX_BEHAVIORS),
  depositPolicy: z.enum(DEPOSIT_POLICIES),
  bufferText: z.string().trim(),
  noticeText: z.string().trim(),
  percentText: z.string().trim(),
});

export type CatalogDraft = ServiceInput & z.infer<typeof catalogExtraSchema>;

export const emptyCatalog: CatalogDraft = {
  templateId: "",
  name: "",
  pricingMode: "fixed",
  durationText: "60",
  priceText: "",
  depositText: "",
  category: "",
  description: "",
  visibility: "draft",
  taxBehavior: "taxable",
  depositPolicy: "fixed",
  bufferText: "0",
  noticeText: "0",
  percentText: "0",
};

export const catalogSaveSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    pricingMode: pricingModeSchema,
    durationMinutes: z.number().int().positive(),
    priceMinor: z.number().int().nonnegative(),
    depositMinor: z.number().int().nonnegative(),
    category: z.string().trim().min(1).max(80),
    description: z.string().trim().max(500),
    visibility: z.enum(EDITOR_VISIBILITY),
    taxBehavior: z.enum(TAX_BEHAVIORS),
    depositPolicy: z.enum(DEPOSIT_POLICIES),
    bufferMinutes: z.number().int().nonnegative(),
    noticeHours: z.number().int().nonnegative(),
    depositPercent: z.number().int().min(0).max(100),
  })
  .superRefine((value, context) => {
    const charged = value.depositMinor !== 0 || value.depositPercent !== 0;
    if (value.pricingMode === "free" && (value.priceMinor !== 0 || charged)) {
      context.addIssue({ code: "custom", message: "A free service has a zero price and a zero deposit.", path: ["depositMinor"] });
    }
    if (value.depositMinor > value.priceMinor) {
      context.addIssue({ code: "custom", message: "Deposit cannot be greater than the price.", path: ["depositMinor"] });
    }
    if (value.depositPolicy === "none" && charged) {
      context.addIssue({ code: "custom", message: "Deposit cannot be greater than the price.", path: ["depositMinor"] });
    }
  });

export type CatalogSave = z.infer<typeof catalogSaveSchema>;

export function parseCatalog(value: CatalogDraft): { ok: true; data: CatalogSave } | { ok: false; issues: Record<string, string> } {
  const issues: Record<string, string> = {};
  const depositText = value.depositPolicy === "fixed" ? value.depositText : "0";
  const base = serviceInputSchema.safeParse({ ...value, depositText });
  if (!base.success) {
    for (const issue of base.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !issues[key]) {
        issues[key] = issue.message;
      }
    }
  }
  const extra = catalogExtraSchema.safeParse(value);
  if (!extra.success) {
    for (const issue of extra.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !issues[key]) {
        issues[key] = issue.message;
      }
    }
  }
  const buffer = value.bufferText === "" ? 0 : Number(value.bufferText);
  if (!Number.isInteger(buffer) || buffer < 0) {
    issues.bufferText = issues.bufferText ?? "duration";
  }
  const notice = value.noticeText === "" ? 0 : Number(value.noticeText);
  if (!Number.isInteger(notice) || notice < 0) {
    issues.noticeText = issues.noticeText ?? "duration";
  }
  const typedDeposit = parseMoneyInput(value.depositText || "0");
  if (value.depositPolicy === "none" && typedDeposit !== 0) {
    issues.depositText = issues.depositText ?? "deposit";
  }
  if (value.depositPolicy === "percentage") {
    const percent = Number(value.percentText || "0");
    if (!Number.isInteger(percent) || percent < 0 || percent > 100) {
      issues.percentText = issues.percentText ?? "deposit";
    }
  }
  if (Object.keys(issues).length > 0 || !base.success || !extra.success) {
    return { ok: false, issues };
  }
  const saved = catalogSaveSchema.safeParse({
    name: value.name.trim(),
    pricingMode: value.pricingMode,
    durationMinutes: Number(value.durationText),
    priceMinor: parseMoneyInput(value.priceText || "0") ?? 0,
    depositMinor: value.depositPolicy === "fixed" ? (parseMoneyInput(value.depositText || "0") ?? 0) : 0,
    category: value.category.trim(),
    description: value.description.trim(),
    visibility: value.visibility,
    taxBehavior: value.taxBehavior,
    depositPolicy: value.depositPolicy,
    bufferMinutes: buffer,
    noticeHours: notice,
    depositPercent: value.depositPolicy === "percentage" ? Number(value.percentText || "0") : 0,
  });
  if (!saved.success) {
    return { ok: false, issues: { depositText: "deposit" } };
  }
  return { ok: true, data: saved.data };
}

export const addonInputSchema = z
  .object({
    id: z.string().optional(),
    name: z.string().trim().min(2, "required").max(80, "required"),
    priceText: z.string().trim(),
    minutesText: z.string().trim(),
    eligible: z.boolean(),
  })
  .superRefine((value, context) => {
    if (parseMoneyInput(value.priceText || "0") === null) {
      context.addIssue({ code: "custom", message: "price", path: ["priceText"] });
    }
    const minutes = Number(value.minutesText);
    if (!Number.isInteger(minutes)) {
      context.addIssue({ code: "custom", message: "duration", path: ["minutesText"] });
    }
  });

export type AddonInput = z.infer<typeof addonInputSchema>;

export const emptyAddon: AddonInput = {
  id: undefined,
  name: "",
  priceText: "",
  minutesText: "0",
  eligible: true,
};
