import { aftercarePlanSchema, careRecordSchema } from "@/schemas/aftercare";

function day(offset: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function at(offset: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().replace(/\.\d{3}Z$/, "Z");
}

export const aftercarePlans = [
  aftercarePlanSchema.parse({ id: "aft_nl_flash", organizationId: "org_northline", name: "Flash healing", guidance: "Wash with unscented soap and keep the wrap on the first night.", followUps: [1, 14], photoCheckIns: true, serviceId: "svc_flash" }),
  aftercarePlanSchema.parse({ id: "aft_nl_line", organizationId: "org_northline", name: "Fine line healing", guidance: "Avoid sun on fine line work for two weeks.", followUps: [2, 21], photoCheckIns: true, style: "Fine line" }),
  aftercarePlanSchema.parse({ id: "aft_hb_custom", organizationId: "org_harbor", name: "Custom healing", guidance: "Moisturize the custom piece after the second day.", followUps: [1, 14], photoCheckIns: true, serviceId: "svc_custom" }),
  aftercarePlanSchema.parse({ id: "aft_hb_illust", organizationId: "org_harbor", name: "Illustrative healing", guidance: "Keep illustrative color out of soaking water.", followUps: [3, 21], photoCheckIns: false, style: "Illustrative" }),
];

export const careRecords = [
  careRecordSchema.parse({
    id: "care_nl_alex",
    organizationId: "org_northline",
    clientId: "cli_alex",
    projectId: "prj_nl_wrist",
    planId: "aft_nl_flash",
    bookingId: "bkg_nl_1",
    assignedAt: at(-2),
    followUps: [
      { offset: 1, dueOn: day(-1), done: true },
      { offset: 14, dueOn: day(12), done: false },
    ],
    journal: [{ id: "jnl_nl_1", at: at(-1), body: "Skin is calm" }],
    photos: [{ id: "pic_nl_1", name: "day-1.jpg", size: 120000, at: at(-1) }],
  }),
  careRecordSchema.parse({
    id: "care_hb_noah",
    organizationId: "org_harbor",
    clientId: "cli_noah",
    projectId: "prj_hb_calf",
    planId: "aft_hb_custom",
    bookingId: "bkg_hb_1",
    assignedAt: at(-3),
    followUps: [
      { offset: 1, dueOn: day(-2), done: true },
      { offset: 14, dueOn: day(11), done: false },
    ],
    journal: [{ id: "jnl_hb_1", at: at(-2), body: "Harbor check" }],
  }),
];
