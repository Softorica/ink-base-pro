import { expect, test } from "@playwright/test";

import { resetMock, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

test("CAT-04: an ineligible artist is not offered", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/services/svc_flash");
  await page.getByRole("checkbox", { name: "Casey at Northline Studio" }).uncheck();
  await page.getByRole("button", { name: "Save eligibility" }).click();
  await expect(page.getByText("Eligibility saved.")).toBeVisible();
  await page.goto("/calendar");
  await page.getByRole("button", { name: "New booking" }).click();
  const booking = page.locator("form").filter({ has: page.getByRole("heading", { name: "New booking" }) });
  await expect(booking.getByLabel("Artist").locator("option", { hasText: "Casey" })).toHaveCount(0);
  await expect(booking.getByLabel("Artist").locator("option", { hasText: "Maya" })).toHaveCount(1);
});

test("CAT-05: preview and publish a service", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/services/svc_flash");
  const preview = page.getByRole("region", { name: "Public preview" });
  await expect(preview).toContainText("Flash tattoo");
  await expect(preview.getByRole("link", { name: "Book now" })).toBeVisible();
  await expect(preview.getByRole("button", { name: "Copy public link" })).toBeVisible();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.locator("p").getByText("Published", { exact: true })).toBeVisible();
});

test("WEB-01: a duplicate slug is rejected and a valid slug publishes", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/profile");
  await page.getByLabel("Public address").fill("harbor-and-co");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Use a public address that is not already taken.")).toBeVisible();
  await page.getByLabel("Public address").fill("northline-studio");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Published", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Public address")).toHaveValue("northline-studio");
});

test("STU-11: an artist edits the portfolio and cannot open services or profile", async ({ page }) => {
  await signIn(page, "avery@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/portfolio");
  await page.getByLabel("Piece title").fill("Harbor wave");
  await page.getByLabel("Piece category").fill("Blackwork");
  await page.getByRole("checkbox", { name: "Consent to show this work" }).check();
  await page.getByRole("button", { name: "Add portfolio item" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Harbor wave" })).toBeVisible();
  await page.goto("/services");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
  await page.goto("/profile");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
});

test("STU-11: add and reorder a portfolio item", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/profile");
  await page.getByLabel("Piece title").fill("Rose study");
  await page.getByLabel("Piece category").fill("Traditional");
  await page.getByRole("checkbox", { name: "Consent to show this work" }).check();
  await page.getByRole("button", { name: "Add portfolio item" }).click();
  const items = page.getByRole("list", { name: "Portfolio" }).getByRole("listitem");
  await expect(items.filter({ hasText: "Rose study" })).toBeVisible();
  await page.getByLabel("Piece title").fill("Skull study");
  await page.getByLabel("Piece category").fill("Blackwork");
  await page.getByRole("checkbox", { name: "Consent to show this work" }).check();
  await page.getByRole("button", { name: "Add portfolio item" }).click();
  await expect(items.filter({ hasText: "Skull study" })).toBeVisible();
  await page.getByRole("button", { name: "Move Skull study up" }).click();
  await expect(items.nth(0)).toContainText("Skull study");
  await expect(items.nth(1)).toContainText("Rose study");
});
