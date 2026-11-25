"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

const FILTERS = ["artist", "station", "status", "view", "date"] as const;

export type CalendarMode = "day" | "week" | "agenda";

export function useCalendarParams() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const viewParam = params.get("view");
  const view: CalendarMode = viewParam === "day" || viewParam === "agenda" ? viewParam : "week";

  function replace(patch: Partial<Record<(typeof FILTERS)[number], string>>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    }
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  const kept = new URLSearchParams();
  for (const key of FILTERS) {
    const value = params.get(key);
    if (value) {
      kept.set(key, value);
    }
  }

  return {
    artistId: params.get("artist") ?? "",
    station: params.get("station") ?? "",
    status: params.get("status") ?? "",
    view,
    date: params.get("date") ?? "",
    prefill: params.get("prefill") === "1",
    clientId: params.get("client") ?? "",
    serviceId: params.get("service") ?? "",
    bookArtist: params.get("bookArtist") ?? "",
    bookTime: params.get("time") ?? "",
    waitlistId: params.get("waitlist") ?? "",
    returnQuery: kept.toString(),
    replace,
  };
}
