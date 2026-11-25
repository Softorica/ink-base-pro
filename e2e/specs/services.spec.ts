import { expect, test } from "@playwright/test";

import { appAlert, resetMock, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

test("CAT-01: create and publish a custom service", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/services/new");
  await page.getByLabel("Service name").fill("Touch-up session");
  await page.getByLabel("Category").fill("Touch-up");
  await page.getByLabel("Duration in minutes").fill("45");
  await page.getByLabel("Price").fill("60.00");
  await page.getByLabel("Deposit", { exact: true }).fill("20.00");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("heading", { name: "Touch-up session" })).toBeVisible();
  await expect(page.locator("p").getByText("Published", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Back to services" }).click();
  await expect(page.getByRole("heading", { name: "Services", exact: true })).toBeVisible();
  await page.getByRole("combobox", { name: "Category" }).selectOption("Touch-up");
  const created = page.getByRole("listitem").filter({ hasText: "Touch-up session" });
  await expect(created).toContainText("Published");
  await expect(created).toContainText("USD 60.00");
  await expect(page.getByRole("listitem").filter({ hasText: "Flash tattoo" })).toHaveCount(0);
  await page.goto("/calendar");
  await page.getByRole("button", { name: "New booking" }).click();
  await expect(page.getByLabel("Service").locator("option", { hasText: "Touch-up session" })).toHaveCount(1);
});

test("CAT-02: a deposit above the price is rejected", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/services/new");
  await page.getByLabel("Service name").fill("Bad deposit");
  await page.getByLabel("Category").fill("Flash");
  await page.getByLabel("Price").fill("50.00");
  await page.getByLabel("Deposit", { exact: true }).fill("80.00");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Deposit cannot be greater than the price.")).toBeVisible();
  await expect(page).toHaveURL(/\/services\/new$/);
});

test("CAT-03: an add-on is saved with price, time, and eligibility", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/services/svc_flash");
  await expect(page.getByRole("heading", { name: "Flash tattoo" })).toBeVisible();
  await page.getByLabel("Add-on name").fill("Color boost");
  await page.getByLabel("Price change").fill("25.00");
  await page.getByLabel("Minutes change").fill("15");
  await expect(page.getByRole("checkbox", { name: "Eligible for this service" })).toBeChecked();
  await page.getByRole("button", { name: "Save add-on" }).click();
  const saved = page.getByRole("region", { name: "Add-ons" }).getByRole("listitem");
  await expect(saved).toContainText("Color boost");
  await expect(saved).toContainText("USD 25.00");
  await expect(saved).toContainText("15 min");
  await expect(saved).toContainText("Eligible");
});

test("CAT-06: archive warns about future bookings", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/services/svc_flash");
  await expect(page.getByRole("heading", { name: "Change history" })).toBeVisible();
  await expect(page.getByText("No changes yet.")).toBeVisible();
  await page.getByRole("button", { name: "Archive", exact: true }).click();
  await expect(appAlert(page)).toContainText(/affects [1-9]\d* future bookings/);
});

test("CAT-03: an add-on can be edited and removed", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/services/svc_flash");
  await page.getByLabel("Add-on name").fill("Color boost");
  await page.getByLabel("Price change").fill("25.00");
  await page.getByLabel("Minutes change").fill("15");
  await page.getByRole("button", { name: "Save add-on" }).click();
  await page.getByRole("button", { name: "Edit Color boost" }).click();
  await page.getByLabel("Add-on name").fill("Color wash");
  await page.getByRole("button", { name: "Save add-on" }).click();
  const saved = page.getByRole("region", { name: "Add-ons" }).getByRole("listitem");
  await expect(saved).toContainText("Color wash");
  await page.getByRole("button", { name: "Remove Color wash" }).click();
  await page.getByRole("button", { name: "Confirm remove" }).click();
  await expect(page.getByRole("region", { name: "Add-ons" }).getByRole("listitem")).toHaveCount(0);
});

test("CAT-06: a restored service returns as a draft", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/services/svc_flash");
  await page.getByRole("button", { name: "Archive", exact: true }).click();
  await page.getByRole("button", { name: "Confirm archive" }).click();
  await expect(page.getByRole("button", { name: "Restore" })).toBeVisible();
  await page.getByRole("button", { name: "Restore" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Restored" })).toBeVisible();
  await expect(page.locator("p").getByText("Draft", { exact: true })).toBeVisible();
});

test("CAT-01: duplicate copies the service as a draft", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/services");
  await page.getByRole("button", { name: "Duplicate Flash tattoo" }).click();
  const copy = page.getByRole("listitem").filter({ hasText: "Flash tattoo (copy)" });
  await expect(copy).toContainText("Draft");
  await page.getByLabel("Search").fill("copy");
  await expect(page.getByRole("listitem").filter({ hasText: "Flash tattoo" })).toHaveCount(1);
});

test("CAT-01: a role without catalog access is denied", async ({ page }) => {
  await signIn(page, "avery@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/services");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
});
