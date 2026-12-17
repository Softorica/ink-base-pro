import { expect, test } from "@playwright/test";

import { TOTP, appAlert, resetMock, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

test("Booking rules (SRS BKG): buffers and notice remove slots from public booking", async ({ page }) => {
  await signIn(page, "jordan@harborandco.example");
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/public/studios/harbor-and-co/book");
  await page.getByLabel("Service").selectOption({ label: "Custom piece" });
  await page.getByLabel("Artist").selectOption({ label: "Jordan" });
  await page.getByLabel("Branch").selectOption({ label: "Capitol Hill" });
  await page.getByLabel("Date").fill("2026-12-22");
  await expect(page.getByRole("radio", { name: "14:00" })).toBeVisible();
  await page.goto("/services");
  await page.getByRole("link", { name: "Custom piece" }).click();
  const form = page.locator("form").filter({ has: page.locator("#service-buffer") });
  await form.getByLabel("Buffer minutes").fill("400");
  await form.getByLabel("Minimum notice (hours)").fill("1000");
  await form.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Saved")).toBeVisible();
  await page.goto("/public/studios/harbor-and-co/book");
  await page.getByLabel("Service").selectOption({ label: "Custom piece" });
  await page.getByLabel("Artist").selectOption({ label: "Jordan" });
  await page.getByLabel("Branch").selectOption({ label: "Capitol Hill" });
  await page.getByLabel("Date").fill("2026-12-22");
  await expect(page.getByText("No open slots for this day.")).toBeVisible();
  await expect(page.getByRole("radio")).toHaveCount(0);
});

test("Booking rules (SRS BKG): a DST-crossing booking keeps its local time", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/calendar");
  await page.getByRole("button", { name: "New booking" }).click();
  const form = page.locator("form").filter({ has: page.getByRole("heading", { name: "New booking" }) });
  await form.getByLabel("Date").fill("2026-03-10");
  await form.getByLabel("Start time").fill("10:00");
  await form.getByRole("button", { name: "Create booking" }).click();
  await expect(page.getByTestId("booking-time")).toContainText("2026-03-10 10:00");
  await page.goto("/calendar");
  await page.getByRole("button", { name: "New booking" }).click();
  const later = page.locator("form").filter({ has: page.getByRole("heading", { name: "New booking" }) });
  await later.getByLabel("Client").selectOption({ label: "Juniper Cole" });
  await later.getByLabel("Date").fill("2026-11-03");
  await later.getByLabel("Start time").fill("10:00");
  await later.getByRole("button", { name: "Create booking" }).click();
  await expect(page.getByTestId("booking-time")).toContainText("2026-11-03 10:00");
});

test("Booking rules (SRS BKG): overlapping sessions are blocked", async ({ page }) => {
  await signIn(page, "avery@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/sessions/bkg_rx_ready");
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  await page.goto("/sessions/bkg_rx_consent");
  await page.getByRole("button", { name: "Start" }).click();
  await expect(appAlert(page)).toHaveText("That artist or station already has a session.");
});

test("Solo dashboard (PRD): the solo dashboard shows the lightweight layout", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  const home = page.getByRole("navigation", { name: "Studio today" });
  await expect(home.getByRole("link", { name: "Today" })).toBeVisible();
  await expect(home.getByRole("link", { name: "Requests" })).toBeVisible();
  await expect(home.getByRole("link", { name: "Calendar" })).toBeVisible();
  await expect(home.getByRole("link", { name: "Clients" })).toBeVisible();
  await expect(home.getByRole("link", { name: "Services" })).toBeVisible();
  await expect(home.getByRole("link", { name: "Payments" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Key metrics" })).toBeVisible();
});

test("Setup checklist (PRD): the checklist item turns done after the real action", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  const item = page.getByRole("listitem").filter({ hasText: "Enable notifications" });
  await expect(item).toContainText("Open");
  await item.getByRole("link", { name: "Enable notifications" }).click();
  await expect(page).toHaveURL(/\/settings\/notifications$/);
  await page.getByLabel("Enable notifications").check();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Saved").first()).toBeVisible();
  await page.goto("/dashboard");
  await expect(page.getByRole("listitem").filter({ hasText: "Enable notifications" })).toContainText("Done");
});
