import { expect, test } from "@playwright/test";

import { appAlert, openDev, resetMock, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

async function asMaya(page: import("@playwright/test").Page) {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("Forms and consent (STU-10 / FRD STU-13): publish creates version 1 and an edit creates version 2", async ({ page }) => {
  await asMaya(page);
  await page.goto("/forms/new");
  await page.getByLabel("Template name").fill("Aftercare consent");
  await page.getByLabel("Consent text").fill("I understand the aftercare steps.");
  await page.getByLabel("Field label").fill("Allergies");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Version 1")).toBeVisible();
  await page.getByLabel("Consent text").fill("I understand the updated aftercare steps.");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Version 2")).toBeVisible();
});

test("Forms and consent (STU-10 / FRD STU-13): issue form puts a link in the mock mailbox", async ({ page }) => {
  await asMaya(page);
  await page.goto("/forms/tmpl_nl_consent");
  await page.getByLabel("Client").selectOption("cli_alex");
  await page.getByRole("button", { name: "Send link" }).click();
  await openDev(page);
  await page.getByRole("tab", { name: "Mock emails" }).click();
  await expect(page.getByRole("link", { name: /\/forms\/sign\// })).toBeVisible();
});

test("Forms and consent (STU-10 / FRD STU-13): signing without mandatory fields or signature is rejected", async ({ page }) => {
  await page.goto("/forms/sign/sign_nl_pending");
  await page.getByRole("button", { name: "Sign form" }).click();
  await expect(appAlert(page)).toContainText("Answer every required question.");
  await expect(appAlert(page)).toContainText("Add a drawn signature or a typed name.");
});

test("Forms and consent (STU-10 / FRD STU-13): a signed form shows its template version and has no edit action", async ({ page }) => {
  await asMaya(page);
  await page.goto("/forms/issued/frm_nl_signed");
  await expect(page.getByText("Version 2")).toBeVisible();
  await expect(page.getByRole("button", { name: "Edit" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Edit" })).toHaveCount(0);
});

test("Forms and consent (STU-10 / FRD STU-13): a republished template marks the old form Outdated", async ({ page }) => {
  await asMaya(page);
  await page.goto("/forms/tmpl_nl_health");
  await page.getByLabel("Consent text").fill("Updated health questions for this visit.");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Version 2")).toBeVisible();
  await page.goto("/forms/issued/frm_nl_health_wait");
  await expect(page.getByText("Outdated")).toBeVisible();
});

test("Forms and consent (STU-10 / FRD STU-13): under-18 requires guardian fields", async ({ page }) => {
  await page.goto("/forms/sign/sign_nl_pending");
  await page.getByLabel("Full name").fill("Alex Rivera");
  await page.getByLabel("Date of birth").fill("2015-06-01");
  await page.getByLabel("I am in good health").selectOption("Yes");
  await page.getByLabel("Signer name").fill("Alex Rivera");
  await page.getByLabel("Typed signature").fill("Alex Rivera");
  await page.getByRole("button", { name: "Sign form" }).click();
  await expect(appAlert(page)).toContainText("A guardian is required for a client under 18.");
});
