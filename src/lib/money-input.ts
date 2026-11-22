export function parseMoneyInput(value: string) {
  const trimmed = value.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return null;
  }
  const [major, fraction = ""] = trimmed.split(".");
  const cents = Number(fraction.padEnd(2, "0"));
  return Number(major) * 100 + cents;
}

export function formatMoneyInput(amountMinor: number) {
  const major = Math.floor(amountMinor / 100);
  const minor = (amountMinor % 100).toString().padStart(2, "0");
  return `${major}.${minor}`;
}
