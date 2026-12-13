import { stamp } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";
import { auditEntrySchema } from "@/schemas/audit";
import { useSessionStore } from "@/stores/session-store";

export function recordAudit(input: { tenantId: string; action: string; reason: string; before: string; after: string }) {
  const session = useSessionStore.getState();
  db.auditLog.push(auditEntrySchema.parse({
    id: `aud_${crypto.randomUUID().slice(0, 8)}`,
    actorId: session.userId,
    role: session.role,
    tenantId: input.tenantId,
    action: input.action,
    reason: input.reason.trim(),
    at: stamp(),
    before: input.before,
    after: input.after,
  }));
  saveMockRecords();
}
