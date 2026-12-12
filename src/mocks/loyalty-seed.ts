import { giftCardSchema, loyaltyRuleSchema, promoCreditSchema, promotionSchema, walletSchema } from "@/schemas/loyalty";

function day(offset: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function studio(organizationId: string, prefix: string, clients: string[]) {
  const balances = [5000, 2500, 0, 1000];
  const cards = balances.map((balanceMinor, index) => giftCardSchema.parse({
    id: `gc_${prefix}_${index + 1}`,
    organizationId,
    code: index === 0 ? "GC-4400" : `GC-${prefix}-${index + 1}`,
    balanceMinor,
    clientId: clients[index] ?? "",
  }));
  const wallets = clients.slice(0, 6).map((clientId, index) => walletSchema.parse({
    id: `wal_${prefix}_${index + 1}`,
    organizationId,
    clientId,
    points: 40 + index * 10,
  }));
  const credits = [promoCreditSchema.parse({
    id: `prc_${prefix}_old`,
    organizationId,
    code: "PROMO-OLD",
    balanceMinor: 1500,
    expiresOn: day(-5),
  })];
  const rules = [loyaltyRuleSchema.parse({ id: `loy_${prefix}`, organizationId, pointsPerDollar: 1, centsPerPoint: 1 })];
  const promotions = [
    promotionSchema.parse({ id: `prm_${prefix}_refer`, organizationId, name: "Refer a friend", kind: "referral", rewardMinor: 2000, expiresOn: day(90) }),
    promotionSchema.parse({ id: `prm_${prefix}_flash`, organizationId, name: "Weekday flash", kind: "discount", rewardBps: 1000, expiresOn: day(30) }),
  ];
  return { cards, wallets, credits, rules, promotions };
}

const harbor = studio("org_harbor", "hb", ["cli_noah", "cli_harper", "cli_eden", "cli_kai", "cli_noah", "cli_harper"]);
const northline = studio("org_northline", "nl", ["cli_alex", "cli_juniper", "cli_miles", "cli_sloane", "cli_alex", "cli_juniper"]);

export const giftCards = [...harbor.cards, ...northline.cards];
export const wallets = [...harbor.wallets, ...northline.wallets];
export const promoCredits = [...harbor.credits, ...northline.credits];
export const loyaltyRules = [...harbor.rules, ...northline.rules];
export const promotions = [...harbor.promotions, ...northline.promotions];
