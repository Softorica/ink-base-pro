import { captureAuthSeed, isRuntimeToken, persistAuthRecords } from "@/mocks/auth/records";
import {
  CHALLENGE_TTL_MS,
  secrets,
  TOKEN_TTL_MS,
} from "@/mocks/auth/credentials";
import { db } from "@/mocks/db";
import { useMockOutboxStore, type MockMailKind, type MockMailState } from "@/stores/mock-outbox-store";

export type AuthAccount = {
  id: string;
  email: string;
  name: string;
  password: string;
  verifiedAt: string | null;
  mfaEnabled: boolean;
  recoveryCodes: string[];
  failedLogins: number;
  locked: boolean;
  forbidden: boolean;
  resendCount: number;
  resendAvailableAt: number;
};

export type AuthToken = {
  token: string;
  email: string;
  purpose: MockMailKind;
  status: MockMailState;
  expiresAt: number;
};

type Challenge = {
  userId: string;
  attempts: number;
  createdAt: number;
  rememberDevice: boolean;
};

type AuthState = {
  accounts: AuthAccount[];
  tokens: AuthToken[];
  challenges: Map<string, Challenge>;
  seeded: boolean;
};

const KEY = "__inkbaseAuth";

function createAccounts(): AuthAccount[] {
  return db.users.map((user) => {
    const secret = secrets.find((item) => item.email === user.email);
    return {
      id: user.id,
      email: user.email,
      name: user.email.split("@")[0] ?? user.email,
      password: secret?.password ?? "",
      verifiedAt: user.verifiedAt,
      mfaEnabled: user.mfaStatus === "enabled",
      recoveryCodes: [...(secret?.recoveryCodes ?? [])],
      failedLogins: 0,
      locked: secret?.locked === true,
      forbidden: secret?.forbidden === true,
      resendCount: 0,
      resendAvailableAt: 0,
    };
  });
}

function seedTokens(now: number): AuthToken[] {
  return [
    { token: "ver_nova_valid", email: "nova@pending.example", purpose: "verify", status: "valid", expiresAt: now + TOKEN_TTL_MS },
    { token: "ver_nova_expired", email: "nova@pending.example", purpose: "verify", status: "expired", expiresAt: now - 1 },
    { token: "ver_nova_used", email: "nova@pending.example", purpose: "verify", status: "used", expiresAt: now + TOKEN_TTL_MS },
    { token: "rst_maya_valid", email: "maya@northline.example", purpose: "reset", status: "valid", expiresAt: now + TOKEN_TTL_MS },
    { token: "rst_maya_expired", email: "maya@northline.example", purpose: "reset", status: "expired", expiresAt: now - 1 },
    { token: "rst_maya_used", email: "maya@northline.example", purpose: "reset", status: "used", expiresAt: now + TOKEN_TTL_MS },
  ];
}

function seedMailbox() {
  const samples: Array<{ to: string; kind: MockMailKind; state: MockMailState; token: string }> = [
    { to: "nova@pending.example", kind: "verify", state: "valid", token: "ver_nova_valid" },
    { to: "nova@pending.example", kind: "verify", state: "expired", token: "ver_nova_expired" },
    { to: "nova@pending.example", kind: "verify", state: "used", token: "ver_nova_used" },
    { to: "maya@northline.example", kind: "reset", state: "valid", token: "rst_maya_valid" },
    { to: "maya@northline.example", kind: "reset", state: "expired", token: "rst_maya_expired" },
    { to: "maya@northline.example", kind: "reset", state: "used", token: "rst_maya_used" },
  ];
  for (const sample of samples) {
    const path = sample.kind === "verify" ? "/verify-email" : "/reset-password";
    useMockOutboxStore.getState().add({
      to: sample.to,
      kind: sample.kind,
      state: sample.state,
      href: `${path}?token=${sample.token}&email=${encodeURIComponent(sample.to)}`,
    });
  }
}

export function persistAuth() {
  const state = authState();
  persistAuthRecords(state.accounts, state.tokens);
}

export function authState(): AuthState {
  const scope = globalThis as typeof globalThis & { [KEY]?: AuthState };
  if (!scope[KEY]) {
    const accounts = createAccounts();
    const tokens = seedTokens(Date.now());
    captureAuthSeed(accounts, tokens);
    scope[KEY] = { accounts, tokens, challenges: new Map(), seeded: false };
  }
  const known = new Set(scope[KEY].accounts.map((account) => account.id));
  for (const account of createAccounts()) {
    if (!known.has(account.id)) {
      scope[KEY].accounts.push(account);
    }
  }
  if (!scope[KEY].seeded) {
    scope[KEY].seeded = true;
    seedMailbox();
    for (const token of scope[KEY].tokens) {
      if (isRuntimeToken(token.token)) {
        const path = token.purpose === "verify" ? "/verify-email" : "/reset-password";
        useMockOutboxStore.getState().add({
          to: token.email,
          kind: token.purpose,
          state: token.status,
          href: `${path}?token=${token.token}&email=${encodeURIComponent(token.email)}`,
        });
      }
    }
  }
  return scope[KEY];
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function findAccount(email: string) {
  const normalized = normalizeEmail(email);
  const account = authState().accounts.find((item) => item.email === normalized);
  const secret = secrets.find((item) => item.email === normalized);
  if (account && secret && account.password !== secret.password) {
    account.password = secret.password;
  }
  return account;
}

export function findAccountById(userId: string) {
  return authState().accounts.find((account) => account.id === userId);
}

export function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  if (!local || !domain) {
    return email;
  }
  return `${local.slice(0, 1)}***@${domain}`;
}

export function issueToken(email: string, purpose: MockMailKind) {
  const token = `${purpose === "verify" ? "ver" : "rst"}_${crypto.randomUUID()}`;
  authState().tokens.push({
    token,
    email,
    purpose,
    status: "valid",
    expiresAt: Date.now() + TOKEN_TTL_MS,
  });
  const path = purpose === "verify" ? "/verify-email" : "/reset-password";
  useMockOutboxStore.getState().add({
    to: email,
    kind: purpose,
    state: "valid",
    href: `${path}?token=${token}&email=${encodeURIComponent(email)}`,
  });
  return token;
}

export function readToken(token: string, purpose: MockMailKind) {
  const record = authState().tokens.find((item) => item.token === token && item.purpose === purpose);
  if (!record) {
    return null;
  }
  if (record.status === "valid" && Date.now() > record.expiresAt) {
    record.status = "expired";
  }
  return record;
}

export function openChallenge(userId: string, rememberDevice: boolean) {
  const id = `ch_${crypto.randomUUID()}`;
  authState().challenges.set(id, { userId, attempts: 0, createdAt: Date.now(), rememberDevice });
  return id;
}

export function readChallenge(id: string) {
  const challenge = authState().challenges.get(id);
  if (!challenge) {
    return null;
  }
  if (Date.now() - challenge.createdAt > CHALLENGE_TTL_MS) {
    return { ...challenge, expired: true as const };
  }
  return { ...challenge, expired: false as const };
}

export function saveChallenge(id: string, attempts: number) {
  const current = authState().challenges.get(id);
  if (current) {
    current.attempts = attempts;
  }
}
