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
] as const satisfies readonly User[];
