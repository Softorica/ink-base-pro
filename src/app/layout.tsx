import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { Suspense } from "react";

import { DevToolbar } from "@/components/dev/dev-toolbar";
import { AppProviders } from "@/components/layout/app-providers";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--font-dm-sans",
});

export const metadata: Metadata = {
  title: "InkBase Pro",
  description: "US-first tattoo studio software.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} className={`${dmSans.variable} dark h-full`}>
      <body className="min-h-full bg-background font-sans text-foreground antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AppProviders>
            <TooltipProvider>
              {children}
              {process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_MOCK_TOOLS === "1" ? (
                <Suspense fallback={null}>
                  <DevToolbar />
                </Suspense>
              ) : null}
              <Toaster />
            </TooltipProvider>
          </AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
