import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { PricingPage } from "@/features/marketing/pricing-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("marketing.pricingPage");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function Page() {
  return <PricingPage />;
}
