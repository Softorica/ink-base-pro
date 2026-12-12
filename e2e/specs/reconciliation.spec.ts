import { expect, test } from "@playwright/test";

import { appAlert, signIn, signOut, TOTP } from "../helpers/app";

async function asSam(page: import("@playwright/test").Page) {
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
}

async function asQuinn(page: import("@playwright/test").Page) {
  await signIn(page, "quinn@harborandco.example");
  await expect(page).toHaveURL(/\/two-factor/);
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.removeItem("inkbase-mock-db-v1");
    sessionStorage.removeItem("inkbase-session");
    sessionStorage.removeItem("inkbase-mock-scenario");
  });
});

test("Refunds and reconciliation (FIN-05): partial refund of a split-tender invoice allocates correctly and sets Partially refunded", async ({ page }) => {
  await asSam(page);
  await page.goto("/payments/new?invoice=inv_hb_8");
  await page.getByLabel("Amount").fill("200.00");
  await page.getByLabel("Cash received").fill("200.00");
  await page.getByRole("button", { name: "Record cash" }).click();
  await expect(page.locator("#payment-due").locator("visible=true")).toHaveText("USD 232.00");
  await page.goto("/payments/new?invoice=inv_hb_8");
  await page.getByLabel("Tender").selectOption("card");
  await page.getByLabel("Amount").fill("232.00");
  await page.getByRole("button", { name: "Stripe checkout" }).click();
  await page.getByRole("button", { name: "Apply verified payment event" }).click();
  await expect(page.locator("#payment-due").locator("visible=true")).toHaveText("USD 0.00");
  await signOut(page, "sam@harborandco.example");
  await asQuinn(page);
  await page.goto("/reconciliation");
  await page.locator("#refund-invoice").selectOption({ label: "INV-1006" });
  await page.locator("#refund-amount").fill("216.00");
  await page.getByRole("button", { name: "Refund", exact: true }).click();
  const result = page.getByRole("region", { name: "Refund result" });
  await expect(result).toContainText("Partially refunded");
  await expect(result).toContainText("Cash USD 100.00");
  await expect(result).toContainText("Card USD 116.00");
  await expect(result).toContainText("Tax reversed USD 16.00");
});

test("Refunds and reconciliation (FIN-05): a refund cannot exceed what was paid", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/reconciliation");
  await page.locator("#refund-invoice").selectOption({ label: "INV-1003" });
  await page.locator("#refund-amount").fill("200.00");
  await page.getByRole("button", { name: "Refund", exact: true }).click();
  await expect(appAlert(page)).toHaveText("Refund exceeds what was paid.");
});

test("Refunds and reconciliation (FIN-05): a credit note is linked and immutable", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/reconciliation");
  await page.locator("#credit-invoice").selectOption({ label: "INV-1006" });
  await page.locator("#credit-amount").fill("10.00");
  await page.getByRole("button", { name: "Issue credit note" }).click();
  const note = page.getByRole("region", { name: "Credit note" });
  await expect(note.getByRole("heading", { name: "CN-1002" })).toBeVisible();
  await expect(note.getByRole("link", { name: "INV-1006" })).toBeVisible();
  await expect(note).toContainText("An issued credit note cannot be changed.");
  await expect(note.getByLabel("Amount")).toHaveCount(0);
});

test("Refunds and reconciliation (FIN-05): matching a statement line verifies a pending bank payment", async ({ page }) => {
  await asQuinn(page);
  await page.goto("/reconciliation");
  const line = page.getByRole("listitem").filter({ hasText: "SEED-inv_hb_2" });
  await line.getByRole("button", { name: "Match" }).click();
  await expect(line).toContainText("Verified/Paid");
  await expect(page.getByRole("listitem").filter({ hasText: "NONE-BANK-hb" })).toContainText("No matching bank entry");
  await expect(page.getByRole("listitem").filter({ hasText: "DUP-hb" }).first()).toContainText("Duplicate reference");
});

test("Refunds and reconciliation (FIN-05): Receptionist denied", async ({ page }) => {
  await signIn(page, "riley@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/reconciliation");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
});
