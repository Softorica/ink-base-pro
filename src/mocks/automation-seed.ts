import { automationRuleSchema, executionSchema } from "@/schemas/automation";

function rules(organizationId: string, prefix: string) {
  return [
    automationRuleSchema.parse({ id: `rule_${prefix}_remind`, organizationId, name: "Session reminder", event: "booking-confirmed", conditions: "status is confirmed", delayHours: 24, templateEvent: "reminder", stopCondition: "booking-cancelled", status: "enabled" }),
    automationRuleSchema.parse({ id: `rule_${prefix}_form`, organizationId, name: "Form request", event: "form-pending", conditions: "form is unsigned", delayHours: 1, templateEvent: "form-request", stopCondition: "form-signed", status: "enabled" }),
    automationRuleSchema.parse({ id: `rule_${prefix}_after`, organizationId, name: "Aftercare follow-up", event: "booking-completed", conditions: "session completed", delayHours: 48, templateEvent: "aftercare", channel: "email", stopCondition: "booking-cancelled", status: "enabled", marketing: true }),
  ];
}

export const automationRules = [...rules("org_harbor", "hb"), ...rules("org_northline", "nl")];

export const executions = [
  executionSchema.parse({ id: "exe_hb_1", organizationId: "org_harbor", ruleId: "rule_hb_remind", bookingId: "bkg_hb_1", status: "scheduled", summary: "Reminder waiting", at: "2026-12-14T15:00:00Z" }),
  executionSchema.parse({ id: "exe_hb_2", organizationId: "org_harbor", ruleId: "rule_hb_form", bookingId: "", status: "sent", summary: "Form request sent", at: "2026-12-13T15:00:00Z" }),
  executionSchema.parse({ id: "exe_nl_1", organizationId: "org_northline", ruleId: "rule_nl_remind", bookingId: "bkg_nl_1", status: "sent", summary: "Reminder sent", at: "2026-12-13T15:00:00Z" }),
];
