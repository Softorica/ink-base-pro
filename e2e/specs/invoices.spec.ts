import { expect, test, type Page } from "@playwright/test";

import { appAlert, resetMock, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

async function asMaya(page: Page) {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("Invoices (FIN-01): search and status filter the list", async ({ page }) => {
  await asMaya(page);
  await page.goto("/invoices");
  await page.getByLabel("Search").fill("Juniper Cole");
  await expect(page.getByRole("link", { name: /Juniper Cole/ }).first()).toBeVisible();
  await page.getByLabel("Status").selectOption("overdue");
  await expect(page.getByRole("link", { name: /Juniper Cole/ })).toHaveCount(0);
  await page.getByLabel("Search").fill("");
  await expect(page.getByRole("link", { name: /Overdue/ }).first()).toBeVisible();
});

test("Invoice editor (FIN-02 / FRD STU-05): create from a booking snapshots tax and totals", async ({ page }) => {
  await asMaya(page);
  await page.goto("/invoices/new?booking=bkg_nl_2");
  await expect(page.getByLabel("Customer")).toHaveValue("cli_juniper");
  await expect(page.getByLabel("Rate")).toHaveValue("150.00");
  await page.getByRole("button", { name: "Issue" }).click();
  await expect(page.getByRole("heading", { name: "INV-1011" })).toBeVisible();
  await expect(page.getByText("Texas sales tax 8.00%")).toBeVisible();
  await expect(page.getByLabel("Total", { exact: true })).toHaveText("USD 162.00");
  await expect(page.getByLabel("Tax", { exact: true })).toHaveText("USD 12.00");
  await expect(page.getByRole("button", { name: "Save draft" })).toHaveCount(0);
});

test("Invoice editor (FIN-02 / FRD STU-05): negative quantity is rejected", async ({ page }) => {
  await asMaya(page);
  await page.goto("/invoices/new?booking=bkg_nl_2");
  await page.getByLabel("Quantity").fill("-1");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(appAlert(page)).toContainText("Quantity cannot be negative.");
});

test("Invoice editor (FIN-02 / FRD STU-05): issued invoice has no edit action and a sequential number", async ({ page }) => {
  await asMaya(page);
  await page.goto("/invoices/inv_nl_2");
  await expect(page.getByRole("heading", { name: "INV-1001" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save draft" })).toHaveCount(0);
  await expect(page.getByLabel("Quantity")).toHaveCount(0);
});

test("Invoice editor (FIN-02 / FRD STU-05): convert accepted quote to invoice", async ({ page }) => {
  await asMaya(page);
  await page.goto("/quotes/qte_nl_accepted");
  await page.getByRole("link", { name: "Convert to invoice" }).click();
  await expect(page).toHaveURL(/\/invoices\/new\?quote=qte_nl_accepted$/);
  await expect(page.getByLabel("Customer")).toHaveValue("cli_miles");
  await expect(page.locator("#invoice-rate")).toHaveValue("150.00");
});

test("Invoices (FIN-01): Receptionist cannot open Invoices", async ({ page }) => {
  await signIn(page, "riley@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/invoices");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
});
