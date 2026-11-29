"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { useInquiryReply } from "@/features/inquiries/use-inquiries";
import { ApiError } from "@/lib/api/client";
import type { InquiryDetail } from "@/schemas/inquiries";

export function InquiryThread({ inquiry }: { inquiry: InquiryDetail }) {
  const t = useTranslations("inquiries");
  const reply = useInquiryReply(inquiry.id);
  const [body, setBody] = useState("");
  const message = reply.error instanceof ApiError ? reply.error.message : "";

  return (
    <section className="space-y-3" aria-label={t("thread")}>
      <h2 className="text-sm font-semibold">{t("thread")}</h2>
      <ul className="space-y-2">
        {inquiry.messages.map((item) => (
          <li key={item.id} className="rounded-md border border-border p-3 text-sm">
            <p className="text-muted-foreground">{item.authorId === "guest" ? t("guest") : t("staff")}</p>
            <p>{item.body}</p>
          </li>
        ))}
      </ul>
      <form
        className="space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          reply.mutate(body, { onSuccess: () => setBody("") });
        }}
      >
        {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
        <label className="block text-sm" htmlFor="inquiry-reply">{t("reply")}</label>
        <textarea id="inquiry-reply" className="h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" value={body} onChange={(event) => setBody(event.target.value)} />
        <Button type="submit" disabled={reply.isPending}>{t("sendReply")}</Button>
      </form>
    </section>
  );
}
