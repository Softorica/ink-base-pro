import { expect, test } from "@playwright/test";

import { TOTP, appAlert, resetMock, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

test("STU-02: create a booking on an open slot", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { name: "Calendar" })).toBeVisible();
  await page.getByRole("button", { name: "New booking" }).click();
  await page.getByLabel("Client").selectOption({ label: "Miles Ortiz" });
  await page.getByLabel("Start time").fill("15:00");
  await page.getByRole("button", { name: "Create booking" }).click();
  await expect(page.getByRole("heading", { name: "Miles Ortiz" })).toBeVisible();
  await expect(page.getByText("Pending").first()).toBeVisible();
});

test("STU-02: a double booking is rejected", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/calendar");
  await page.getByRole("button", { name: "New booking" }).click();
  await page.getByLabel("Start time").fill("10:00");
  await page.getByRole("button", { name: "Create booking" }).click();
  await expect(appAlert(page)).toHaveText("That time is already booked.");
  await expect(page).toHaveURL(/\/calendar$/);
});

test("STU-02: a conflicting reschedule rolls back", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/calendar/bkg_nl_1");
  const stamp = page.getByTestId("booking-time");
  await expect(stamp).toBeVisible();
  const before = await stamp.textContent();
  await page.getByLabel("Start time").fill("12:00");
  await page.getByLabel("Reason").fill("Move onto an occupied slot");
  await page.getByRole("button", { name: "Reschedule" }).click();
  await expect(appAlert(page)).toHaveText("That time is already booked.");
  await expect(stamp).toHaveText(before ?? "");
});

test("STU-03: confirm and cancel a booking", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/calendar/bkg_nl_1");
  await page.getByRole("button", { name: "Confirm", exact: true }).click();
  await expect(page.getByText("Confirmed", { exact: true })).toBeVisible();
  await page.getByLabel("Reason").fill("Client asked to cancel");
  await page.getByRole("button", { name: "Cancel booking" }).click();
  await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Client asked to cancel" })).toBeVisible();
});

test("STU-03: a role without calendar access is denied", async ({ page }) => {
  await signIn(page, "quinn@harborandco.example");
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
});

test("STU-02: day view shows a lane for each Harbor artist", async ({ page }) => {
  await signIn(page, "jordan@harborandco.example");
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/calendar");
  await page.getByRole("button", { name: "Day", exact: true }).click();
  const lanes = page.getByRole("region", { name: "Artist lanes" });
  await expect(lanes.getByRole("heading", { name: "Casey" })).toBeVisible();
  await expect(lanes.getByRole("heading", { name: "Jordan" })).toBeVisible();
});

test("STU-02: a closed day cannot be booked from the grid", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { name: "Calendar" })).toBeVisible();
  await page.getByRole("button", { name: /Closed/ }).click();
  await expect(appAlert(page)).toHaveText("The studio is closed then.");
});

test("STU-02: status and station filters narrow the events", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/calendar");
  const events = page.locator(".fc-timegrid-event");
  await expect.poll(async () => events.count()).toBeGreaterThan(1);
  const before = await events.count();
  await page.getByLabel("Status").selectOption({ label: "Cancelled" });
  await expect.poll(async () => events.count()).toBeLessThan(before);
  await page.getByRole("button", { name: "Next week" }).click();
  await expect(page.getByLabel("Status")).toHaveValue("cancelled");
  await page.getByLabel("Station").selectOption("Chair 2");
  await expect(events).toHaveCount(0);
});

test("STU-03: a no-show is recorded in history", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/calendar/bkg_nl_h2");
  await page.getByLabel("Reason").fill("Did not arrive");
  await page.getByRole("button", { name: "No-show" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Did not arrive" })).toContainText("No-show");
});

test("STU-02: filters persist after leaving the calendar", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/calendar");
  await page.getByLabel("Status").selectOption({ label: "Cancelled" });
  await page.getByRole("button", { name: "Agenda", exact: true }).click();
  await expect(page).toHaveURL(/status=cancelled/);
  await expect(page).toHaveURL(/view=agenda/);
  await page.getByRole("link", { name: "Dashboard" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goBack();
  await expect(page.getByLabel("Status")).toHaveValue("cancelled");
  await expect(page.getByRole("button", { name: "Agenda", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.locator(".fc-list-event").first().click();
  await expect(page).toHaveURL(/\/calendar\/bkg_/);
  await page.getByRole("link", { name: "Back to calendar" }).click();
  await expect(page.getByLabel("Status")).toHaveValue("cancelled");
  await expect(page.getByRole("button", { name: "Agenda", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("STU-02: a waitlist offer prefills the booking form", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/calendar");
  await page.getByRole("button", { name: "Add to waitlist" }).click();
  const panel = page.getByRole("region", { name: "Waitlist" });
  await panel.getByLabel("Client").selectOption({ label: "Sloane Park" });
  await panel.getByLabel("Service").selectOption({ label: "Flash tattoo" });
  await panel.getByRole("button", { name: "Add to waitlist" }).click();
  await expect(panel.getByRole("listitem").filter({ hasText: "Sloane Park" })).toContainText("Flash tattoo");
  await page.goto("/calendar/bkg_nl_1");
  await page.getByLabel("Reason").fill("Free the slot");
  await page.getByRole("button", { name: "Cancel booking" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Sloane Park")).toBeVisible();
  await dialog.getByRole("button", { name: "Offer slot" }).click();
  const form = page.locator("form").filter({ has: page.getByRole("heading", { name: "New booking" }) });
  await expect(form.getByLabel("Client")).toHaveValue("cli_sloane");
  await expect(form.getByLabel("Service")).toHaveValue("svc_flash");
  await expect(form.getByLabel("Artist")).toHaveValue("usr_maya");
  await expect(form.getByLabel("Start time")).toHaveValue("10:00");
  await form.getByRole("button", { name: "Create booking" }).click();
  await expect(page.getByRole("heading", { name: "Sloane Park" })).toBeVisible();
  await page.goto("/calendar");
  await page.getByRole("button", { name: "Add to waitlist" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Sloane Park" })).toContainText("Booked");
});

test("STU-02: a waitlist entry can become a booking", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/calendar");
  await page.getByRole("button", { name: "Add to waitlist" }).click();
  const panel = page.getByRole("region", { name: "Waitlist" });
  await panel.getByLabel("Client").selectOption({ label: "Sloane Park" });
  await panel.getByRole("button", { name: "Add to waitlist" }).click();
  await expect(panel.getByRole("listitem").filter({ hasText: "Sloane Park" })).toBeVisible();
  await panel.getByRole("button", { name: "Create booking from entry" }).click();
  await expect(page.getByRole("heading", { name: "Sloane Park" })).toBeVisible();
});
