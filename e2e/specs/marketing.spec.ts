import { expect, test } from "@playwright/test";

import { fit, resetMock } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

test("M1: home shows the hero and lifecycle without fake proof", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "The studio lifecycle" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Create studio" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign in" }).first()).toBeVisible();
  await expect(page.getByText(/testimonial/i)).toHaveCount(0);
  await expect(page.getByText(/\d+(\.\d+)?\s*stars/i)).toHaveCount(0);
  await fit(page);
});

test("M2: home calls to action open signup and sign in", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Create studio" }).first().click();
  await expect(page).toHaveURL(/\/signup$/);
  await fit(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Sign in" }).first().click();
  await expect(page).toHaveURL(/\/login$/);
  await fit(page);
});

test("M3: pricing shows plans, comparison, FAQ, and fees without payment fields", async ({ page }) => {
  await page.goto("/pricing");
  await expect(page.getByRole("heading", { name: "Solo", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Studio", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Multi-branch", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Comparison" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Questions" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Fees" })).toBeVisible();
  await expect(page.getByText("Prices are illustrative until final plans are approved.")).toBeVisible();
  await expect(page.getByLabel(/card number/i)).toHaveCount(0);
  await expect(page.locator("main input, main textarea, main select")).toHaveCount(0);
  await fit(page);
});

test("M4: choose plan opens signup with that plan", async ({ page }) => {
  await page.goto("/pricing");
  const links = page.getByRole("link", { name: "Choose plan" });
  await expect(links).toHaveCount(3);
  await links.nth(0).click();
  await expect(page).toHaveURL(/\/signup\?plan=plan_solo$/);
  await fit(page);
  await page.goto("/pricing");
  await page.getByRole("link", { name: "Choose plan" }).nth(2).click();
  await expect(page).toHaveURL(/\/signup\?plan=plan_multi$/);
  await fit(page);
});

test("M5: terms and privacy say legal text is pending approval", async ({ page }) => {
  await page.goto("/terms");
  await expect(page.getByText("Legal text is pending approval.")).toBeVisible();
  await fit(page);
  await page.goto("/privacy");
  await expect(page.getByText("Legal text is pending approval.")).toBeVisible();
  await fit(page);
});

test("M6: landing and pricing work in dark and light", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("button", { name: "Dark" }).click();
  await page.getByRole("menuitem", { name: "Light" }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await expect(page.getByRole("heading", { name: "The studio lifecycle" })).toBeVisible();
  await fit(page);
  await page.goto("/pricing");
  await expect(page.getByRole("heading", { name: "Plans" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Solo", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Light" }).click();
  await page.getByRole("menuitem", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.getByText("Prices are illustrative until final plans are approved.")).toBeVisible();
  await fit(page);
});
