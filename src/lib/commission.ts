type Visit = { id: string; artistId: string; status: string; startsAt: string };
type Tender = { bookingId: string; status: string; amountMinor: number; refundedMinor: number };

export function periodKey(offset: number, now = new Date()) {
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1));
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${date.getUTCFullYear()}-${month}`;
}

export function commissionBase(visits: Visit[], tenders: Tender[], artistId: string, period: string) {
  const ids = new Set(visits.filter((item) => item.artistId === artistId && item.status === "completed" && item.startsAt.slice(0, 7) === period).map((item) => item.id));
  return tenders.reduce((sum, item) => {
    if (!ids.has(item.bookingId) || (item.status !== "verified" && item.status !== "partially_refunded")) {
      return sum;
    }
    return sum + item.amountMinor - item.refundedMinor;
  }, 0);
}

export function commissionMinor(baseMinor: number, rateBps: number) {
  return Math.round((baseMinor * rateBps) / 10000);
}
