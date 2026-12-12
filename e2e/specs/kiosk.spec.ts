import { expect, test, type Page } from "@playwright/test";

import { appAlert, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.removeItem("inkbase-mock-db-v1");
    sessionStorage.removeItem("inkbase-session");
    sessionStorage.removeItem("inkbase-mock-scenario");
  });
});

async function asRiley(page: Page) {
  await signIn(page, "riley@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
}

async function findVisit(page: Page, reference: string, phone: string) {
  await page.getByLabel("Booking reference").fill(reference);
  await page.getByLabel("Last 4 digits of the phone").fill(phone);
  await page.getByRole("button", { name: "Find visit" }).click();
}

test("Kiosk check-in (KSK-01): correct reference plus last 4 digits finds only that visit", async ({ page }) => {
  await asRiley(page);
  await page.goto("/reception");
  await page.getByRole("link", { name: "Open kiosk" }).click();
  await expect(page).toHaveURL(/\/kiosk$/);
  await findVisit(page, "bkg_rx_forms", "0215");
  const visit = page.locator("main");
  await expect(visit.getByRole("heading", { name: "Eden Brooks" })).toBeVisible();
  await expect(visit.getByText("bkg_rx_forms")).toBeVisible();
  await expect(visit.getByText("Kai Nguyen").locator("visible=true")).toHaveCount(0);
});

test("Kiosk check-in (KSK-01): a wrong code is throttled with a generic message", async ({ page }) => {
  await asRiley(page);
  await page.goto("/kiosk");
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await findVisit(page, "bkg_missing", "0000");
    await expect(appAlert(page)).toHaveText("We could not match that visit.");
  }
  await expect(page.getByRole("button", { name: "Find visit" })).toBeDisabled();
  await expect(page.locator("main").getByText("Eden Brooks")).toHaveCount(0);
  await expect(page.locator("main").getByText("Kai Nguyen")).toHaveCount(0);
});

test("Kiosk check-in (KSK-01): another client's details are never shown", async ({ page }) => {
  await asRiley(page);
  await page.goto("/kiosk");
  await findVisit(page, "bkg_rx_check", "0215");
  await expect(appAlert(page)).toHaveText("We could not match that visit.");
  await expect(page.locator("main").getByText("Kai Nguyen")).toHaveCount(0);
  await expect(page.locator("main").getByText("Eden Brooks")).toHaveCount(0);
});

test("Kiosk forms (KSK-02): signing an outdated form lets the check-in complete and the visit appears in reception", async ({ page }) => {
  await asRiley(page);
  await page.goto("/kiosk");
  await findVisit(page, "bkg_rx_forms", "0215");
  await expect(page.getByText("This form is outdated. A new signature is required.")).toBeVisible();
  await page.getByRole("button", { name: "Re-sign" }).click();
  await page.getByLabel("Full name").fill("Eden Brooks");
  await page.getByLabel("Date of birth").fill("1992-03-04");
  await page.getByLabel("I am in good health").selectOption("Yes");
  await page.getByLabel("Signer name").fill("Eden Brooks");
  await page.getByLabel("Typed signature").fill("Eden Brooks");
  await page.getByRole("button", { name: "Sign form" }).click();
  await expect(page.getByText("Version 2")).toBeVisible();
  await expect(page.getByRole("button", { name: "Check in" })).toBeEnabled();
  await page.getByRole("button", { name: "Check in" }).click();
  await expect(page.getByRole("heading", { name: "You're checked in." })).toBeVisible();
  await expect(page.getByText("Eden Brooks")).toHaveCount(0);
  await page.goto("/reception");
  await expect(page.getByRole("article", { name: "Eden Brooks" }).getByText("Checked-in")).toBeVisible();
});

test("Kiosk forms (KSK-02): data is cleared after Done and after idle", async ({ page }) => {
  await asRiley(page);
  await page.clock.install();
  await page.goto("/kiosk");
  await findVisit(page, "bkg_rx_forms", "0215");
  await page.clock.fastForward(1000);
  await expect(page.getByRole("heading", { name: "Eden Brooks" })).toBeVisible();
  await page.clock.fastForward(46_000);
  await expect(page.locator("#kiosk-countdown")).toContainText("Resetting in");
  await page.clock.fastForward(20_000);
  await expect(page.getByRole("heading", { name: "Check in" })).toBeVisible();
  await expect(page.getByText("Eden Brooks")).toHaveCount(0);
  await expect(page.getByLabel("Booking reference")).toHaveValue("");
  const stored = await page.evaluate(() => Object.keys(sessionStorage).some((key) => key.toLowerCase().includes("kiosk")));
  expect(stored).toBe(false);

  await findVisit(page, "bkg_rx_forms", "0215");
  await page.clock.fastForward(1000);
  await page.getByRole("button", { name: "Re-sign" }).click();
  await page.clock.fastForward(1000);
  await page.getByLabel("Full name").fill("Eden Brooks");
  await page.getByLabel("Date of birth").fill("1992-03-04");
  await page.getByLabel("I am in good health").selectOption("Yes");
  await page.getByLabel("Signer name").fill("Eden Brooks");
  await page.getByLabel("Typed signature").fill("Eden Brooks");
  await page.getByRole("button", { name: "Sign form" }).click();
  await page.clock.fastForward(1000);
  await page.getByRole("button", { name: "Check in" }).click();
  await page.clock.fastForward(1000);
  await expect(page.getByRole("heading", { name: "You're checked in." })).toBeVisible();
  await expect(page.getByText("Eden Brooks")).toHaveCount(0);
  await page.clock.fastForward(16_000);
  await expect(page.getByRole("heading", { name: "Check in" })).toBeVisible();
  await expect(page.getByLabel("Booking reference")).toHaveValue("");
});
