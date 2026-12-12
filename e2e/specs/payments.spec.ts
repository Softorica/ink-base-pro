import { expect, test } from "@playwright/test";

import { appAlert, setScenario, signIn, signOut, TOTP } from "../helpers/app";

const harborInvoice = "/payments/new?invoice=inv_hb_8";

async function asSam(page: import("@playwright/test").Page) {
  await signIn(page, "sam@harborandco.example");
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

test("Collect payment (FIN-03 / FRD STU-06): cash gives an immediate receipt", async ({ page }) => {
  await asSam(page);
  await page.goto(harborInvoice);
  await page.getByLabel("Amount").fill("10.00");
  await page.getByLabel("Cash received").fill("20.00");
  await page.getByRole("button", { name: "Record cash" }).click();
  await expect(page.getByText("Verified/Paid")).toBeVisible();
  await expect(page.locator("#payment-due").locator("visible=true")).toHaveText("USD 422.00");
  await page.getByRole("link", { name: "Receipt" }).click();
  const receipt = page.getByRole("article");
  await expect(receipt.getByRole("heading", { name: "Receipt" })).toBeVisible();
  await expect(receipt.getByText("USD 10.00", { exact: true })).toBeVisible();
  await expect(receipt.getByText("Verified/Paid", { exact: true })).toBeVisible();
});

test("Collect payment (FIN-03 / FRD STU-06): bank transfer stays Pending under Harbor dual control until a different Finance user verifies", async ({ page }) => {
  await asSam(page);
  await page.goto("/payments");
  await expect(page.getByText("Dual control is on. A different authorized user must verify a bank transfer.")).toBeVisible();
  await page.goto(harborInvoice);
  await page.getByLabel("Tender").selectOption("bank");
  await page.getByLabel("Amount").fill("25.00");
  await page.getByLabel("Bank").fill("First Regional Bank");
  await page.getByLabel("Reference").fill("WIRE-410");
  await page.getByLabel("Date").fill("2026-12-10");
  await page.getByLabel("Evidence").fill("wire-410.pdf");
  await page.getByRole("button", { name: "Mark bank transfer pending" }).click();
  await expect(page.getByText("Pending", { exact: true })).toBeVisible();
  await expect(page.getByText("Sam", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Verify" })).toHaveCount(0);
  const url = page.url();
  await signOut(page, "sam@harborandco.example");
  await signIn(page, "quinn@harborandco.example");
  await expect(page).toHaveURL(/\/two-factor/);
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto(url);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page.getByText("Verified/Paid")).toBeVisible();
  await expect(page.getByText("Quinn", { exact: true })).toBeVisible();
});

test("Collect payment (FIN-03 / FRD STU-06): Northline can self-verify a bank transfer when dual control is off", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/payments");
  await expect(page.getByText("Dual control is off. An authorized user may verify their own bank transfer.")).toBeVisible();
  await page.goto("/payments/new?invoice=inv_nl_8");
  await page.getByLabel("Tender").selectOption("bank");
  await page.getByLabel("Amount").fill("20.00");
  await page.getByLabel("Bank").fill("Northline Bank");
  await page.getByLabel("Reference").fill("WIRE-NL-20");
  await page.getByLabel("Date").fill("2026-12-10");
  await page.getByLabel("Evidence").fill("wire-nl-20.pdf");
  await page.getByRole("button", { name: "Mark bank transfer pending" }).click();
  await expect(page.getByText("Pending", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page.getByText("Verified/Paid", { exact: true })).toBeVisible();
  await expect(page.locator("dd").filter({ hasText: "Maya" })).toHaveCount(2);
});

test("Collect payment (FIN-03 / FRD STU-06): duplicate bank reference is rejected", async ({ page }) => {
  await asSam(page);
  await page.goto(harborInvoice);
  await page.getByLabel("Tender").selectOption("bank");
  await page.getByLabel("Amount").fill("15.00");
  await page.getByLabel("Bank").fill("First Regional Bank");
  await page.getByLabel("Reference").fill("WIRE-900");
  await page.getByLabel("Date").fill("2026-12-10");
  await page.getByLabel("Evidence").fill("wire-900.pdf");
  await page.getByRole("button", { name: "Mark bank transfer pending" }).click();
  await expect(page.getByText("Pending", { exact: true })).toBeVisible();
  await page.goto(harborInvoice);
  await page.getByLabel("Tender").selectOption("bank");
  await page.getByLabel("Amount").fill("15.00");
  await page.getByLabel("Bank").fill("First Regional Bank");
  await page.getByLabel("Reference").fill("wire-900");
  await page.getByLabel("Date").fill("2026-12-11");
  await page.getByLabel("Evidence").fill("wire-900-again.pdf");
  await page.getByRole("button", { name: "Mark bank transfer pending" }).click();
  await expect(appAlert(page)).toHaveText("That bank reference is already used.");
});

test("Collect payment (FIN-03 / FRD STU-06): split cash plus card updates the balance", async ({ page }) => {
  await asSam(page);
  await page.goto(harborInvoice);
  await expect(page.locator("#payment-due")).toHaveText("USD 432.00");
  await page.getByLabel("Amount").fill("200.00");
  await page.getByLabel("Cash received").fill("200.00");
  await page.getByRole("button", { name: "Record cash" }).click();
  await expect(page.locator("#payment-due").locator("visible=true")).toHaveText("USD 232.00");
  await page.goto(harborInvoice);
  await page.getByLabel("Tender").selectOption("card");
  await page.getByLabel("Amount").fill("232.00");
  await page.getByRole("button", { name: "Stripe checkout" }).click();
  await expect(page.getByText("Initiated")).toBeVisible();
  await expect(page.locator("#payment-due").locator("visible=true")).toHaveText("USD 232.00");
  await page.getByRole("button", { name: "Apply verified payment event" }).click();
  await expect(page.getByText("Verified/Paid")).toBeVisible();
  await expect(page.locator("#payment-due").locator("visible=true")).toHaveText("USD 0.00");
});

test("Collect payment (FIN-03 / FRD STU-06): overpayment is rejected", async ({ page }) => {
  await asSam(page);
  await page.goto(harborInvoice);
  await page.getByLabel("Amount").fill("500.00");
  await page.getByLabel("Cash received").fill("500.00");
  await page.getByRole("button", { name: "Record cash" }).click();
  await expect(appAlert(page)).toHaveText("Amount is above the remaining balance.");
});

test("Collect payment (FIN-03 / FRD STU-06): card is disabled for Northline", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/payments/new?invoice=inv_nl_8");
  await expect(page.locator("#tender option[value='card']")).toBeDisabled();
  await page.getByRole("link", { name: "Connect" }).click();
  await expect(page.getByRole("heading", { name: "Connect" })).toBeVisible();
});

test("Collect payment (FIN-03 / FRD STU-06): slow scenario shows pending and error shows failed", async ({ page }) => {
  await asSam(page);
  await page.goto(harborInvoice);
  await setScenario(page, "slow");
  await page.getByLabel("Tender").selectOption("card");
  await page.getByLabel("Amount").fill("10.00");
  await page.getByRole("button", { name: "Stripe checkout" }).click();
  await expect(page.getByRole("status", { name: "Payment status" })).toHaveText("Pending");
  await page.goto(harborInvoice);
  await setScenario(page, "error");
  await page.getByLabel("Tender").selectOption("card");
  await page.getByLabel("Amount").fill("12.00");
  await page.getByRole("button", { name: "Stripe checkout" }).click();
  await expect(page.getByRole("status", { name: "Payment status" })).toHaveText("Failed");
});
