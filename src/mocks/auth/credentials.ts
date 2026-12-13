export const MOCK_PASSWORD = "Studio1234";
export const MOCK_TOTP = "123456";

export const RESEND_LIMIT = 3;
export const RESEND_COOLDOWN_MS = 60_000;
export const LOGIN_LIMIT = 5;
export const MFA_LIMIT = 5;
export const TOKEN_TTL_MS = 60 * 60 * 1000;
export const CHALLENGE_TTL_MS = 5 * 60 * 1000;

type Secret = {
  email: string;
  password: string;
  locked: boolean;
  forbidden: boolean;
  recoveryCodes: readonly string[];
};

const plain = { locked: false, forbidden: false, recoveryCodes: [] as const };

export const secrets = [
  { email: "maya@northline.example", password: MOCK_PASSWORD, ...plain },
  { email: "jordan@harborandco.example", password: MOCK_PASSWORD, ...plain, recoveryCodes: ["RECOVER-JORDAN-1", "RECOVER-JORDAN-2"] },
  { email: "sam@harborandco.example", password: MOCK_PASSWORD, ...plain },
  { email: "riley@harborandco.example", password: MOCK_PASSWORD, ...plain },
  { email: "avery@harborandco.example", password: MOCK_PASSWORD, ...plain },
  { email: "rowan@harborandco.example", password: MOCK_PASSWORD, ...plain },
  { email: "quinn@harborandco.example", password: MOCK_PASSWORD, ...plain, recoveryCodes: ["RECOVER-QUINN-1", "RECOVER-QUINN-2"] },
  { email: "casey@northline.example", password: MOCK_PASSWORD, ...plain },
  { email: "alex.rivera@example.com", password: MOCK_PASSWORD, ...plain },
  { email: "juniper.cole@example.com", password: MOCK_PASSWORD, ...plain },
  { email: "noah.bennett@example.com", password: MOCK_PASSWORD, ...plain },
  { email: "kai.nguyen@example.com", password: MOCK_PASSWORD, ...plain },
  { email: "nova@pending.example", password: MOCK_PASSWORD, ...plain },
  { email: "platform@inkbase.example", password: MOCK_PASSWORD, ...plain },
  { email: "locked@inkbase.example", password: MOCK_PASSWORD, ...plain, locked: true },
  { email: "blocked@inkbase.example", password: MOCK_PASSWORD, ...plain, forbidden: true },
] as const satisfies readonly Secret[];
