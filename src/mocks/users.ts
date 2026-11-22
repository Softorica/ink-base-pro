import type { User } from "@/schemas/entities";

export const users = [
  {
    id: "usr_maya",
    email: "maya@northline.example",
    passwordHash: "redacted",
    verifiedAt: "2026-01-12T15:00:00Z",
    mfaStatus: "disabled",
  },
  {
    id: "usr_jordan",
    email: "jordan@harborandco.example",
    passwordHash: "redacted",
    verifiedAt: "2026-02-02T18:30:00Z",
    mfaStatus: "enabled",
  },
  {
    id: "usr_sam",
    email: "sam@harborandco.example",
    passwordHash: "redacted",
    verifiedAt: "2026-02-03T18:30:00Z",
    mfaStatus: "disabled",
  },
  {
    id: "usr_riley",
    email: "riley@harborandco.example",
    passwordHash: "redacted",
    verifiedAt: "2026-02-04T18:30:00Z",
    mfaStatus: "disabled",
  },
  {
    id: "usr_avery",
    email: "avery@harborandco.example",
    passwordHash: "redacted",
    verifiedAt: "2026-02-05T18:30:00Z",
    mfaStatus: "disabled",
  },
  {
    id: "usr_quinn",
    email: "quinn@harborandco.example",
    passwordHash: "redacted",
    verifiedAt: "2026-02-06T18:30:00Z",
    mfaStatus: "enabled",
  },
  {
    id: "usr_casey",
    email: "casey@northline.example",
    passwordHash: "redacted",
    verifiedAt: "2026-03-04T16:00:00.000Z",
    mfaStatus: "disabled",
  },
  {
    id: "usr_nova",
    email: "nova@pending.example",
    passwordHash: "redacted",
    verifiedAt: null,
    mfaStatus: "disabled",
  },
  {
    id: "usr_locked",
    email: "locked@inkbase.example",
    passwordHash: "redacted",
    verifiedAt: "2026-03-01T12:00:00.000Z",
    mfaStatus: "disabled",
  },
  {
    id: "usr_blocked",
    email: "blocked@inkbase.example",
    passwordHash: "redacted",
    verifiedAt: "2026-03-01T12:00:00.000Z",
    mfaStatus: "disabled",
  },
] as const satisfies readonly User[];
