import { expect, test } from "@playwright/test";

import { appAlert, resetMock, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

async function signedIn(page: import("@playwright/test").Page, email: string) {
  await signIn(page, email);
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("Reception queue (STU-09): check in moves the arrival to Checked-in", async ({ page }) => {
  await signedIn(page, "riley@harborandco.example");
  await page.goto("/reception");
  const arrival = page.getByRole("article", { name: "Kai Nguyen" });
  await arrival.getByRole("button", { name: "Check in" }).click();
  await expect(arrival.getByText("Checked-in")).toBeVisible();
});

test("Session tracking (STU-11 Blueprint): starting without a station or without valid consent is blocked", async ({ page }) => {
  await signedIn(page, "avery@harborandco.example");
  await page.goto("/sessions/bkg_rx_station");
  await page.getByRole("button", { name: "Start" }).click();
  await expect(appAlert(page)).toContainText("No assigned workstation.");
  await page.goto("/sessions/bkg_rx_consent");
  await page.getByRole("button", { name: "Start" }).click();
  await expect(appAlert(page)).toContainText("Consent is missing.");
});

test("Session tracking (STU-11 Blueprint): a full start-pause-finish completes the booking and advances project progress", async ({ page }) => {
  await signedIn(page, "avery@harborandco.example");
  await page.goto("/sessions/bkg_rx_ready");
  await page.getByRole("button", { name: "Start" }).click();
  await page.getByRole("button", { name: "Pause" }).click();
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page.getByText("Completed")).toBeVisible();
  await page.goto("/projects/prj_hb_calf");
  await expect(page.getByText("Done")).toBeVisible();
});

test("Reception queue (STU-09): walk-in creates a booking and client", async ({ page }) => {
  await signedIn(page, "riley@harborandco.example");
  await page.goto("/reception");
  await page.getByLabel("Client name").fill("Willa Brooks");
  await page.getByLabel("Email", { exact: true }).fill("willa.brooks@example.com");
  await page.getByLabel("Phone", { exact: true }).fill("+12065550999");
  await page.getByRole("button", { name: "Create client" }).click();
  const form = page.getByRole("form", { name: "New booking" });
  await form.getByLabel("Artist").selectOption({ label: "Jordan" });
  await form.getByLabel("Station").selectOption({ label: "Chair 2" });
  await form.getByLabel("Start time").fill("14:00");
  await form.getByRole("button", { name: "Create booking" }).click();
  await expect(page.getByText("Walk-in booked for Willa Brooks.")).toBeVisible();
  await page.goto("/clients");
  await page.getByLabel("Search").fill("Willa Brooks");
  await expect(page.getByRole("link", { name: "Willa Brooks" })).toBeVisible();
});
