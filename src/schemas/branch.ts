import { z } from "zod";

export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

export type Weekday = (typeof WEEKDAYS)[number];

const hoursDaySchema = z
  .object({
    closed: z.boolean(),
    open: z.string().regex(/^\d{2}:\d{2}$/, "time"),
    close: z.string().regex(/^\d{2}:\d{2}$/, "time"),
  })
  .superRefine((value, context) => {
    if (!value.closed && value.close <= value.open) {
      context.addIssue({ code: "custom", message: "hours", path: ["close"] });
    }
  });

export const hoursSchema = z.object({
  mon: hoursDaySchema,
  tue: hoursDaySchema,
  wed: hoursDaySchema,
  thu: hoursDaySchema,
  fri: hoursDaySchema,
  sat: hoursDaySchema,
  sun: hoursDaySchema,
});

export const appointmentPolicySchema = z.string().trim().min(1).max(500);

export const closureSchema = z.object({
  id: z.string().min(1),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reason: z.string().trim().min(1).max(200),
});

export type Closure = z.infer<typeof closureSchema>;

export type BranchHours = z.infer<typeof hoursSchema>;

export function defaultHours(): BranchHours {
  return {
    mon: { closed: false, open: "10:00", close: "18:00" },
    tue: { closed: false, open: "10:00", close: "18:00" },
    wed: { closed: false, open: "10:00", close: "18:00" },
    thu: { closed: false, open: "10:00", close: "18:00" },
    fri: { closed: false, open: "10:00", close: "18:00" },
    sat: { closed: false, open: "10:00", close: "18:00" },
    sun: { closed: true, open: "10:00", close: "18:00" },
  };
}
