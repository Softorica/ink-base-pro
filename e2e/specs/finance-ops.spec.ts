import { readFile } from "node:fs/promises";

import { expect, test } from "@playwright/test";

import { appAlert, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.removeItem("inkbase-mock-db-v1");
    sessionStorage.removeItem("inkbase-session");
    sessionStorage.removeItem("inkbase-mock-scenario");
  });
});

test("Expenses (FIN-06): validation, totals, and CSV export", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/expenses");
  await page.locator("#expense-category").selectOption("supplies");
  await expect(page.locator("#expense-total")).toHaveText("Total USD 41.00");
  await page.getByRole("link", { name: "Add expense" }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(appAlert(page)).toHaveText("Enter a vendor.");
  await page.locator("#expense-vendor").fill("Needle Club");
  await page.locator("#expense-amount").fill("15.00");
  await page.locator("#expense-receipt").fill("needle.pdf");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\/expenses$/);
  await page.locator("#expense-category").selectOption("supplies");
  await expect(page.locator("#expense-total")).toHaveText("Total USD 56.00");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  const file = await (await downloadPromise).path();
  expect(file).toBeTruthy();
  expect(await readFile(file ?? "", "utf8")).toContain("Needle Club");
});

test("Commissions (FIN-07): a statement equals the seeded completed bookings and payments", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/commissions");
  const row = page.getByRole("listitem").filter({ hasText: "USD 36.00" });
  await expect(row).toContainText("Base USD 180.00");
  await expect(row).toContainText("Approved");
  await expect(row).toContainText("Maya");
});

test("Commissions (FIN-07): approving a statement locks it", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/commissions");
  const row = page.getByRole("listitem").filter({ hasText: "USD 20.00" });
  await row.getByRole("button", { name: "Approve" }).click();
  await expect(row).toContainText("Approved");
  await expect(row.getByRole("button", { name: "Approve" })).toHaveCount(0);
});

test("Commissions (FIN-07): an artist sees only their own statement", async ({ page }) => {
  await signIn(page, "avery@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/commissions");
  await expect(page.getByRole("listitem").filter({ hasText: "Avery" })).toHaveCount(2);
  await expect(page.getByText("Rowan")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Approve" })).toHaveCount(0);
});

test("Insurance records (FIN-09): a policy near expiry shows in reminders", async ({ page }) => {
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/insurance");
  await expect(page.getByRole("region", { name: "Renewal reminders" })).toContainText("Harbor Mutual");
  await expect(page.getByRole("region", { name: "Renewal reminders" })).toContainText("General liability");
  await page.getByRole("link", { name: /Harbor Mutual/ }).filter({ hasText: "General liability" }).click();
  await page.getByLabel("Coverage").fill("General liability 2M");
  await page.getByRole("button", { name: "Update" }).click();
  await expect(page.getByText("Coverage saved.")).toBeVisible();
  await expect(page.getByLabel("Coverage")).toHaveValue("General liability 2M");
});

test("Day close (SRS FIN): a closed day cannot be edited and a cash difference needs a reason", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/day-close");
  await expect(page.locator("#expected-cash")).toHaveText("Expected cash USD 100.00");
  await page.getByLabel("Counted cash").fill("25.00");
  await page.getByRole("button", { name: "Close" }).click();
  await expect(appAlert(page)).toHaveText("Enter a reason for the cash difference.");
  await page.getByLabel("Reason").fill("Drawer was short");
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByText("This day is closed.")).toBeVisible();
  await expect(page.getByLabel("Counted cash")).toBeDisabled();
  await expect(page.getByRole("button", { name: "Close" })).toBeDisabled();
});
