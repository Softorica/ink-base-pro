export function formatMinor(amountMinor: number, currency: string) {
  const sign = amountMinor < 0 ? "-" : "";
  const absolute = Math.abs(amountMinor);
  const major = Math.floor(absolute / 100);
  const minor = (absolute % 100).toString().padStart(2, "0");
  return `${sign}${currency} ${major}.${minor}`;
}
