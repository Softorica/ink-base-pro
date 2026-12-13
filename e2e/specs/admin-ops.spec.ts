import { expect, test } from "@playwright/test";

import { appAlert, signIn, signOut, signPlatform } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.removeItem("inkbase-mock-db-v1");
    sessionStorage.removeItem("inkbase-session");
    sessionStorage.removeItem("inkbase-mock-scenario");
  });
});

test("Feature flags (ADM-03): a flag change needs a reason and hides Loyalty", async ({ page }) => {
  await signPlatform(page);
  await page.goto("/admin/flags");
  const loyalty = page.locator("main").getByRole("article", { name: "Loyalty" });
  await loyalty.getByRole("button", { name: "Update" }).click();
  await expect(appAlert(page)).toHaveText("Enter a reason.");
  await loyalty.getByLabel("Rollout").selectOption("off");
  await loyalty.getByLabel("Reason").fill("Pause loyalty");
  await loyalty.getByRole("button", { name: "Update" }).click();
  await expect(loyalty.getByText("Pause loyalty")).toBeVisible();
  await signOut(page, "platform@inkbase.example");
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/loyalty");
  await expect(page.locator("main").getByRole("heading", { name: "You do not have access" })).toBeVisible();
});

test("Provider health (ADM-04): a failed webhook can be investigated", async ({ page }) => {
  await signPlatform(page);
  await page.goto("/admin/monitoring");
  await page.locator("main").getByLabel("Status").selectOption("failed");
  await expect(page.locator("main").getByText("email · failed · 3")).toBeVisible();
  await page.locator("main").getByRole("button", { name: "Investigate" }).click();
  await expect(page.locator("main").getByText("Mailbox provider returned a timeout.")).toBeVisible();
});

test("Support center (SUP): a ticket reply and status change are saved", async ({ page }) => {
  await signPlatform(page);
  await page.goto("/admin/support");
  const main = page.locator("main");
  await main.getByLabel("Reply").fill("We are looking at the deposit.");
  await main.getByLabel("Status").selectOption("resolved");
  await main.getByLabel("Reason").fill("Answered the owner");
  await main.getByRole("button", { name: "Save" }).click();
  await expect(main.getByText("We are looking at the deposit.")).toBeVisible();
  await expect(main.getByText("high · resolved")).toBeVisible();
});

test("Audit explorer (GOV): a studio refund appears in the audit explorer", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/reconciliation");
  const refund = page.locator("form", { has: page.getByRole("heading", { name: "Refund" }) });
  await refund.getByLabel("Amount").fill("1.00");
  await refund.getByRole("button", { name: "Refund" }).click();
  await expect(page.getByRole("region", { name: "Refund result" })).toBeVisible();
  await signOut(page, "maya@northline.example");
  await signPlatform(page);
  await page.goto("/admin/audit");
  await page.locator("main").getByLabel("Action", { exact: true }).selectOption("refund");
  await page.locator("main").getByRole("button", { name: "Apply" }).click();
  await expect(page.locator("main").getByText("refund · Refund issued")).toBeVisible();
});

test("Audit explorer (GOV): a cross-studio URL is denied and audited", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/clients/cli_noah");
  await expect(page.locator("main").getByRole("heading", { name: "You do not have access" })).toBeVisible();
  await signOut(page, "maya@northline.example");
  await signPlatform(page);
  await page.goto("/admin/audit");
  const main = page.locator("main");
  await main.getByLabel("Tenant", { exact: true }).selectOption("org_harbor");
  await main.getByRole("button", { name: "Apply" }).click();
  await expect(appAlert(page)).toHaveText("Enter a reason.");
  await main.getByLabel("Reason").fill("Review the cross-studio attempt");
  await main.getByRole("button", { name: "Apply" }).click();
  await expect(main.getByText("cross-tenant · Cross-studio access denied")).toBeVisible();
});

test("Audit explorer (GOV): a data request can be approved and completed", async ({ page }) => {
  await signPlatform(page);
  await page.goto("/admin/audit");
  await page.locator("main").getByRole("tab", { name: "Data request queue" }).click();
  const request = page.locator("main").getByRole("article", { name: "Northline Ink studio export" });
  await page.locator("main").getByLabel("Reason").fill("Owner asked for a copy");
  await request.getByRole("button", { name: "Approve" }).click();
  await expect(request).toContainText("approved");
  await request.getByRole("button", { name: "Complete" }).click();
  await expect(request).toContainText("completed");
});

test("Audit explorer (GOV): a studio owner opening audit is denied", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/admin/audit");
  await expect(page.locator("main").getByRole("heading", { name: "You do not have access" })).toBeVisible();
});
