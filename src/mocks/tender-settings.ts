import { db } from "@/mocks/db";

const OPEN = { cash: true, bank: true, card: true, bankInstructions: "" };

export function tenderSettings(organizationId: string) {
  const row = db.paymentSettings.find((item) => item.organizationId === organizationId);
  return row ? { cash: row.cash, bank: row.bank, card: row.card, bankInstructions: row.bankInstructions } : OPEN;
}

export function cardPaymentsOpen(organizationId: string) {
  const organization = db.organizations.find((item) => item.id === organizationId);
  return tenderSettings(organizationId).card && organization?.connectStatus === "enabled";
}
