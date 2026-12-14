import { expect, test } from "@playwright/test";

import { appAlert, openDev, resetMock, signIn, signOut, signPlatform } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

async function owner(page: import("@playwright/test").Page) {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("Notifications (SET-04): a published template changes the next mock email", async ({ page }) => {
  await owner(page);
  await page.goto("/settings/notifications");
  await page.getByLabel("Event").selectOption("booking-confirmed");
  await page.getByLabel("Template", { exact: true }).fill("Chair is saved for you");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Send test" }).click();
  await expect(page.getByText("Sent", { exact: true })).toBeVisible();
  await openDev(page);
  await page.getByRole("tab", { name: "Mock emails" }).click();
  await expect(page.locator("#dev-toolbar-panel").getByText("Chair is saved for you")).toBeVisible();
});

test("Notifications (SET-04): a transactional message ignores the marketing opt-out", async ({ page }) => {
  await owner(page);
  await page.goto("/settings/notifications");
  await page.getByLabel("Client").selectOption({ label: "Juniper Cole" });
  await page.getByLabel("Event").selectOption("aftercare");
  await page.getByRole("button", { name: "Send test" }).click();
  await expect(appAlert(page)).toHaveText("Marketing opt-out");
  await page.getByLabel("Event").selectOption("booking-confirmed");
  await page.getByRole("button", { name: "Send test" }).click();
  await expect(page.getByText("Sent", { exact: true })).toBeVisible();
  await openDev(page);
  await page.getByRole("tab", { name: "Mock emails" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "juniper.cole@example.com" })).toHaveCount(1);
});

test("Custom email domain (SET-05 / FRD STU-09): an unverified domain uses the fallback sender and a verified one uses the custom From", async ({ page }) => {
  await owner(page);
  await page.goto("/settings/domain");
  await page.getByRole("button", { name: "Send test" }).click();
  await expect(page.getByText("Last test From Northline Ink <studio@northline.example>")).toBeVisible();
  await page.getByLabel("Verification").selectOption("unverified");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Send test" }).click();
  await expect(page.getByText("Last test From InkBase <notifications@inkbase.example>")).toBeVisible();
});

test("Custom email domain (SET-05 / FRD STU-09): a bounced test falls back and a manager cannot edit the domain", async ({ page }) => {
  await owner(page);
  await page.goto("/settings/domain");
  await page.getByRole("button", { name: "Simulate bounce" }).click();
  await expect(page.getByText("Last test From InkBase <notifications@inkbase.example>")).toBeVisible();
  await signOut(page, "maya@northline.example");
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/settings/domain");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
});

test("Policies and consent (SET-06): editing the cancellation window changes the client portal", async ({ page }) => {
  await owner(page);
  await page.goto("/settings/policies");
  await page.getByLabel("Cancellation window hours").fill("1");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await signOut(page, "maya@northline.example");
  await signIn(page, "alex.rivera@example.com");
  await expect(page).toHaveURL(/\/portal\/appointments$/);
  await page.goto("/portal/bookings/bkg_nl_soon");
  await expect(page.getByText("Cancellation fee USD 25.00")).toHaveCount(0);
});

test("Policies and consent (SET-06): the dual-control flag edit is audited and a delete keeps financial records", async ({ page }) => {
  await owner(page);
  await page.goto("/settings/policies");
  await page.getByLabel("Require a second person to verify bank transfers").check();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText(/Financial records stay/)).toBeVisible();
  await expect(page.getByText(/Payments kept/)).toBeVisible();
  await signOut(page, "maya@northline.example");
  await signPlatform(page);
  await page.goto("/admin/audit");
  await expect(page.getByText("settings · Dual-control updated")).toBeVisible();
});

test("Integrations (SET-08): an API key is shown only once", async ({ page }) => {
  await owner(page);
  await page.goto("/settings/integrations");
  await page.getByRole("button", { name: "Create API key" }).click();
  const status = page.getByRole("status");
  await expect(status).toContainText("ink_live_");
  const secret = ((await status.textContent()) ?? "").split(" ").pop() ?? "";
  await page.reload();
  await expect(page.getByText(secret, { exact: true })).toHaveCount(0);
  await expect(page.getByText(secret.slice(0, 12))).toBeVisible();
});
