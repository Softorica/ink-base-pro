import { expect, test, type Page } from "@playwright/test";

import { openDev, resetMock, signIn, signOut, signPlatform, TOTP } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

async function owner(page: Page) {
  await signIn(page, "jordan@harborandco.example");
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("Business reporting (RPT-01): the report totals match the seeded payments and bookings", async ({ page }) => {
  await owner(page);
  await page.goto("/reports");
  await expect(page.getByText("Verified revenue USD 1064.00")).toBeVisible();
  await expect(page.getByText("Pending bank USD 89.00")).toBeVisible();
  await expect(page.getByText("No-shows 0")).toBeVisible();
  await page.getByRole("button", { name: "Compare" }).click();
  await expect(page.getByText("Previous verified USD 0.00")).toBeVisible();
});

test("Business reporting (RPT-01): pending bank transfers stay separate and export hides when the flag is off", async ({ page }) => {
  await signPlatform(page);
  await page.goto("/admin/flags");
  const flag = page.locator("main").getByRole("article", { name: "Reports export" });
  await flag.getByLabel("Rollout").selectOption("off");
  await flag.getByLabel("Reason").fill("Hide report export");
  await flag.getByRole("button", { name: "Update" }).click();
  await expect(flag.getByText("Hide report export")).toBeVisible();
  await signOut(page, "platform@inkbase.example");
  await owner(page);
  await page.goto("/reports");
  await expect(page.getByText("Verified revenue USD 1064.00")).toBeVisible();
  await expect(page.getByText("Pending bank USD 89.00")).toBeVisible();
  await expect(page.getByRole("button", { name: "Export" })).toHaveCount(0);
});

test("Artist performance (RPT-02): an artist sees only their own numbers and a receptionist sees no financial report", async ({ page }) => {
  await signIn(page, "avery@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/reports");
  await page.getByRole("tab", { name: "Artist performance" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Avery" })).toBeVisible();
  await expect(page.getByText("Rowan")).toHaveCount(0);
  await signOut(page, "avery@harborandco.example");
  await signIn(page, "riley@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/reports");
  await expect(page.getByText("Financial figures are hidden.")).toBeVisible();
  await expect(page.getByText("Verified revenue")).toHaveCount(0);
  await signOut(page, "riley@harborandco.example");
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/reports");
  await expect(page.getByRole("tab", { name: "Artist performance" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("listitem").filter({ hasText: "Avery" })).toBeVisible();
  await expect(page.getByText("USD")).toHaveCount(0);
});

test("Client funnel (RPT-03): inquiry to booking conversion is shown for the owner", async ({ page }) => {
  await owner(page);
  await page.goto("/reports");
  await page.getByRole("tab", { name: "Client funnel" }).click();
  await expect(page.getByText("1 of 8 inquiries booked")).toBeVisible();
});

test("Automation builder (FRD STU-10): a test lands in the mailbox and a marketing rule needs consent", async ({ page }) => {
  await owner(page);
  await page.goto("/marketing");
  await page.getByRole("button", { name: "Test" }).click();
  await expect(page.getByText("Test sent")).toBeVisible();
  await openDev(page);
  await page.getByRole("tab", { name: "Mock emails" }).click();
  await expect(page.locator("#dev-toolbar-panel").getByText(/Hello/)).toBeVisible();
  await page.goto("/marketing");
  await page.getByRole("button", { name: /Aftercare follow-up/ }).click();
  await page.getByLabel("Client").selectOption({ label: "Noah Bennett" });
  await page.getByRole("button", { name: "Test" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Outreach consent is required." })).toBeVisible();
});

test("Automation builder (FRD STU-10): cancelling a booking suppresses its reminder and pause stops executions", async ({ page }) => {
  await owner(page);
  await page.goto("/marketing");
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByRole("button", { name: /Session reminder · paused/ })).toBeVisible();
  await page.goto("/calendar/bkg_hb_2");
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByText("Confirmed", { exact: true })).toBeVisible();
  await page.goto("/marketing");
  await expect(page.getByText("Rule is paused.")).toBeVisible();
  await page.goto("/calendar/bkg_hb_1");
  await page.getByLabel("Reason").fill("Client called");
  await page.getByRole("button", { name: "Cancel booking" }).click();
  await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
  await page.goto("/marketing");
  await expect(page.getByText("Reminder suppressed because the booking was cancelled")).toBeVisible();
});
