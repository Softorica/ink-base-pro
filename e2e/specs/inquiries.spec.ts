import { expect, test, type Page } from "@playwright/test";

import { resetMock, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

async function fillInquiry(page: Page, consent: boolean) {
  await page.getByLabel("Name").fill("Indie Quinn");
  await page.getByLabel("Email").fill("indie.quinn@example.com");
  await page.getByLabel("Phone").fill("+12065550988");
  await page.getByLabel("Tattoo style").fill("Fine line");
  await page.getByLabel("Placement").fill("Wrist");
  await page.getByLabel("Budget (USD)").fill("400");
  await page.getByLabel("Description").fill("A small wrist piece.");
  if (consent) {
    await page.getByLabel("Consent to be contacted").check();
  }
}

test("Inquiry form (UC-04): missing consent is rejected", async ({ page }) => {
  await page.goto("/public/studios/harbor-and-co/inquire");
  await fillInquiry(page, false);
  await page.getByRole("button", { name: "Send inquiry" }).click();
  await expect(page.getByText("Consent to be contacted is required.")).toBeVisible();
  await expect(page.getByText("Inquiry sent.")).toHaveCount(0);
  await expect(page).toHaveURL(/\/inquire$/);
});

test("Inquiry form (UC-04): honeypot spam is rejected", async ({ page }) => {
  await page.goto("/public/studios/harbor-and-co/inquire");
  await fillInquiry(page, true);
  await page.getByLabel("Company").fill("bot", { force: true });
  await page.getByRole("button", { name: "Send inquiry" }).click();
  await expect(page.getByText("This inquiry was rejected.")).toBeVisible();
  await expect(page.getByText("Inquiry sent.")).toHaveCount(0);
});

test("Inquiry form (UC-04): valid inquiry appears in the pipeline with its source", async ({ page }) => {
  await page.goto("/public/studios/harbor-and-co/inquire?source=instagram");
  await fillInquiry(page, true);
  await page.getByRole("button", { name: "Send inquiry" }).click();
  await expect(page.getByText("Inquiry sent.")).toBeVisible();
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/inquiries");
  const item = page.getByRole("listitem").filter({ hasText: "Indie Quinn" });
  await expect(item).toContainText("instagram");
});

test("Inbox (STU-06): moving a lead between stages", async ({ page }) => {
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/inquiries/inq_hb_willa");
  await page.getByLabel("Stage").selectOption("contacted");
  await expect(page.getByText("Stage saved.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Stage")).toHaveValue("contacted");
  await page.goto("/inquiries");
  await page.getByRole("button", { name: "Board" }).click();
  await expect(page.getByRole("region", { name: "Contacted" })).toContainText("Willa Brooks");
});

test("Inbox (STU-06): Convert to client creates one client", async ({ page }) => {
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/inquiries/inq_hb_willa");
  await page.getByRole("button", { name: "Convert to client" }).click();
  await expect(page.getByRole("link", { name: "Open client" })).toBeVisible();
  await page.getByRole("button", { name: "Convert to client" }).click();
  await expect(page.getByRole("link", { name: "Open client" })).toBeVisible();
  await page.goto("/clients");
  await page.getByLabel("Search").fill("willa.brooks@example.com");
  await expect(page.getByRole("link", { name: "Willa Brooks" })).toHaveCount(1);
});

test("Inbox (STU-06): Offer consultation prefills a booking", async ({ page }) => {
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/inquiries/inq_hb_consult");
  await page.getByRole("link", { name: "Offer consultation" }).click();
  await expect(page).toHaveURL(/\/calendar/);
  const form = page.getByRole("form", { name: "New booking" });
  await expect(form.getByLabel("Client")).toHaveValue("cli_noah");
  await expect(form.getByLabel("Service")).toHaveValue("svc_custom");
  await expect(form.getByLabel("Artist")).toHaveValue("usr_casey");
});

test("Inbox (STU-06): Artist is denied", async ({ page }) => {
  await signIn(page, "avery@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/inquiries");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
});
