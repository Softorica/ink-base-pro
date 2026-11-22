import { expect, test } from "@playwright/test";

import { expireSession, expectStudioNav, fit, openPrimaryNav, resetMock, signIn, signOut, TOTP } from "../helpers/app";

const FINANCE_NAV = ["Dashboard", "Invoices", "Payments", "Reports", "Settings"];

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

test("W1: a signed-out visit returns to the requested page after sign-in", async ({ page }) => {
  await page.goto("/invoices");
  await expect(page).toHaveURL(/\/login\?next=%2Finvoices$/);
  await fit(page);
  await page.getByLabel("Email", { exact: true }).fill("maya@northline.example");
  await page.getByLabel("Password", { exact: true }).fill("Studio1234");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/invoices$/);
  await expect(page.getByRole("heading", { name: "Invoices" })).toBeVisible();
  await fit(page);
});

test("W2: casey sees exactly two memberships", async ({ page }) => {
  await signIn(page, "casey@northline.example");
  await expect(page).toHaveURL(/\/workspaces$/);
  await expect(page.getByRole("heading", { name: "Choose a workspace" })).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await expect(page.getByRole("button", { name: /Northline Ink/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Harbor & Co\./ })).toBeVisible();
  await fit(page);
});

test("W3/TC-IAM-003,017: Harbor Artist cannot open invoices", async ({ page }) => {
  await signIn(page, "casey@northline.example");
  await page.getByRole("button", { name: /Harbor & Co\./ }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/invoices");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
  await fit(page);
});

test("W4: switch workspace opens the Northline owner navigation", async ({ page }) => {
  await signIn(page, "casey@northline.example");
  await page.getByRole("button", { name: /Harbor & Co\./ }).click();
  await page.getByRole("button", { name: "casey@northline.example" }).click();
  await page.getByRole("menuitem", { name: "Switch workspace" }).click();
  await expect(page).toHaveURL(/\/workspaces/);
  await page.getByRole("button", { name: /Northline Ink/ }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("button", { name: /Organization Northline Ink/ })).toBeVisible();
  await openPrimaryNav(page);
  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(nav.getByRole("link", { name: "Artists" })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "Invoices" })).toBeVisible();
  await fit(page);
});

test("W5: riley opens the dashboard on Capitol Hill", async ({ page }) => {
  await signIn(page, "riley@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByText("Capitol Hill")).toBeVisible();
  await fit(page);
});

test("W6: a signed-in visit to login goes home", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/login");
  await expect(page).toHaveURL(/\/dashboard$/);
  await fit(page);
});

test("W7: sign out stays signed out when the browser goes back", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await signOut(page, "maya@northline.example");
  await page.goBack();
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toHaveCount(0);
  await fit(page);
});

test("W8: an expired session returns to login and keeps the next page", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/invoices");
  await expect(page.getByRole("heading", { name: "Invoices" })).toBeVisible();
  await expireSession(page);
  await expect(page).toHaveURL(/\/login\?next=%2Finvoices&reason=expired/);
  await expect(page.getByText("Your session expired. Sign in again.")).toBeVisible();
  await fit(page);
});

test("W9: quinn reaches the finance navigation after the authenticator", async ({ page }) => {
  await signIn(page, "quinn@harborandco.example");
  await expect(page).toHaveURL(/\/two-factor/);
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expectStudioNav(page, FINANCE_NAV);
  await fit(page);
});
