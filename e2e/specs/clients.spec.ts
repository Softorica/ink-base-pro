import { expect, test } from "@playwright/test";

import { resetMock, signIn, signOut, TOTP } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

test("Client directory (STU-04): search and tag filter", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/clients");
  await page.getByLabel("Search").fill("15125550114");
  await expect(page.getByRole("link", { name: "Alex Rivera" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Juniper Cole" })).toHaveCount(0);
  await page.getByLabel("Search").fill("");
  await page.getByLabel("Tag").selectOption("Returning");
  await expect(page.getByRole("link", { name: "Alex Rivera" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sloane Park" })).toHaveCount(0);
});

test("Client directory (STU-04): another organization client is never listed", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/clients");
  await expect(page.getByRole("link", { name: "Noah Bennett" })).toHaveCount(0);
  await page.goto("/clients/cli_noah");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
});

test("Client record (STU-05 / FRD STU-04): create client validation", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/clients/new");
  await page.getByRole("button", { name: "Create client" }).click();
  await expect(page.getByText("Enter a name.")).toBeVisible();
  await expect(page).toHaveURL(/\/clients\/new$/);
});

test("Client record (STU-05 / FRD STU-04): profile edit persists after reload", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/clients/cli_alex");
  await page.getByLabel("Notes").fill("Prefers morning sessions.");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Notes")).toHaveValue("Prefers morning sessions.");
});

test("Client record (STU-05 / FRD STU-04): outreach needs consent", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/clients/new");
  await page.getByLabel("Name").fill("Lane Guest");
  await page.getByLabel("Email").fill("lane.guest@example.com");
  await page.getByLabel("Phone").fill("+15125550999");
  await page.getByLabel("Allow outreach").check();
  await page.getByRole("button", { name: "Create client" }).click();
  await expect(page.getByText("Outreach needs explicit consent.")).toBeVisible();
  await expect(page.getByText("Offered for outreach")).toHaveCount(0);
  await page.getByLabel("Consent for outreach").check();
  await page.getByRole("button", { name: "Create client" }).click();
  await expect(page.getByText("Offered for outreach")).toBeVisible();
});

test("Client record (STU-05 / FRD STU-04): Export is visible to the owner and hidden from the manager", async ({ page }) => {
  await signIn(page, "jordan@harborandco.example");
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/clients/cli_noah");
  await expect(page.getByRole("button", { name: "Export authorized data" })).toBeVisible();
  await signOut(page, "jordan@harborandco.example");
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/clients/cli_noah");
  await expect(page.getByRole("button", { name: "Export authorized data" })).toHaveCount(0);
});
