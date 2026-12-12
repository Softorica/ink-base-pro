import { payments } from "@/mocks/payments";
import { creditNoteSchema, disputeSchema, providerEventSchema, refundSchema, statementLineSchema, type CreditNote, type Dispute, type ProviderEvent, type RefundRecord, type StatementLine } from "@/schemas/reconciliation";

function day(offset: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function studio(organizationId: string, prefix: string) {
  const refs = [
    [`SEED-inv_${prefix}_2`, 2000],
    [`PEND-${prefix}`, 1800],
    [`NONE-BANK-${prefix}`, 4400],
    [`DUP-${prefix}`, 1500],
    [`DUP-${prefix}`, 1500],
    [`DISP-${prefix}`, 2500],
    [`EXTRA-${prefix}-1`, 900],
    [`EXTRA-${prefix}-2`, 1200],
  ] as const;
  const statements = refs.map((item, index) => statementLineSchema.parse({
    id: `stmt_${prefix}_${index + 1}`,
    organizationId,
    reference: item[0],
    amountMinor: item[1],
    postedOn: day(-index),
  }));
  const creditNotes = [creditNoteSchema.parse({
    id: `cn_${prefix}_1`,
    organizationId,
    invoiceId: `inv_${prefix}_5`,
    number: "CN-1001",
    amountMinor: 2000,
    taxMinor: 148,
    reason: "Session shortened",
    issuedOn: day(-4),
  })];
  const refunds = payments
    .filter((item) => item.organizationId === organizationId && (item.status === "refunded" || item.status === "partially_refunded"))
    .map((item) => refundSchema.parse({
      id: `rfd_${item.id}`,
      organizationId,
      invoiceId: item.invoiceId,
      amountMinor: item.refundedMinor,
      taxMinor: 0,
      lines: [{ paymentId: item.id, tender: item.tender, amountMinor: item.refundedMinor }],
    }));
  const disputed = payments.find((item) => item.organizationId === organizationId && item.status === "partially_refunded");
  const disputes = disputed ? [disputeSchema.parse({
    id: `dsp_${prefix}_1`,
    organizationId,
    paymentId: disputed.id,
    amountMinor: disputed.refundedMinor,
    state: "charged_back",
  })] : [];
  const events = [
    providerEventSchema.parse({ id: `evt_${prefix}_applied`, organizationId, paymentId: disputed?.id ?? "", label: "Verified payment", state: "applied" }),
    providerEventSchema.parse({ id: `evt_${prefix}_stale`, organizationId, paymentId: disputed?.id ?? "", label: "Repeated provider event", state: "stale" }),
  ];
  return { statements, creditNotes, refunds, disputes, events };
}

const northline = studio("org_northline", "nl");
const harbor = studio("org_harbor", "hb");

export const creditNotes: CreditNote[] = [...northline.creditNotes, ...harbor.creditNotes];
export const refunds: RefundRecord[] = [...northline.refunds, ...harbor.refunds];
export const statementLines: StatementLine[] = [...northline.statements, ...harbor.statements];
export const disputes: Dispute[] = [...northline.disputes, ...harbor.disputes];
export const providerEvents: ProviderEvent[] = [...northline.events, ...harbor.events];
