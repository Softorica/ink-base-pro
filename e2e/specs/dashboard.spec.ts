import { expect, test, type Page } from "@playwright/test";

import { TOTP, resetMock, setScenario, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

async function openOn(page: Page, email: string, date: string) {
  await signIn(page, email);
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.getByLabel("Date").fill(date);
}

async function openSampleDay(page: Page, email: string) {
  await signIn(page, email);
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Key metrics" })).toBeVisible();
  const nextOpen = page.getByRole("button", { name: "Go to next open day" });
  if (await nextOpen.isVisible()) {
    await nextOpen.click();
  }
}

test("STU-01: Monday shows metrics, open tasks, and the timeline", async ({ page }) => {
  await openSampleDay(page, "maya@northline.example");
  await expect(page.getByRole("heading", { name: "Key metrics" })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "Utilization", exact: true }) })).toContainText("31%");
  await expect(page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "Revenue", exact: true }) })).toContainText("USD 300.00");
  await expect(page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "Cancellations", exact: true }) })).toContainText("1");
  await expect(page.getByRole("img", { name: "Utilization by day" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Revenue by day" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Cancellations by day" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Open tasks" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Alex Rivera" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Today's timeline" })).toContainText("Juniper Cole");
  await expect(page.getByRole("link", { name: "New booking" })).toBeVisible();
  await expect(page.getByRole("link", { name: "New client" })).toBeVisible();
  await expect(page.getByRole("link", { name: "View queue" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Branch comparison" })).toHaveCount(0);
});

test("STU-01: a date with no appointments is empty", async ({ page }) => {
  await openOn(page, "maya@northline.example", "2026-11-22");
  await expect(page.getByText("No appointments on this date.")).toBeVisible();
  await expect(page.getByText("No open tasks for this date.")).toBeVisible();
  await expect(page.getByText("Alex Rivera")).toHaveCount(0);
});

test("STU-01: an artist sees only their own schedule", async ({ page }) => {
  await openSampleDay(page, "avery@harborandco.example");
  await expect(page.getByRole("list", { name: "Today's timeline" })).toContainText("Noah Bennett");
  await expect(page.getByText("Harper Quinn")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "View queue" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "New booking" })).toBeVisible();
});

test("STU-01: a business owner sees branch comparison", async ({ page }) => {
  await signIn(page, "jordan@harborandco.example");
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Key metrics" })).toBeVisible();
  const nextOpen = page.getByRole("button", { name: "Go to next open day" });
  if (await nextOpen.isVisible()) {
    await nextOpen.click();
  }
  await expect(page.getByRole("img", { name: "Branch comparison" })).toBeVisible();
  const table = page.getByRole("table", { name: "Branch comparison" });
  await expect(table).toContainText("Ballard");
  await expect(table).toContainText("Capitol Hill");
});

test("STU-01: a failed load offers a retry", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await setScenario(page, "error");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Something went wrong" }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Try again" }).first()).toBeVisible();
});
