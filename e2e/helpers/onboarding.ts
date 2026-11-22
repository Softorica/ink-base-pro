import { expect, type Page } from "@playwright/test";

import { fit, signIn, signUp, verifyMailbox, visibleField } from "./app";

export async function startSetup(page: Page, email: string, name = "Test Owner") {
  await signUp(page, email, name);
  await verifyMailbox(page, email);
  await page.getByRole("link", { name: "Back to sign in" }).click();
  await signIn(page, email);
  await expect(page).toHaveURL(/\/onboarding/);
  await expect(page.getByRole("heading", { name: "How is this studio owned?" })).toBeVisible();
  await fit(page);
}

export async function continueNext(page: Page) {
  await page.getByRole("button", { name: "Continue" }).click();
}

export async function fillIdentity(page: Page, studio = "Lane Ink") {
  await visibleField(page, "Studio name").fill(studio);
  await visibleField(page, "Contact email").fill("hello@laneink.example");
  await visibleField(page, "Street address").fill("100 Main Street");
  await visibleField(page, "City").fill("Austin");
  await visibleField(page, "State").selectOption("TX");
  await visibleField(page, "ZIP code").fill("78702");
  await visibleField(page, "Timezone").selectOption("America/Chicago");
}

export async function fillBranchPolicy(page: Page, policy: string) {
  await visibleField(page, "Appointment policy").fill(policy);
}

export async function reachService(page: Page, email: string) {
  await startSetup(page, email);
  await page.getByRole("button", { name: /Individual artist/ }).click();
  await visibleField(page, "Studio name").fill("Lane Ink");
  await continueNext(page);
  await expect(page.getByRole("heading", { name: "Business details" })).toBeVisible();
  await fillIdentity(page);
  await continueNext(page);
  await expect(page.getByRole("heading", { name: "Create a branch" })).toBeVisible();
  await fillBranchPolicy(page, "Deposits are due 48 hours before the session.");
  await page.getByRole("button", { name: "Add another branch" }).click();
  await visibleField(page, "Branch name").fill("East Side");
  await visibleField(page, "Street address").fill("200 East 6th Street");
  await fillBranchPolicy(page, "Booked appointments only.");
  await continueNext(page);
  await expect(page.getByRole("heading", { name: "First service" })).toBeVisible();
  await fit(page);
}

export async function reachPlan(page: Page, email: string) {
  await reachService(page, email);
  await visibleField(page, "Service name").fill("Small tattoo");
  await visibleField(page, "Duration in minutes").fill("120");
  await visibleField(page, "Price").fill("150");
  await visibleField(page, "Deposit").fill("50");
  await continueNext(page);
  await expect(page.getByRole("heading", { name: "Invite the team" })).toBeVisible();
  await page.getByRole("button", { name: "Skip for now" }).click();
  await expect(page.getByRole("heading", { name: "Choose a plan" })).toBeVisible();
  await fit(page);
}
