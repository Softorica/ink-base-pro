import { expect, test, type Page } from "@playwright/test";

import { signIn, signOut } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.removeItem("inkbase-mock-db-v1");
    sessionStorage.removeItem("inkbase-session");
    sessionStorage.removeItem("inkbase-mock-scenario");
  });
});

async function asClient(page: Page, email: string) {
  await signIn(page, email);
  await expect(page).toHaveURL(/\/portal\/appointments$/);
}

test("Client consent (CLI-02): the client signs a pending form and it shows the version", async ({ page }) => {
  await asClient(page, "alex.rivera@example.com");
  await page.goto("/portal/forms/frm_nl_alex_wait");
  await expect(page.getByText("Version 2")).toBeVisible();
  await page.getByLabel("Full name").fill("Alex Rivera");
  await page.getByLabel("Date of birth").fill("1990-04-02");
  await page.getByLabel("I am in good health").selectOption("Yes");
  await page.getByLabel("Signer name").fill("Alex Rivera");
  await page.getByLabel("Typed signature").fill("Alex Rivera");
  await page.getByRole("button", { name: "Sign form" }).click();
  await expect(page.getByText("Alex Rivera · Signed · Version 2")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign form" })).toHaveCount(0);
});

test("Client consent (CLI-02): a signed form has no edit action", async ({ page }) => {
  await asClient(page, "alex.rivera@example.com");
  await page.goto("/portal/forms/frm_nl_h5");
  await expect(page.getByText("Alex Rivera · Signed · Version 1")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign form" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Re-sign" })).toHaveCount(0);
});

test("Client consent (CLI-02): an outdated form needs re-sign", async ({ page }) => {
  await asClient(page, "alex.rivera@example.com");
  await page.goto("/portal/forms/frm_nl_old");
  await expect(page.getByText("This form is outdated. A new signature is required.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign form" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Re-sign" })).toBeVisible();
});

test("Aftercare timeline (CLI-03): finishing a session assigns the aftercare plan", async ({ page }) => {
  await signIn(page, "avery@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/sessions/bkg_rx_ready");
  await page.getByRole("button", { name: "Start" }).click();
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page.getByText("Completed")).toBeVisible();
  await page.goto("/clients/cli_noah");
  await page.getByRole("tab", { name: "Aftercare" }).click();
  await expect(page.getByText("Custom healing").first()).toBeVisible();
});

test("Aftercare timeline (CLI-03): journal entry saved", async ({ page }) => {
  await asClient(page, "alex.rivera@example.com");
  await page.goto("/portal/aftercare");
  await page.getByLabel("Healing journal").fill("Kept it dry");
  await page.getByRole("button", { name: "Update" }).click();
  await expect(page.getByText("Kept it dry")).toBeVisible();
});

test("Aftercare timeline (CLI-03): photo upload hidden when not opted in", async ({ page }) => {
  await asClient(page, "noah.bennett@example.com");
  await page.goto("/portal/aftercare");
  await expect(page.getByText("Custom healing")).toBeVisible();
  await expect(page.locator("#care-photo")).toHaveCount(0);
});

test("Aftercare timeline (CLI-03): touch-up request creates an inquiry visible to staff", async ({ page }) => {
  await asClient(page, "alex.rivera@example.com");
  await page.goto("/portal/aftercare");
  await page.getByLabel("What should we touch up?").fill("Please fade the line");
  await page.getByRole("button", { name: "Request touch-up" }).click();
  await expect(page.getByText("Touch-up request saved.")).toBeVisible();
  await signOut(page, "alex.rivera@example.com");
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/inquiries");
  const row = page.getByRole("listitem").filter({ hasText: "touch-up request" });
  await expect(row).toBeVisible();
  await row.getByRole("link").click();
  await expect(page.getByText("Please fade the line")).toBeVisible();
});

test("Aftercare timeline (CLI-03): a client cannot see another client's care data", async ({ page }) => {
  await asClient(page, "juniper.cole@example.com");
  await page.goto("/portal/aftercare");
  await expect(page.getByRole("heading", { name: "Aftercare" })).toBeVisible();
  await expect(page.getByText("Skin is calm")).toHaveCount(0);
});
