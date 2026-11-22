export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

export function freshExpiry() {
  return new Date(Date.now() + SESSION_TTL_MS).toISOString();
}

export function isSessionExpired(authenticated: boolean, expiresAt: string | null) {
  if (!authenticated || !expiresAt) {
    return false;
  }
  return Date.parse(expiresAt) <= Date.now();
}
