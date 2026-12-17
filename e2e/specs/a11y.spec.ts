import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { appRoutes, publicRoutes } from "../routes";
import { resetMock, signIn, TOTP } from "../helpers/app";

const THEMES = ["dark", "light"] as const;

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

test("Keyboard (NFR): skip link and Escape return focus", async ({ page }) => {
  await signIn(page, "jordan@harborandco.example");
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.reload();
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(page.locator("#content")).toBeAttached();
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#content")).toBeFocused();
  await page.goto("/calendar");
  await page.getByRole("button", { name: "New booking" }).click();
  await expect(page.getByRole("dialog", { name: "New booking" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "New booking" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "New booking" })).toBeFocused();
});

test("Accessibility (NFR): public routes have no serious or critical issues", async ({ page }) => {
  test.setTimeout(180_000);
  const issues = await scanAll(page, [...publicRoutes]);
  expect(issues, issues.join("\n")).toEqual([]);
});

const studioRoutes = appRoutes.filter((path) => !path.startsWith("/portal") && !path.startsWith("/admin") && !path.startsWith("/kiosk"));

for (const [index, group] of chunks(studioRoutes, 8).entries()) {
  test(`Accessibility (NFR): studio routes ${index + 1} have no serious or critical issues`, async ({ page }) => {
    test.setTimeout(240_000);
    await signIn(page, "jordan@harborandco.example");
    await page.getByLabel("Authenticator code").fill(TOTP);
    await page.getByRole("button", { name: "Verify" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    const issues = await scanAll(page, group);
    expect(issues, issues.join("\n")).toEqual([]);
  });
}

test("Accessibility (NFR): portal routes have no serious or critical issues", async ({ page }) => {
  test.setTimeout(180_000);
  await signIn(page, "alex.rivera@example.com");
  await expect(page).toHaveURL(/\/portal/);
  const issues = await scanAll(page, appRoutes.filter((path) => path.startsWith("/portal")));
  expect(issues, issues.join("\n")).toEqual([]);
});

test("Accessibility (NFR): kiosk routes have no serious or critical issues", async ({ page }) => {
  test.setTimeout(120_000);
  await signIn(page, "riley@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  const issues = await scanAll(page, appRoutes.filter((path) => path.startsWith("/kiosk")));
  expect(issues, issues.join("\n")).toEqual([]);
});

test("Accessibility (NFR): admin routes have no serious or critical issues", async ({ page }) => {
  test.setTimeout(180_000);
  await signIn(page, "platform@inkbase.example");
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/admin/);
  const issues = await scanAll(page, appRoutes.filter((path) => path.startsWith("/admin")));
  expect(issues, issues.join("\n")).toEqual([]);
});

function chunks<T>(items: readonly T[], size: number) {
  const groups: T[][] = [];
  for (let index = 0; index < items.length; index += size) groups.push(items.slice(index, index + size));
  return groups;
}

async function scanAll(page: Page, paths: readonly string[]) {
  const issues: string[] = [];
  for (const theme of THEMES) {
    await page.addInitScript((value) => {
      localStorage.setItem("inkbase-theme", JSON.stringify({ state: { theme: value }, version: 0 }));
    }, theme);
    for (const path of paths) {
      await page.goto(path);
      await page.waitForFunction((value) => document.documentElement.classList.contains("dark") === (value === "dark"), theme);
      const result = await new AxeBuilder({ page }).analyze();
      for (const violation of result.violations) {
        if (violation.impact !== "serious" && violation.impact !== "critical") continue;
        const target = violation.nodes[0]?.target.join(" ") ?? "";
        issues.push(`${theme} ${path} ${violation.id} ${target}`);
      }
    }
  }
  return issues;
}
