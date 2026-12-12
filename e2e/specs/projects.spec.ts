import { expect, test } from "@playwright/test";

import { resetMock, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

test("Project workspace (STU-07 / FRD STU-14): create project", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/projects/new");
  await page.getByLabel("Client").selectOption("cli_alex");
  await page.getByLabel("Style").fill("Ornamental");
  await page.getByLabel("Size").fill("6 cm");
  await page.getByLabel("Placement").fill("Ankle");
  await page.getByLabel("Estimate (USD)").fill("450");
  await page.getByRole("button", { name: "Create project" }).click();
  await expect(page.getByRole("heading", { name: "Ornamental" })).toBeVisible();
  await expect(page).toHaveURL(/\/projects\/prj_/);
});

test("Project workspace (STU-07 / FRD STU-14): add a session", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/projects/prj_nl_script");
  await page.getByRole("button", { name: "Add session" }).click();
  const form = page.getByRole("form", { name: "New booking" });
  await form.getByLabel("Start time").fill("15:00");
  await form.getByRole("button", { name: "Create booking" }).click();
  await expect(page.getByRole("link", { name: "Open session" })).toBeVisible();
});

test("Project workspace (STU-07 / FRD STU-14): reschedule the booking keeps the project history", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/projects/prj_nl_wrist");
  await expect(page.getByText("Outline planned.")).toBeVisible();
  await page.goto("/calendar/bkg_nl_1");
  await page.getByLabel("Start time").fill("15:00");
  await page.getByLabel("Reason").fill("Client asked to move");
  await page.getByRole("button", { name: "Reschedule" }).click();
  await expect(page.getByText("Booking rescheduled.")).toBeVisible();
  await page.goto("/projects/prj_nl_wrist");
  await expect(page.getByRole("link", { name: "Open session" })).toHaveAttribute("href", "/calendar/bkg_nl_1");
  await expect(page.getByText("Outline planned.")).toBeVisible();
  await expect(page.getByText("Client asked to move")).toBeVisible();
});

test("Design approval (STU-08): new version then stale approval rejected", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/projects/prj_nl_wrist");
  await page.getByLabel("Version notes").fill("A thinner line.");
  await page.getByRole("button", { name: "Version design" }).click();
  await expect(page.getByRole("region", { name: "Version 3" })).toContainText("A thinner line.");
  await page.getByRole("region", { name: "Version 1" }).getByRole("button", { name: "Simulate client approval" }).click();
  await expect(page.getByText("approval from stale version")).toBeVisible();
});

test("Design approval (STU-08): latest approval recorded with hash and timestamp", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/projects/prj_nl_trad");
  const hash = await page.getByTestId("design-hash").innerText();
  await page.getByRole("button", { name: "Simulate client approval" }).click();
  const record = page.getByTestId("approval-record");
  await expect(record).toContainText(hash);
  await expect(record).toContainText(/\d{4}-\d{2}-\d{2}T/);
});

test("Design approval (STU-08): private design not in the shared list", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/projects/prj_nl_wrist");
  const shared = page.getByRole("list", { name: "Shared with client" });
  await expect(shared).toContainText("Shared linework");
  await expect(shared).not.toContainText("Private stencil only");
});

test("Project workspace (STU-07 / FRD STU-14): client profile Projects tab shows the project", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/clients/cli_alex");
  await page.getByRole("tab", { name: "Projects" }).click();
  await expect(page.getByRole("link", { name: "Fine line · Wrist" })).toBeVisible();
});
