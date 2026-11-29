import { expect, test, type Page } from "@playwright/test";

import { appAlert, resetMock, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

async function asMaya(page: Page) {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("Tax settings (FIN-04 / FRD STU-07): overlapping rate is rejected", async ({ page }) => {
  await asMaya(page);
  await page.goto("/tax");
  await page.getByLabel("Name").fill("Austin city tax");
  await page.getByLabel("Jurisdiction").fill("TX");
  await page.getByLabel("Rate").fill("10.00");
  await page.getByLabel("Effective from").fill("2026-06-01");
  await page.getByRole("button", { name: "Publish version" }).click();
  await expect(appAlert(page)).toContainText("Those dates overlap an existing rate for this jurisdiction.");
});

test("Tax settings (FIN-04 / FRD STU-07): published version is immutable", async ({ page }) => {
  await asMaya(page);
  await page.goto("/tax/tax_nl_sales");
  await expect(page.getByText("Published versions are immutable.")).toBeVisible();
  await expect(page.getByLabel("Rate")).toBeDisabled();
});

test("Quote builder (CAT surface): a quote total uses the tax profile and discount correctly", async ({ page }) => {
  await asMaya(page);
  await page.goto("/quotes/qte_nl_math");
  await expect(page.getByText("USD 140.40")).toBeVisible();
});

test("Quote builder (CAT surface): a quote from an inquiry is prefilled", async ({ page }) => {
  await asMaya(page);
  await page.goto("/inquiries/inq_nl_quoted");
  await page.getByRole("link", { name: "Open quote builder" }).click();
  await expect(page).toHaveURL(/\/quotes\/new\?inquiry=inq_nl_quoted$/);
  const quote = page.getByRole("main");
  await expect(quote.getByRole("heading", { name: "Noor Haddad" })).toBeVisible();
  await expect(quote.getByRole("textbox", { name: "Valid until" })).not.toHaveValue("");
  await expect(quote.getByRole("textbox", { name: "Rate" })).toHaveValue("1500.00");
});

test("Tax settings (FIN-04 / FRD STU-07): Receptionist cannot open Tax settings", async ({ page }) => {
  await signIn(page, "riley@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/tax");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
});
