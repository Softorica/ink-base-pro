import { saveMockRecords } from "@/mocks/db";
import { readMockEnvelope, type MockAccount, type MockToken } from "@/mocks/persist";
import type { AuthAccount, AuthToken } from "@/mocks/auth/state";

let accountBaseline: Map<string, string> | null = null;
let tokenBaseline: Map<string, string> | null = null;

function accountBody(account: AuthAccount) {
  return JSON.stringify({
    id: account.id,
    email: account.email,
    name: account.name,
    password: account.password,
    verifiedAt: account.verifiedAt,
    mfaEnabled: account.mfaEnabled,
    recoveryCodes: account.recoveryCodes,
    failedLogins: account.failedLogins,
    locked: account.locked,
    forbidden: account.forbidden,
    resendCount: account.resendCount,
    resendAvailableAt: account.resendAvailableAt,
  });
}

function tokenBody(token: AuthToken) {
  return `${token.email}:${token.purpose}:${token.status}`;
}

function applyAccounts(accounts: AuthAccount[], saved: MockAccount[]) {
  for (const item of saved) {
    const index = accounts.findIndex((account) => account.id === item.id);
    if (index >= 0) {
      accounts[index] = { ...accounts[index], ...item };
    } else {
      accounts.push({ ...item });
    }
  }
}

function applyTokens(tokens: AuthToken[], saved: MockToken[]) {
  for (const item of saved) {
    const index = tokens.findIndex((token) => token.token === item.token);
    if (index >= 0) {
      tokens[index] = { ...tokens[index], ...item };
    } else {
      tokens.push({ ...item });
    }
  }
}

export function captureAuthSeed(accounts: AuthAccount[], tokens: AuthToken[]) {
  accountBaseline = new Map(accounts.map((account) => [account.id, accountBody(account)]));
  tokenBaseline = new Map(tokens.map((token) => [token.token, tokenBody(token)]));
  const envelope = readMockEnvelope();
  if (!envelope) {
    return;
  }
  applyAccounts(accounts, envelope.accounts);
  applyTokens(tokens, envelope.tokens);
}

export function persistAuthRecords(accounts: AuthAccount[], tokens: AuthToken[]) {
  saveMockRecords({
    accounts: accounts.filter((account) => accountBaseline?.get(account.id) !== accountBody(account)),
    tokens: tokens.filter((token) => tokenBaseline?.get(token.token) !== tokenBody(token)),
  });
}

export function isRuntimeToken(token: string) {
  return tokenBaseline?.has(token) !== true;
}
