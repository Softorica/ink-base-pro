import { expect, type Page } from "@playwright/test";

export const PASSWORD = "Studio1234";
export const NEW_PASSWORD = "Studio5678x";
export const TOTP = "123456";

const MOCK_DB_KEY = "inkbase-mock-db-v1";
const DRAFT_KEY = "inkbase-onboarding-drafts";
const SESSION_KEY = "inkbase-session";
const SCENARIO_KEY = "inkbase-mock-scenario";
const THEME_KEY = "inkbase-theme";
const SIGN_OUT_KEY = "inkbase-sign-out-reason";

export function appAlert(page: Page) {
  return page.locator("[role='alert']:not(#__next-route-announcer__)");
}

export function visibleField(page: Page, name: string, exact = false) {
  return page.getByLabel(name, { exact }).locator("visible=true");
}

export async function assertNoHorizontalOverflow(page: Page) {
  const size = await page.evaluate(() => {
    const root = document.scrollingElement ?? document.documentElement;
    return { scrollWidth: root.scrollWidth, clientWidth: root.clientWidth };
  });
  expect(size.scrollWidth, "NFR-W01 horizontal overflow").toBeLessThanOrEqual(size.clientWidth);
}

export async function resetMock(page: Page) {
  await page.goto("/");
  await page.evaluate(
    ({ mockKey, draftKey, sessionKey, scenarioKey, themeKey, signOutKey }) => {
      localStorage.removeItem(mockKey);
      localStorage.removeItem(themeKey);
      sessionStorage.removeItem(draftKey);
      sessionStorage.removeItem(sessionKey);
      sessionStorage.removeItem(scenarioKey);
      sessionStorage.removeItem(signOutKey);
    },
    {
      mockKey: MOCK_DB_KEY,
      draftKey: DRAFT_KEY,
      sessionKey: SESSION_KEY,
      scenarioKey: SCENARIO_KEY,
      themeKey: THEME_KEY,
      signOutKey: SIGN_OUT_KEY,
    },
  );
  await page.reload();
}

export async function openDev(page: Page) {
  const panel = page.locator("#dev-toolbar-panel");
  if (!(await panel.isVisible())) {
    await page.getByRole("button", { name: "Dev", exact: true }).click();
  }
  await expect(panel).toBeVisible();
}

export async function closeDev(page: Page) {
  const panel = page.locator("#dev-toolbar-panel");
  if (await panel.isVisible()) {
    await page.getByRole("button", { name: "Dev", exact: true }).click();
    await expect(panel).toBeHidden();
  }
}

export async function openPrimaryNav(page: Page) {
  const opener = page.getByRole("button", { name: "Open menu" });
  if (await opener.isVisible()) {
    await opener.click();
  }
}

export async function setScenario(page: Page, scenario: "normal" | "slow" | "error") {
  await openDev(page);
  await page.getByRole("tab", { name: "Context" }).click();
  await page.getByLabel("Mock scenario").selectOption(scenario);
  await closeDev(page);
}

export async function expireSession(page: Page) {
  await openDev(page);
  await page.getByRole("tab", { name: "Context" }).click();
  await page.getByRole("button", { name: "Expire session" }).click();
}

export async function openMailLink(page: Page, email: string, purpose: "Verify email" | "Reset password" | "Invitation") {
  await openDev(page);
  await page.getByRole("tab", { name: "Mock emails" }).click();
  const item = page
    .getByRole("listitem")
    .filter({ hasText: email })
    .filter({ hasText: purpose })
    .filter({ has: page.getByRole("link", { name: "Valid link" }) })
    .first();
  await item.getByRole("link", { name: "Valid link" }).click();
  await closeDev(page);
}

export async function signPlatform(page: Page) {
  await signIn(page, "platform@inkbase.example");
  await expect(page).toHaveURL(/\/two-factor/);
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

export async function signIn(page: Page, email: string, password = PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

export async function signUp(page: Page, email: string, name = "Test Owner", password = PASSWORD) {
  await page.goto("/signup");
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("checkbox", { name: /I agree to the/ }).check();
  await page.getByRole("button", { name: "Create studio" }).click();
  await expect(page).toHaveURL(/\/verify-email/);
}

export async function verifyMailbox(page: Page, email: string) {
  await openMailLink(page, email, "Verify email");
  await page.getByRole("button", { name: "Verify", exact: true }).click();
  await expect(page.getByText("Email verified. Sign in to continue.")).toBeVisible();
}

export async function signOut(page: Page, email: string) {
  await page.getByRole("button", { name: email }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login\?reason=signed-out/);
  await expect(page.getByText("You have signed out.")).toBeVisible();
}

export async function expectBusy(page: Page, action: () => Promise<void>) {
  await Promise.all([
    page.getByRole("status", { name: "Loading" }).waitFor({ state: "visible" }),
    action(),
  ]);
}

export async function expectStudioNav(page: Page, labels: string[]) {
  await openPrimaryNav(page);
  const links = page.getByRole("navigation", { name: "Primary" }).getByRole("link");
  await expect(links).toHaveText(labels);
}
