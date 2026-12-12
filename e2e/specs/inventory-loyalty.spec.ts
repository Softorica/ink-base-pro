import { expect, test } from "@playwright/test";

import { appAlert, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.removeItem("inkbase-mock-db-v1");
    sessionStorage.removeItem("inkbase-session");
    sessionStorage.removeItem("inkbase-mock-scenario");
  });
});

test("Inventory (FIN-08 / FRD STU-08): receive then consume updates stock and writes a movement", async ({ page }) => {
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/inventory/stk_hb_ink");
  await expect(page.locator("#on-hand")).toHaveText("On hand 20");
  await page.locator("#stock-units").fill("4");
  await page.locator("#stock-reason").fill("Delivery");
  await page.getByRole("button", { name: "Receive" }).click();
  await expect(page.locator("#on-hand")).toHaveText("On hand 24");
  await page.locator("#stock-units").fill("2");
  await page.locator("#stock-reason").fill("Used");
  await page.getByRole("button", { name: "Consume" }).click();
  await expect(page.locator("#on-hand")).toHaveText("On hand 22");
  await expect(page.locator("#movements")).toContainText("Receive");
  await expect(page.locator("#movements")).toContainText("Consume");
  await expect(page.locator("#movements")).toContainText("Sam");
});

test("Inventory (FIN-08 / FRD STU-08): negative stock is blocked", async ({ page }) => {
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/inventory/stk_hb_ink");
  await page.locator("#stock-units").fill("100");
  await page.locator("#stock-reason").fill("Count");
  await page.getByRole("button", { name: "Consume" }).click();
  await expect(appAlert(page)).toHaveText("Not enough stock.");
  await expect(page.locator("#on-hand")).toHaveText("On hand 20");
});

test("Inventory (FIN-08 / FRD STU-08): an expired lot cannot be used in a session", async ({ page }) => {
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/sessions/bkg_rx_ready");
  await page.locator("#session-lot").selectOption({ label: "LOT-EXP · 8" });
  await page.locator("#session-lot-units").fill("1");
  await page.getByRole("button", { name: "Use lot" }).click();
  await expect(appAlert(page)).toHaveText("This lot is expired.");
});

test("Inventory (FIN-08 / FRD STU-08): the reorder alert appears", async ({ page }) => {
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/inventory");
  await expect(appAlert(page)).toHaveText("Reorder Round liner needles");
});

test("Loyalty / gift cards (FIN-10): gift card redeem reduces the balance and a second redeem over the balance is rejected", async ({ page }) => {
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/loyalty");
  await expect(page.locator("#card-GC-4400")).toContainText("USD 50.00");
  await page.locator("#gift-code").fill("GC-4400");
  await page.locator("#gift-amount").fill("10.00");
  await page.getByRole("button", { name: "Redeem" }).click();
  await expect(page.locator("#card-GC-4400")).toContainText("USD 40.00");
  await page.locator("#gift-amount").fill("50.00");
  await page.getByRole("button", { name: "Redeem" }).click();
  await expect(appAlert(page)).toHaveText("Not enough balance.");
  await expect(page.locator("#card-GC-4400")).toContainText("USD 40.00");
});

test("Loyalty / gift cards (FIN-10): expired promotional credit is rejected", async ({ page }) => {
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/loyalty");
  await page.locator("#gift-code").fill("PROMO-OLD");
  await page.locator("#gift-amount").fill("5.00");
  await page.getByRole("button", { name: "Redeem" }).click();
  await expect(appAlert(page)).toHaveText("This promotional credit has expired.");
});

test("Loyalty / gift cards (FIN-10): gift card used as a tender in Collect payment", async ({ page }) => {
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/payments/new?invoice=inv_hb_8");
  await page.locator("#tender").selectOption("gift");
  await page.locator("#amount").fill("10.00");
  await page.locator("#gift-code").fill("GC-4400");
  await page.getByRole("button", { name: "Record gift card" }).click();
  await expect(page.getByRole("definition").filter({ hasText: "Gift card" })).toBeVisible();
  await page.goto("/loyalty");
  await expect(page.locator("#card-GC-4400")).toContainText("USD 40.00");
});
