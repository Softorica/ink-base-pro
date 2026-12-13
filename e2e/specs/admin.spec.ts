import { expect, test, type Page } from "@playwright/test";

import { appAlert, signIn, signOut, TOTP } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.removeItem("inkbase-mock-db-v1");
    sessionStorage.removeItem("inkbase-session");
    sessionStorage.removeItem("inkbase-mock-scenario");
  });
});

async function signPlatform(page: Page) {
  await signIn(page, "platform@inkbase.example");
  await expect(page).toHaveURL(/\/two-factor/);
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test("SaaS overview (ADM-01): platform admin sees tenants and no client names", async ({ page }) => {
  await signPlatform(page);
  const main = page.locator("main");
  await expect(main.getByRole("heading", { name: "Overview" })).toBeVisible();
  await expect(main.getByText("Open incidents")).toBeVisible();
  await expect(main.getByText("Stripe queue")).toBeVisible();
  await page.goto("/admin/tenants");
  await expect(main.getByRole("link", { name: "Northline Ink" })).toBeVisible();
  await expect(main.getByRole("link", { name: "Pine Street Tattoo" })).toBeVisible();
  await expect(main.getByText("Alex Rivera")).toHaveCount(0);
  await expect(main.getByText("Noah Bennett")).toHaveCount(0);
  await main.getByRole("link", { name: "Harbor & Co." }).click();
  await expect(page).toHaveURL(/\/admin\/tenants\/org_harbor$/);
  await expect(main.getByText("Noah Bennett")).toHaveCount(0);
});

test("Tenant detail (ADM-02): suspending needs a reason, writes an audit entry, and the owner sees the banner", async ({ page }) => {
  await signPlatform(page);
  await page.goto("/admin/tenants/org_northline");
  const restrict = page.locator("main").getByRole("region", { name: "Restrict" });
  await restrict.getByRole("button", { name: "Suspend" }).click();
  await expect(appAlert(page)).toHaveText("Enter a reason.");
  await restrict.getByLabel("Reason").fill("Unpaid platform invoice");
  await restrict.getByRole("button", { name: "Suspend" }).click();
  await expect(page.locator("main").getByText("suspend · Unpaid platform invoice")).toBeVisible();
  await signOut(page, "platform@inkbase.example");
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByText("This studio is suspended.")).toBeVisible();
});

test("Tenant detail (ADM-02): an entitlement change needs a reason", async ({ page }) => {
  await signPlatform(page);
  await page.goto("/admin/tenants/org_northline");
  const section = page.locator("main").getByRole("region", { name: "Adjust entitlement" });
  await section.getByRole("button", { name: "Save entitlement" }).click();
  await expect(appAlert(page)).toHaveText("Enter a reason.");
  await section.getByLabel("Seat quota").fill("8");
  await section.getByLabel("Reason").fill("Seasonal guest artist");
  await section.getByRole("button", { name: "Save entitlement" }).click();
  await expect(page.locator("main").getByText("entitlement · Seasonal guest artist")).toBeVisible();
});

test("SaaS overview (ADM-01): a plan edit in admin plans shows on pricing", async ({ page }) => {
  await signPlatform(page);
  await page.goto("/admin/plans");
  const solo = page.locator("main").getByRole("article", { name: "Solo" });
  await solo.getByLabel("Monthly price").fill("59.00");
  await solo.getByLabel("Reason").fill("Catalog update");
  await solo.getByRole("button", { name: "Save plan" }).click();
  await expect(solo.getByText("Plan saved.")).toBeVisible();
  await page.goto("/pricing");
  await expect(page.getByText("USD 59.00")).toHaveCount(2);
  await expect(page.getByText("USD 49.00")).toHaveCount(0);
});

test("Stripe account queue (FRD ADM-02): approving a request does not enable the studio", async ({ page }) => {
  await signPlatform(page);
  await page.goto("/admin/connect");
  const row = page.locator("main").getByRole("article", { name: "Northline Ink" });
  await row.getByLabel("Reason").fill("Documents look complete");
  await row.getByRole("button", { name: "Approve workflow" }).click();
  await expect(row.getByText("Not started")).toBeVisible();
  await expect(row.getByText("Enabled")).toHaveCount(0);
  await expect(row.getByText("Request approved")).toBeVisible();
});

test("Stripe account queue (FRD ADM-02): a remediation message reaches the studio owner", async ({ page }) => {
  await signPlatform(page);
  await page.goto("/admin/connect");
  const row = page.locator("main").getByRole("article", { name: "Northline Ink" });
  await row.getByLabel("Reason").fill("Bank letter");
  await row.getByLabel("Message").fill("Upload a voided check");
  await row.getByRole("button", { name: "Send remediation" }).click();
  await expect(row.getByText("remediation · Bank letter")).toBeVisible();
  await signOut(page, "platform@inkbase.example");
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/connect");
  await expect(page.locator("#connect-status")).toHaveText("Not started");
  await expect(page.locator("main").getByText("Upload a voided check")).toBeVisible();
});

test("SaaS overview (ADM-01): a studio owner opening admin is denied", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/admin");
  await expect(page.locator("main").getByRole("heading", { name: "You do not have access" })).toBeVisible();
});
