"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api/client";

import { useKioskStore } from "./kiosk-store";
import { useKioskPost, type KioskVisit } from "./use-kiosk";

const field = "h-16 w-full text-xl";

export function KioskSearch() {
  const t = useTranslations("kiosk");
  const router = useRouter();
  const remember = useKioskStore((state) => state.remember);
  const resetTick = useKioskStore((state) => state.resetTick);
  const find = useKioskPost<KioskVisit>("/kiosk");
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [attempts, setAttempts] = useState(0);
  const message = find.error instanceof ApiError ? find.error.message : "";

  function submit(event: FormEvent) {
    event.preventDefault();
    find.mutate({ reference, phone }, {
      onSuccess: (visit) => {
        remember(visit.token);
        router.push("/kiosk/forms");
      },
      onError: () => setAttempts((count) => count + 1),
    });
  }

  return (
    <form key={resetTick} className="mx-auto grid max-w-xl gap-6" onSubmit={submit}>
      <h1 className="text-4xl font-semibold">{t("title")}</h1>
      {message ? <p role="alert" className="text-lg">{message}</p> : null}
      <div className="space-y-2">
        <Label htmlFor="kiosk-reference" className="text-lg">{t("reference")}</Label>
        <Input id="kiosk-reference" className={field} value={reference} autoComplete="off" onChange={(event) => setReference(event.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="kiosk-phone" className="text-lg">{t("phone")}</Label>
        <Input id="kiosk-phone" className={field} inputMode="numeric" autoComplete="off" value={phone} onChange={(event) => setPhone(event.target.value)} />
      </div>
      <Button type="submit" className="h-16 text-xl" disabled={find.isPending || attempts >= 3}>{t("find")}</Button>
    </form>
  );
}
