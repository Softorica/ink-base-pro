import { expect, test } from "@playwright/test";

import { resetMock, signIn, signOut, signPlatform, TOTP } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

async function studio(page: import("@playwright/test").Page, email: string) {
  await signIn(page, email);
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("Settings hub (FRD STU-16): the owner sees every area and a receptionist is denied", async ({ page }) => {
  await studio(page, "maya@northline.example");
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Business identity" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Plan and usage" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(9);
  await expect(page.getByLabel("Language")).toHaveValue("en");
  await signOut(page, "maya@northline.example");
  await studio(page, "riley@harborandco.example");
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
});

test("Settings hub (FRD STU-16): a manager sees branches and notifications, and finance sees payment and tax", async ({ page }) => {
  await studio(page, "sam@harborandco.example");
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Branches and hours" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Notifications" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Business identity" })).toHaveCount(0);
  await expect(page.getByRole("article")).toHaveCount(2);
  await signOut(page, "sam@harborandco.example");
  await signIn(page, "quinn@harborandco.example");
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Payment and tax" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: "Tax settings" })).toHaveAttribute("href", "/tax");
  await expect(page.getByRole("heading", { name: "Business identity" })).toHaveCount(0);
  await expect(page.getByRole("article")).toHaveCount(1);
});

test("Business identity (SET-01): a save survives reload and writes an audit entry", async ({ page }) => {
  await studio(page, "maya@northline.example");
  await page.goto("/settings/identity");
  await page.getByLabel("Brand name").fill("Northline Ink Studio");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Brand name")).toHaveValue("Northline Ink Studio");
  await signOut(page, "maya@northline.example");
  await signPlatform(page);
  await page.goto("/admin/audit");
  await expect(page.getByText("settings · Business identity saved")).toBeVisible();
});

test("Business identity (SET-01): unsaved changes warn before leaving", async ({ page }) => {
  await studio(page, "maya@northline.example");
  await page.goto("/settings/identity");
  await page.getByLabel("Brand name").fill("Northline Temporary");
  page.once("dialog", async (dialog) => {
    expect(dialog.message()).toContain("unsaved changes");
    await dialog.dismiss();
  });
  await page.getByRole("link", { name: "Settings", exact: true }).click();
  await expect(page).toHaveURL(/\/settings\/identity$/);
  await expect(page.getByLabel("Brand name")).toHaveValue("Northline Temporary");
});

test("Branches and hours (SET-02): adding a branch beyond the plan quota shows an Upgrade link", async ({ page }) => {
  await studio(page, "maya@northline.example");
  await page.goto("/settings/branches");
  await page.getByRole("link", { name: "Add branch" }).click();
  await expect(page.getByText("This plan has no room for another branch.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Upgrade" })).toHaveAttribute("href", "/subscription");
});

test("Branches and hours (SET-02): an invalid timezone is rejected", async ({ page }) => {
  await studio(page, "sam@harborandco.example");
  await page.goto("/settings/branches/new");
  await page.getByLabel("Branch name").fill("Annex");
  await page.getByLabel("Address").fill("10 Pine Street");
  await page.getByLabel("City").fill("Seattle");
  await page.getByLabel("ZIP").fill("98122");
  await page.getByLabel("Timezone").fill("Mars/Phobos");
  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.getByText("Choose a US timezone.")).toBeVisible();
});

test("Branches and hours (SET-02): a closure removes those slots from public booking", async ({ page }) => {
  await studio(page, "sam@harborandco.example");
  await page.goto("/settings/branches/br_capitol");
  await page.getByLabel("From", { exact: true }).fill("2026-12-26");
  await page.getByLabel("To", { exact: true }).fill("2026-12-26");
  await page.getByLabel("Reason", { exact: true }).fill("Staff holiday");
  await page.getByRole("button", { name: "Add closure" }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await page.goto("/public/studios/harbor-and-co/book");
  await page.getByLabel("Service").selectOption({ label: "Custom piece" });
  await page.getByLabel("Artist").selectOption({ label: "Jordan" });
  await page.getByLabel("Branch").selectOption({ label: "Capitol Hill" });
  await page.getByLabel("Date").fill("2026-12-26");
  await expect(page.getByText("No open slots for this day.")).toBeVisible();
  await expect(page.getByRole("radio")).toHaveCount(0);
});

test("Branches and hours (SET-02): chosen staff and services become bookable at the new branch", async ({ page }) => {
  await studio(page, "sam@harborandco.example");
  await page.goto("/settings/branches/new");
  await expect(page.getByText("No services are eligible yet.")).toBeVisible();
  await page.getByLabel("Branch name").fill("Fremont");
  await page.getByLabel("Address").fill("500 North 36th Street");
  await page.getByLabel("City").fill("Seattle");
  await page.getByLabel("ZIP").fill("98103");
  await page.getByRole("checkbox", { name: "Avery" }).check();
  await page.getByRole("checkbox", { name: "Custom piece" }).check();
  await page.getByRole("button", { name: "Activate" }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await page.goto("/calendar");
  await page.getByRole("button", { name: /Branch / }).click();
  await page.getByRole("menuitem", { name: "Fremont" }).click();
  await page.getByRole("button", { name: "Day", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Avery", exact: true })).toBeVisible();
  await page.goto("/public/studios/harbor-and-co/book");
  await page.getByLabel("Service").selectOption({ label: "Custom piece" });
  await page.getByLabel("Artist").selectOption({ label: "Avery" });
  await page.getByLabel("Branch").selectOption({ label: "Fremont" });
  await page.getByLabel("Date").fill("2026-12-22");
  await expect(page.getByRole("radio").first()).toBeVisible();
});

test("Branches and hours (SET-02): a closure shades the calendar and marks the day Closed", async ({ page }) => {
  await studio(page, "sam@harborandco.example");
  await page.goto("/calendar?view=week&date=2026-12-24");
  const christmas = page.getByRole("button", { name: /Dec 24/ });
  await expect(christmas).toContainText("Closed");
  await christmas.click();
  await expect(page.getByText("The studio is closed then.")).toBeVisible();
});

test("Branches and hours (SET-02): a disabled branch disappears from the calendar lanes", async ({ page }) => {
  await studio(page, "sam@harborandco.example");
  await page.getByRole("button", { name: "Branch Capitol Hill" }).click();
  await page.getByRole("menuitem", { name: "Ballard" }).click();
  await page.goto("/calendar");
  await page.getByRole("button", { name: "Day", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Avery", exact: true })).toBeVisible();
  await page.goto("/settings/branches");
  const ballard = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "Ballard", exact: true }) });
  await ballard.getByRole("button", { name: "Disable" }).click();
  await expect(ballard).toContainText("Disabled");
  await page.goto("/calendar");
  await page.getByRole("button", { name: "Day", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Casey", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Avery", exact: true })).toHaveCount(0);
});
