import { expect, test } from "@playwright/test";

import { appAlert, setScenario, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.removeItem("inkbase-mock-db-v1");
    sessionStorage.removeItem("inkbase-session");
    sessionStorage.removeItem("inkbase-mock-scenario");
  });
});

test("Client portal (CLI-01): the client sees only their own bookings and invoices", async ({ page }) => {
  await signIn(page, "alex.rivera@example.com");
  await expect(page).toHaveURL(/\/portal\/appointments$/);
  await expect(page.locator("a[href='/portal/bookings/bkg_nl_1']")).toBeVisible();
  await expect(page.locator("a[href='/portal/bookings/bkg_nl_2']")).toHaveCount(0);
  await page.goto("/portal/payments");
  await expect(page.getByText("INV-1004")).toBeVisible();
  await expect(page.getByText("INV-1001")).toHaveCount(0);
});

test("Client portal (CLI-01): another client's booking URL is denied", async ({ page }) => {
  await signIn(page, "alex.rivera@example.com");
  await expect(page).toHaveURL(/\/portal\/appointments$/);
  await page.goto("/portal/bookings/bkg_nl_2");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
});

test("Client portal (CLI-01): a studio screen is denied", async ({ page }) => {
  await signIn(page, "alex.rivera@example.com");
  await expect(page).toHaveURL(/\/portal\/appointments$/);
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
});

test("Client portal (CLI-01): cancel inside the policy window shows the fee and works", async ({ page }) => {
  await signIn(page, "alex.rivera@example.com");
  await expect(page).toHaveURL(/\/portal\/appointments$/);
  await page.goto("/portal/bookings/bkg_nl_later");
  await expect(page.locator("#cancel-fee")).toHaveCount(0);
  await page.goto("/portal/bookings/bkg_nl_soon");
  await expect(page.getByText("Cancellation fee USD 25.00")).toBeVisible();
  await expect(page.getByText("This deposit is not returned USD 50.00")).toBeVisible();
  await page.getByRole("button", { name: "Confirm cancellation" }).click();
  await expect(page.locator("#booking-status")).toHaveText("Cancelled");
});

test("Client portal (CLI-01): approving a stale design version is rejected", async ({ page }) => {
  await signIn(page, "alex.rivera@example.com");
  await expect(page).toHaveURL(/\/portal\/appointments$/);
  await page.goto("/portal/projects/prj_nl_wrist");
  await page.getByRole("button", { name: "Approve" }).click();
  await expect(appAlert(page)).toHaveText("approval from stale version");
});

test("Client portal (CLI-01): a private design is not visible", async ({ page }) => {
  await signIn(page, "alex.rivera@example.com");
  await expect(page).toHaveURL(/\/portal\/appointments$/);
  await page.goto("/portal/projects/prj_nl_wrist");
  await expect(page.getByText("Shared linework")).toBeVisible();
  await expect(page.getByText("Private stencil only")).toHaveCount(0);
});

test("Client portal (CLI-01): paying a deposit follows the pending, success, and failed scenarios", async ({ page }) => {
  await signIn(page, "noah.bennett@example.com");
  await expect(page).toHaveURL(/\/portal\/appointments$/);
  await page.goto("/portal/payments?booking=bkg_hb_1");
  await setScenario(page, "slow");
  await page.getByRole("button", { name: "Pay" }).click();
  await expect(page.locator("#payment-status")).toHaveText("Pending");
  await setScenario(page, "error");
  await page.getByRole("button", { name: "Pay" }).click();
  await expect(page.locator("#payment-status")).toHaveText("Failed");
  await setScenario(page, "normal");
  await page.getByRole("button", { name: "Pay" }).click();
  await expect(page.locator("#payment-status")).toHaveText("Waiting for the verified payment event.");
  await page.getByRole("button", { name: "Apply verified payment event" }).click();
  await expect(page.locator("#payment-status")).toHaveText("Verified");
});

test("Client portal (CLI-01): receipt download opens", async ({ page }) => {
  await signIn(page, "noah.bennett@example.com");
  await expect(page).toHaveURL(/\/portal\/appointments$/);
  await page.goto("/portal/payments");
  await page.locator("a[href='/portal/payments/pay_inv_hb_9/receipt']").click();
  await expect(page.getByRole("heading", { name: "Receipt" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Print" })).toBeVisible();
});
