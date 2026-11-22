import { expect, test } from "@playwright/test";

import {
  appAlert,
  fit,
  NEW_PASSWORD,
  expectBusy,
  openDev,
  openPrimaryNav,
  PASSWORD,
  signOut,
  resetMock,
  setScenario,
  signIn,
  signUp,
  TOTP,
  verifyMailbox,
} from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

test("TC-IAM-002/020: empty login shows only required errors", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("This field is required.")).toHaveCount(2);
  await expect(appAlert(page)).toHaveCount(0);
  await fit(page);
});

test("TC-IAM-014: a wrong password shows one generic error", async ({ page }) => {
  await signIn(page, "maya@northline.example", "wrong-pass");
  await expect(appAlert(page)).toHaveCount(1);
  await expect(appAlert(page)).toHaveText("Email or password is incorrect.");
  await fit(page);
});

test("TC-IAM-001/021: maya signs in to the solo dashboard", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await openPrimaryNav(page);
  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(nav.getByRole("link", { name: "Artists" })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "Inventory" })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "Reports" })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "Dashboard" })).toBeVisible();
  await fit(page);
});

test("TC-IAM-035/036/037: jordan completes the authenticator", async ({ page }) => {
  await signIn(page, "jordan@harborandco.example");
  await expect(page).toHaveURL(/\/two-factor/);
  await page.getByLabel("Authenticator code").fill("000000");
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page.getByText("That code is not valid.")).toBeVisible();
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("button", { name: /Organization Harbor & Co\./ })).toBeVisible();
  await fit(page);
});

test("TC-IAM-018: a recovery code works once", async ({ page }) => {
  await signIn(page, "jordan@harborandco.example");
  await page.getByRole("button", { name: "Use a recovery code" }).click();
  await page.getByLabel("Recovery code").fill("RECOVER-JORDAN-1");
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.getByRole("button", { name: "jordan@harborandco.example" }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await signIn(page, "jordan@harborandco.example");
  await page.getByRole("button", { name: "Use a recovery code" }).click();
  await page.getByLabel("Recovery code").fill("RECOVER-JORDAN-1");
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page.getByText("That code is not valid.")).toBeVisible();
  await expect(page).toHaveURL(/\/two-factor/);
  await fit(page);
});

test("TC-IAM-036: five wrong authenticator codes are throttled", async ({ page }) => {
  await signIn(page, "jordan@harborandco.example");
  for (let attempt = 0; attempt < 5; attempt += 1) {
    await page.getByLabel("Authenticator code").fill("000000");
    await page.getByRole("button", { name: "Verify" }).click();
  }
  await expect(appAlert(page)).toHaveText("Too many attempts. Sign in again.");
  await fit(page);
});

test("TC-IAM-003: locked and blocked accounts get distinct safe messages", async ({ page }) => {
  await signIn(page, "locked@inkbase.example");
  await expect(appAlert(page)).toHaveText("This account is locked.");
  await signIn(page, "blocked@inkbase.example");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
  await expect(page.getByText("Email or password is incorrect.")).toHaveCount(0);
  await fit(page);
});

test("TC-IAM-024: signup validation stays on the field and hides duplicate emails", async ({ page }) => {
  await page.goto("/signup");
  await page.getByRole("button", { name: "Create studio" }).click();
  await expect(page.getByText("This field is required.").first()).toBeVisible();
  await expect(page.getByText("Accept the terms and privacy notice to continue.")).toBeVisible();

  await page.getByLabel("Full name").fill("Test Owner");
  await page.getByLabel("Work email").fill("tester1@laneink.example");
  await page.getByLabel("Confirm password").fill("Studio1234");
  await page.getByRole("checkbox", { name: /I agree to the/ }).check();

  await page.getByLabel("Password", { exact: true }).fill("abc");
  await page.getByRole("button", { name: "Create studio" }).click();
  await expect(page.getByText("Use at least 8 characters.")).toBeVisible();

  await page.getByLabel("Password", { exact: true }).fill("abcdefgh");
  await page.getByRole("button", { name: "Create studio" }).click();
  await expect(page.getByText("Use at least one letter and one number.")).toBeVisible();

  await page.getByLabel("Password", { exact: true }).fill("12345678");
  await page.getByRole("button", { name: "Create studio" }).click();
  await expect(page.getByText("Use at least one letter and one number.")).toBeVisible();

  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Confirm password").fill("Studio1235");
  await page.getByRole("button", { name: "Create studio" }).click();
  await expect(page.getByText("Those passwords do not match.")).toBeVisible();

  await page.getByLabel("Confirm password").fill(PASSWORD);
  await page.getByRole("checkbox", { name: /I agree to the/ }).uncheck();
  await page.getByRole("button", { name: "Create studio" }).click();
  await expect(page.getByText("Accept the terms and privacy notice to continue.")).toBeVisible();

  await page.getByRole("checkbox", { name: /I agree to the/ }).check();
  await page.getByLabel("Work email").fill("maya@northline.example");
  await page.getByRole("button", { name: "Create studio" }).click();
  await expect(page).toHaveURL(/\/verify-email\?email=maya%40northline\.example/);
  const card = page.locator("[data-slot=card]").locator("visible=true");
  await expect(card.getByText(/email taken|already registered|already exists|already in use/i)).toHaveCount(0);
  await fit(page);
});

test("TC-IAM-025: tester1 signup opens verify email", async ({ page }) => {
  await signUp(page, "tester1@laneink.example");
  await expect(page.getByRole("heading", { name: "Verify email" })).toBeVisible();
  await fit(page);
});

test("TC-IAM-028: resend waits 60 seconds and stops after three messages", async ({ page }) => {
  await page.clock.install();
  await page.goto("/signup");
  await page.getByLabel("Full name").fill("Test Owner");
  await page.getByLabel("Work email").fill("tester1@laneink.example");
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Confirm password").fill(PASSWORD);
  await page.getByRole("checkbox", { name: /I agree to the/ }).check();
  await page.getByRole("button", { name: "Create studio" }).click();
  await page.clock.fastForward(1000);
  await expect(page).toHaveURL(/\/verify-email/);
  await page.getByRole("button", { name: "Resend", exact: true }).click();
  await page.clock.fastForward(1000);
  await expect(page.getByText("Wait before requesting another message.")).toBeVisible();
  for (let sent = 0; sent < 3; sent += 1) {
    await page.clock.fastForward("00:01:01");
    await page.getByRole("button", { name: "Resend", exact: true }).click();
    await page.clock.fastForward(1000);
    await expect(page.getByRole("button", { name: /Resend in/ })).toBeVisible();
  }
  await page.clock.fastForward("00:01:01");
  await page.getByRole("button", { name: "Resend", exact: true }).click();
  await page.clock.fastForward(1000);
  await expect(page.getByText("Too many messages were requested.")).toBeVisible();
  await fit(page);
});

test("TC-IAM-027/029: the mailbox verification link succeeds", async ({ page }) => {
  await signUp(page, "tester1@laneink.example");
  await verifyMailbox(page, "tester1@laneink.example");
  await fit(page);
});

test("TC-IAM-015/034: expired and used verify and reset tokens stay distinct", async ({ page }) => {
  await page.goto("/verify-email?token=ver_nova_expired");
  await expect(page.getByText("This link has expired. Request a new one.")).toBeVisible();
  await fit(page);
  await page.goto("/verify-email?token=ver_nova_used");
  await expect(page.getByText("This link was already used.")).toBeVisible();
  await fit(page);
  await page.goto("/reset-password?token=rst_maya_expired");
  await expect(page.getByText("This link has expired. Request a new one.")).toBeVisible();
  await fit(page);
  await page.goto("/reset-password?token=rst_maya_used");
  await expect(page.getByText("This link was already used.")).toBeVisible();
  await fit(page);
});

test("TC-IAM-031/032/033: forgot password confirms either address and a valid reset can sign in", async ({ page }) => {
  await page.goto("/forgot-password");
  await page.getByLabel("Email").fill("maya@northline.example");
  await page.getByRole("button", { name: "Send reset" }).click();
  const confirmation = page.getByText("If this email can receive a reset, the message is on its way. The confirmation is the same either way.");
  await expect(confirmation).toBeVisible();
  await page.goto("/forgot-password");
  await page.getByLabel("Email").fill("nobody@nowhere.example");
  await page.getByRole("button", { name: "Send reset" }).click();
  await expect(confirmation).toBeVisible();
  await fit(page);

  await page.goto("/reset-password?token=rst_maya_valid");
  await page.getByLabel("New password").fill(NEW_PASSWORD);
  await page.getByLabel("Confirm password").fill(NEW_PASSWORD);
  await page.getByRole("button", { name: "Set password" }).click();
  await expect(page.getByText("Password updated. Sign in again.")).toBeVisible();
  await signIn(page, "maya@northline.example", NEW_PASSWORD);
  await expect(page).toHaveURL(/\/dashboard$/);
  await fit(page);
});

test("TC-IAM-013: double submit on login and signup sends one request", async ({ page }) => {
  await page.goto("/signup");
  await page.getByLabel("Full name").fill("Test Owner");
  await page.getByLabel("Work email").fill("tester1@laneink.example");
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Confirm password").fill(PASSWORD);
  await page.getByRole("checkbox", { name: /I agree to the/ }).check();
  await page.locator("form").evaluate((form) => {
    const element = form as HTMLFormElement;
    element.requestSubmit();
    element.requestSubmit();
  });
  await expect(page).toHaveURL(/\/verify-email/);
  await openDev(page);
  await page.getByRole("tab", { name: "Mock emails" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "tester1@laneink.example" }).filter({ hasText: "Valid link" })).toHaveCount(1);

  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill("maya@northline.example");
  await page.getByLabel("Password", { exact: true }).fill("wrong-pass");
  for (let round = 0; round < 3; round += 1) {
    await page.locator("form").evaluate((form) => {
      const element = form as HTMLFormElement;
      element.requestSubmit();
      element.requestSubmit();
    });
    await expect(appAlert(page)).toHaveText("Email or password is incorrect.");
  }
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await fit(page);
});

test("TC-IAM-012: every auth page has a way back", async ({ page }) => {
  for (const path of ["/login", "/signup", "/verify-email", "/forgot-password", "/reset-password", "/two-factor"]) {
    await page.goto(path);
    await expect(page.getByRole("link", { name: "InkBase Pro" })).toHaveAttribute("href", "/");
    await fit(page);
  }
});

test("TC-IAM-006..009, 022, 026, 030, 034, 038: slow shows loading and error shows retry", async ({ page }) => {
  await page.goto("/login");
  await setScenario(page, "slow");
  await page.getByLabel("Email", { exact: true }).fill("maya@northline.example");
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await expectBusy(page, () => page.getByRole("button", { name: "Sign in" }).click({ noWaitAfter: true }));
  await expect(page).toHaveURL(/\/dashboard$/);
  await signOut(page, "maya@northline.example");
  await setScenario(page, "error");
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill("maya@northline.example");
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Something went wrong" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await fit(page);

  await page.goto("/signup");
  await setScenario(page, "slow");
  await page.getByLabel("Full name").fill("Test Owner");
  await page.getByLabel("Work email").fill("slow@laneink.example");
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Confirm password").fill(PASSWORD);
  await page.getByRole("checkbox", { name: /I agree to the/ }).check();
  await expectBusy(page, () => page.getByRole("button", { name: "Create studio" }).click({ noWaitAfter: true }));
  await expect(page).toHaveURL(/\/verify-email/);
  await setScenario(page, "error");
  await page.goto("/signup");
  await page.getByLabel("Full name").fill("Test Owner");
  await page.getByLabel("Work email").fill("error@laneink.example");
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Confirm password").fill(PASSWORD);
  await page.getByRole("checkbox", { name: /I agree to the/ }).check();
  await page.getByRole("button", { name: "Create studio" }).click();
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await fit(page);

  await page.goto("/forgot-password");
  await setScenario(page, "slow");
  await page.getByLabel("Email").fill("maya@northline.example");
  await expectBusy(page, () => page.getByRole("button", { name: "Send reset" }).click({ noWaitAfter: true }));
  await expect(page.getByText("If this email can receive a reset, the message is on its way. The confirmation is the same either way.")).toBeVisible();
  await setScenario(page, "error");
  await page.goto("/forgot-password");
  await page.getByLabel("Email").fill("maya@northline.example");
  await page.getByRole("button", { name: "Send reset" }).click();
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await fit(page);

  await setScenario(page, "slow");
  await page.goto("/verify-email?token=ver_nova_valid");
  await expect(page.getByRole("status", { name: "Loading" })).toBeVisible();
  await setScenario(page, "error");
  await page.goto("/verify-email?token=ver_nova_valid");
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await fit(page);

  await setScenario(page, "slow");
  await page.goto("/reset-password?token=rst_maya_valid");
  await expect(page.getByRole("status", { name: "Loading" })).toBeVisible();
  await setScenario(page, "error");
  await page.goto("/reset-password?token=rst_maya_valid");
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await fit(page);

  await setScenario(page, "normal");
  await signIn(page, "jordan@harborandco.example");
  await expect(page).toHaveURL(/\/two-factor/);
  await setScenario(page, "slow");
  await page.getByLabel("Authenticator code").fill("000000");
  await expectBusy(page, () => page.getByRole("button", { name: "Verify" }).click({ noWaitAfter: true }));
  await expect(page.getByText("That code is not valid.")).toBeVisible();
  await setScenario(page, "error");
  await page.getByLabel("Authenticator code").fill("000000");
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await fit(page);
});
