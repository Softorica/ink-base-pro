import { expect, test } from "@playwright/test";

import { fit, openDev, resetMock, setScenario, signIn, visibleField } from "../helpers/app";
import { continueNext, fillBranchPolicy, fillIdentity, reachPlan, reachService, startSetup } from "../helpers/onboarding";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

test("TC-ORG-016/017: a blank studio name is blocked", async ({ page }) => {
  await startSetup(page, "tester2@laneink.example");
  await page.getByLabel("Studio name").fill("");
  await continueNext(page);
  await expect(page.getByText("This field is required.")).toBeVisible();
  await expect(page).toHaveURL(/\/onboarding\/ownership$/);
  await fit(page);
});

test("TC-ORG-018: an individual owner continues without LLC proof", async ({ page }) => {
  await startSetup(page, "tester2@laneink.example");
  await page.getByRole("button", { name: /Individual artist/ }).click();
  await expect(page.getByText("No LLC proof is required to start a trial.")).toBeVisible();
  await expect(page.locator("section input[type=file]")).toHaveCount(0);
  await expect(page.getByRole("textbox", { name: /LLC|proof/i })).toHaveCount(0);
  await page.getByLabel("Studio name").fill("Lane Ink");
  await continueNext(page);
  await expect(page).toHaveURL(/\/onboarding\/identity$/);
  await fit(page);
});

test("TC-ORG-021: identity rejects a bad email, website, state, and ZIP", async ({ page }) => {
  await startSetup(page, "tester2@laneink.example");
  await page.getByLabel("Studio name").fill("Lane Ink");
  await continueNext(page);
  await visibleField(page, "Contact email").fill("not-an-email");
  await visibleField(page, "Website").fill("http://lane.example");
  await continueNext(page);
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await expect(page.getByText("Website must start with https://.")).toBeVisible();
  await expect(page.getByText("Choose a US state.")).toBeVisible();
  await expect(page.getByText("Enter a 5-digit ZIP code.")).toBeVisible();
  await expect(page).toHaveURL(/\/onboarding\/identity$/);
  await fit(page);
});

test("TC-ORG-020/022: valid business details continue", async ({ page }) => {
  await startSetup(page, "tester2@laneink.example");
  await page.getByLabel("Studio name").fill("Lane Ink");
  await continueNext(page);
  await fillIdentity(page);
  await continueNext(page);
  await expect(page).toHaveURL(/\/onboarding\/branch$/);
  await expect(visibleField(page, "Branch name")).toHaveValue("Lane Ink");
  await fit(page);
});

test("TC-ORG-025 and TC-ORG-012: hours and duplicate branch names are rejected", async ({ page }) => {
  await startSetup(page, "tester2@laneink.example");
  await page.getByLabel("Studio name").fill("Lane Ink");
  await continueNext(page);
  await fillIdentity(page);
  await continueNext(page);
  await visibleField(page, "Monday closes").fill("09:00");
  await fillBranchPolicy(page, "By appointment.");
  await continueNext(page);
  await expect(page.getByText("Closing time must be after opening time.")).toBeVisible();
  await visibleField(page, "Monday closes").fill("18:00");
  await page.getByRole("button", { name: "Add another branch" }).click();
  await expect(page.getByRole("button", { name: "Lane Ink" })).toBeVisible();
  await fillBranchPolicy(page, "Walk-ins welcome.");
  await page.getByRole("button", { name: "Add another branch" }).click();
  await expect(page.getByText("That value is already used.")).toBeVisible();
  await fit(page);
});

test("TC-ORG-026: an individual owner can add East Side", async ({ page }) => {
  await startSetup(page, "tester2@laneink.example");
  await page.getByRole("button", { name: /Individual artist/ }).click();
  await page.getByLabel("Studio name").fill("Lane Ink");
  await continueNext(page);
  await fillIdentity(page);
  await continueNext(page);
  await fillBranchPolicy(page, "Deposits are due 48 hours before the session.");
  await page.getByRole("button", { name: "Add another branch" }).click();
  await visibleField(page, "Branch name").fill("East Side");
  await visibleField(page, "Street address").fill("200 East 6th Street");
  await fillBranchPolicy(page, "Booked appointments only.");
  await continueNext(page);
  await expect(page).toHaveURL(/\/onboarding\/service$/);
  await fit(page);
});

test("SETUP-04: a priced service is accepted and bad deposits are rejected", async ({ page }) => {
  await reachService(page, "tester2@laneink.example");
  await visibleField(page, "Pricing").selectOption("free");
  await visibleField(page, "Service name").fill("Free consultation");
  await visibleField(page, "Duration in minutes").fill("30");
  await visibleField(page, "Price").fill("0");
  await visibleField(page, "Deposit").fill("10");
  await continueNext(page);
  await expect(page.getByText("A free service has a zero price and a zero deposit.")).toBeVisible();

  await visibleField(page, "Pricing").selectOption("fixed");
  await visibleField(page, "Service name").fill("Small tattoo");
  await visibleField(page, "Duration in minutes").fill("120");
  await visibleField(page, "Price").fill("150");
  await visibleField(page, "Deposit").fill("200");
  await continueNext(page);
  await expect(page.getByText("Deposit cannot be greater than the price.")).toBeVisible();

  await visibleField(page, "Deposit").fill("50");
  await continueNext(page);
  await expect(page).toHaveURL(/\/onboarding\/team$/);
  await fit(page);
});

test("SETUP-05: a duplicate invite is rejected and skip continues", async ({ page }) => {
  await reachService(page, "tester2@laneink.example");
  await visibleField(page, "Service name").fill("Small tattoo");
  await visibleField(page, "Duration in minutes").fill("120");
  await visibleField(page, "Price").fill("150");
  await visibleField(page, "Deposit").fill("50");
  await continueNext(page);
  await visibleField(page, "Contact email").fill("artist@laneink.example");
  await page.getByRole("button", { name: "Add invitation" }).click();
  await visibleField(page, "Contact email").fill("artist@laneink.example");
  await page.getByRole("button", { name: "Add invitation" }).click();
  await expect(page.getByText("That value is already used.")).toBeVisible();
  await page.getByRole("button", { name: "Remove" }).click();
  await page.getByRole("button", { name: "Skip for now" }).click();
  await expect(page).toHaveURL(/\/onboarding\/plan$/);
  await fit(page);
});

test("TC-SUB-016: Solo rejects two branches", async ({ page }) => {
  await reachPlan(page, "tester2@laneink.example");
  await page.getByRole("button", { name: /^Solo/ }).click();
  await page.getByRole("button", { name: "Start trial" }).click();
  await expect(page.getByText("That exceeds the branch limit.")).toBeVisible();
  await fit(page);
});

test("TC-SUB-015: a normal Multi-branch trial stays inactive until the webhook", async ({ page }) => {
  await reachPlan(page, "tester2@laneink.example");
  await setScenario(page, "normal");
  await page.getByRole("button", { name: /^Multi-branch/ }).click();
  await page.getByRole("button", { name: "Start trial" }).click();
  await expect(page.getByText("Checkout succeeded. Waiting for the verified billing event.")).toBeVisible();
  await expect(page.getByText("The subscription is not active until the verified billing event.")).toBeVisible();
  await page.getByRole("button", { name: "Apply verified billing event" }).click();
  await expect(page.getByText("This plan is active.")).toBeVisible();
  await fit(page);
});

test("TC-SUB-018: slow checkout is pending and error checkout fails", async ({ page }) => {
  await reachPlan(page, "tester2@laneink.example");
  await page.getByRole("button", { name: /^Multi-branch/ }).click();
  await setScenario(page, "slow");
  await page.getByRole("button", { name: "Start trial" }).click();
  await expect(page.getByText("Checkout is pending confirmation. The plan stays inactive.")).toBeVisible();
  await setScenario(page, "error");
  await page.getByRole("button", { name: "Start trial" }).click();
  await expect(page.getByText("Checkout failed. The plan was not activated.")).toBeVisible();
  await fit(page);
});

test("SETUP-07: the profile preview names the studio and says booking is not live", async ({ page }) => {
  await reachPlan(page, "tester2@laneink.example");
  await page.getByRole("button", { name: /^Multi-branch/ }).click();
  await page.getByRole("button", { name: "Start trial" }).click();
  await page.getByRole("button", { name: "Apply verified billing event" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Public profile" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Lane Ink" })).toBeVisible();
  await expect(page.getByText(/Small tattoo/)).toBeVisible();
  await expect(page.getByText("Request a booking — not live yet. Public booking is a later phase.")).toBeVisible();
  await fit(page);
});

test("TC-ORG-001/006: finish opens Lane Ink, reload keeps it, and a finished user leaves onboarding", async ({ page }) => {
  await reachPlan(page, "tester2@laneink.example");
  await page.getByRole("button", { name: /^Multi-branch/ }).click();
  await page.getByRole("button", { name: "Start trial" }).click();
  await page.getByRole("button", { name: "Apply verified billing event" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Public profile" })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Finish setup" })).toBeVisible();
  await page.getByRole("button", { name: "Go to dashboard" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("button", { name: /Organization Lane Ink/ })).toBeVisible();
  await page.getByRole("button", { name: /Branch/ }).click();
  await expect(page.getByRole("menuitem", { name: "Lane Ink" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "East Side" })).toBeVisible();
  await page.reload();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("button", { name: /Organization Lane Ink/ })).toBeVisible();
  await page.goto("/onboarding");
  await expect(page).toHaveURL(/\/dashboard$/);
  await fit(page);
});

test("TC-ORG-001: reload mid-wizard keeps the draft", async ({ page }) => {
  await startSetup(page, "tester1@laneink.example");
  await page.getByLabel("Studio name").fill("Draft Ink");
  await continueNext(page);
  await expect(page).toHaveURL(/\/onboarding\/identity$/);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Business details" })).toBeVisible();
  await page.getByRole("link", { name: "Ownership" }).click();
  await expect(visibleField(page, "Studio name")).toHaveValue("Draft Ink");
  await fit(page);
});

test("TC-ORG-003/015: a finished user who opens onboarding returns to the dashboard", async ({ page }) => {
  await reachPlan(page, "tester2@laneink.example");
  await page.getByRole("button", { name: /^Multi-branch/ }).click();
  await page.getByRole("button", { name: "Start trial" }).click();
  await page.getByRole("button", { name: "Apply verified billing event" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Public profile" })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Finish setup" })).toBeVisible();
  await page.getByRole("button", { name: "Go to dashboard" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/onboarding");
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await fit(page);
});

test("TC-ORG-006: an error scenario makes save fail with a retry", async ({ page }) => {
  await startSetup(page, "tester2@laneink.example");
  await page.getByLabel("Studio name").fill("Lane Ink");
  await setScenario(page, "error");
  await continueNext(page);
  await expect(page.getByRole("heading", { name: "Something went wrong" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await expect(page).toHaveURL(/\/onboarding\/ownership$/);
  await fit(page);
});

test("TC-ORG-001: reset mock data signs out and removes Lane Ink", async ({ page }) => {
  await reachPlan(page, "tester2@laneink.example");
  await page.getByRole("button", { name: /^Multi-branch/ }).click();
  await page.getByRole("button", { name: "Start trial" }).click();
  await page.getByRole("button", { name: "Apply verified billing event" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Public profile" })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Finish setup" })).toBeVisible();
  await page.getByRole("button", { name: "Go to dashboard" }).click();
  await expect(page.getByRole("button", { name: /Organization Lane Ink/ })).toBeVisible();
  await openDev(page);
  await page.getByRole("button", { name: "Reset mock data" }).click();
  await expect(page).toHaveURL(/\/login/);
  await signIn(page, "maya@northline.example");
  await openDev(page);
  await expect(page.getByRole("option", { name: "Lane Ink" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Organization Northline Ink/ })).toBeVisible();
  await fit(page);
});
