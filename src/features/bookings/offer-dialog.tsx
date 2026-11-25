"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { offerWaitlist } from "@/features/calendar/api";
import type { SlotOffer } from "@/schemas/calendar";

export function OfferDialog({ offers, onClose }: { offers: SlotOffer[]; onClose: () => void }) {
  const t = useTranslations("calendar");
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const node = dialog.current;
    if (!node || offers.length === 0) {
      return;
    }
    if (!node.open) {
      node.showModal();
    }
    return () => {
      if (node.open) {
        node.close();
      }
    };
  }, [offers]);

  if (offers.length === 0) {
    return null;
  }

  async function offer(item: SlotOffer) {
    await offerWaitlist(item.id, { date: item.date, time: item.time, artistId: item.artistId });
    dialog.current?.close();
    const params = new URLSearchParams({
      prefill: "1",
      client: item.clientId,
      service: item.serviceId,
      bookArtist: item.artistId,
      date: item.date,
      time: item.time,
      waitlist: item.id,
    });
    router.push(`/calendar?${params.toString()}`);
  }

  return (
    <dialog ref={dialog} aria-labelledby="offer-title" className="w-[min(32rem,calc(100%-2rem))] rounded-md border border-border bg-card p-4 text-card-foreground" onClose={onClose}>
      <h2 id="offer-title" className="text-base font-semibold">{t("offerTitle")}</h2>
      <ul className="mt-3 space-y-2">
        {offers.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>{item.clientName}</span>
            <Button type="button" onClick={() => void offer(item)}>{t("offerSlot")}</Button>
          </li>
        ))}
      </ul>
      <Button type="button" variant="outline" className="mt-3" onClick={() => dialog.current?.close()}>{t("close")}</Button>
    </dialog>
  );
}
