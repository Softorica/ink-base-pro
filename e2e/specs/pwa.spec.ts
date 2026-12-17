import { expect, test } from "@playwright/test";

import { resetMock, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

test("PWA (Architecture): the manifest and service worker are registered", async ({ page }) => {
  await page.goto("/");
  const href = await page.locator('link[rel="manifest"]').getAttribute("href");
  expect(href).toBeTruthy();
  const manifest = await page.request.get(href ?? "/manifest.webmanifest");
  expect(manifest.ok()).toBeTruthy();
  const body = (await manifest.json()) as { name: string; theme_color: string; icons: { src: string }[] };
  expect(body.name).toBe("InkBase Pro");
  expect(body.theme_color.toLowerCase()).toBe("#007d88");
  expect(body.icons.some((icon) => icon.src.includes("icon-192.png"))).toBeTruthy();
  const offline = await page.request.get("/offline.html");
  expect(offline.ok()).toBeTruthy();
  await expect.poll(async () => page.evaluate(async () => {
    const ready = await navigator.serviceWorker?.getRegistration();
    return Boolean(ready);
  })).toBeTruthy();
});

test("PWA (Architecture): the kiosk shows offline and recovers", async ({ page }) => {
  await signIn(page, "riley@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/kiosk");
  await expect(page.locator("#kiosk-offline")).toHaveCount(0);
  await page.context().setOffline(true);
  await expect(page.locator("#kiosk-offline")).toBeVisible();
  await page.context().setOffline(false);
  await expect(page.locator("#kiosk-offline")).toHaveCount(0);
});
