import { expect, test } from "@playwright/test";

import { appAlert, setScenario, signIn, TOTP } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.removeItem("inkbase-mock-db-v1");
    sessionStorage.removeItem("inkbase-session");
    sessionStorage.removeItem("inkbase-mock-scenario");
  });
});

test("Stripe Connect (FIN-11 / FRD STU-12): owner completes the wizard and card tender is enabled", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/connect");
  await page.getByRole("button", { name: "Request connection" }).click();
  await expect(page.getByText("Connection request queued for review.")).toBeVisible();
  await page.getByRole("link", { name: "Start Stripe onboarding" }).click();
  await expect(page.getByRole("heading", { name: "Stripe" })).toBeVisible();
  await page.getByRole("button", { name: "Return to InkBase" }).click();
  await expect(page.locator("#connect-status")).toHaveText("Enabled");
  await page.goto("/payments/new?invoice=inv_nl_8");
  await expect(page.locator("#tender option[value='card']")).toBeEnabled();
});

test("Stripe Connect (FIN-11 / FRD STU-12): pending and requirements pending states render", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/connect");
  await setScenario(page, "slow");
  await page.getByRole("button", { name: "Refresh status" }).click();
  await expect(page.locator("#connect-status")).toHaveText("Pending");
  await setScenario(page, "error");
  await page.getByRole("button", { name: "Refresh status" }).click();
  await expect(page.locator("#connect-status")).toHaveText("Requirements pending");
  await expect(page.getByRole("link", { name: "Complete verification at Stripe" })).toBeVisible();
  await setScenario(page, "normal");
});

test("Stripe Connect (FIN-11 / FRD STU-12): a manager cannot open Connect", async ({ page }) => {
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/connect");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
});

test("Stripe Connect (FIN-11 / FRD STU-12): disabling a tender hides it in Collect payment", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/payment-settings");
  await page.locator("#tender-cash").uncheck();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Payment settings saved.")).toBeVisible();
  await page.goto("/payments/new?invoice=inv_nl_8");
  await expect(page.locator("#tender option[value='cash']")).toHaveCount(0);
  await expect(page.locator("#tender option[value='bank']")).toHaveCount(1);
});

test("SaaS subscription (FIN-12): a downgrade below usage is blocked", async ({ page }) => {
  await signIn(page, "jordan@harborandco.example");
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/subscription");
  await expect(page.locator("#current-plan")).toHaveText("Multi-branch");
  await page.locator("#plan-choice").selectOption("plan_solo");
  await page.locator("#card-challenge").check();
  await page.getByRole("button", { name: "Change plan" }).click();
  await expect(appAlert(page)).toHaveText("This plan does not cover the branches and seats in use.");
  await expect(page.locator("#current-plan")).toHaveText("Multi-branch");
});

test("SaaS subscription (FIN-12): a plan activates only after the verified event", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/subscription");
  await setScenario(page, "slow");
  await page.locator("#plan-choice").selectOption("plan_studio");
  await page.locator("#card-challenge").check();
  await page.getByRole("button", { name: "Change plan" }).click();
  await expect(page.getByText("Checkout is pending. The plan stays inactive.")).toBeVisible();
  await expect(page.locator("#current-plan")).toHaveText("Solo");
  await setScenario(page, "normal");
  await page.locator("#card-challenge").check();
  await page.getByRole("button", { name: "Change plan" }).click();
  await expect(page.getByText("Waiting for the verified billing event.")).toBeVisible();
  await expect(page.locator("#current-plan")).toHaveText("Solo");
  await page.getByRole("button", { name: "Apply verified billing event" }).click();
  await expect(page.locator("#current-plan")).toHaveText("Studio");
});

test("SaaS subscription (FIN-12): billing history lists platform invoices separate from studio invoices", async ({ page }) => {
  await signIn(page, "jordan@harborandco.example");
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/subscription");
  await expect(page.getByText("PINV-3001")).toBeVisible();
  await expect(page.getByText("PINV-3002")).toBeVisible();
  await expect(page.getByText("PINV-3003")).toBeVisible();
  await page.goto("/invoices");
  await expect(page.getByText(/PINV-/)).toHaveCount(0);
});
