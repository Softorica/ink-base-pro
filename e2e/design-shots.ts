import { mkdir } from "node:fs/promises";

import { expect, test, type Page } from "@playwright/test";

import { PASSWORD } from "./helpers/app";

const publicRoutes = ["/", "/pricing", "/login", "/signup", "/verify-email", "/forgot-password", "/reset-password", "/two-factor", "/workspaces"] as const;
const appRoutes = ["/dashboard", "/calendar", "/calendar/bkg_nl_1", "/clients", "/clients/cli_alex", "/design"] as const;

const shots = [
  { name: "dark-1440", theme: "dark", width: 1440, height: 900 },
  { name: "light-1440", theme: "light", width: 1440, height: 900 },
  { name: "dark-390", theme: "dark", width: 390, height: 844 },
] as const;

async function applyTheme(page: Page, theme: string) {
  await page.addInitScript((value) => {
    localStorage.setItem("inkbase-theme", JSON.stringify({ state: { theme: value }, version: 0 }));
  }, theme);
  await page.evaluate((value) => {
    localStorage.setItem("inkbase-theme", JSON.stringify({ state: { theme: value }, version: 0 }));
  }, theme);
}

function shotName(route: string) {
  return route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
}

test("save design review shots", async ({ page }) => {
  await mkdir("docs/design-review", { recursive: true });
  for (const shot of shots) {
    await page.setViewportSize({ width: shot.width, height: shot.height });
    await page.context().clearCookies();
    await page.goto("/login");
    await page.evaluate(() => sessionStorage.clear());
    await applyTheme(page, shot.theme);
    await page.reload();
    await page.waitForFunction((theme) => document.documentElement.classList.contains("dark") === (theme === "dark"), shot.theme);
    for (const route of publicRoutes) {
      await page.goto(route);
      await page.waitForFunction((theme) => document.documentElement.classList.contains("dark") === (theme === "dark"), shot.theme);
      if (route === "/") {
        await expect(page.getByRole("heading", { name: "The studio lifecycle" })).toBeVisible();
      }
      if (route === "/pricing") {
        await expect(page.getByRole("heading", { name: "Solo" })).toBeVisible();
      }
      const slug = shotName(route);
      await page.screenshot({ path: `docs/design-review/${slug}-${shot.name}.png`, fullPage: true });
    }
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
    await page.getByLabel("Email", { exact: true }).fill("maya@northline.example");
    await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    for (const route of appRoutes) {
      await page.goto(route);
      await page.waitForFunction((theme) => document.documentElement.classList.contains("dark") === (theme === "dark"), shot.theme);
      if (route === "/dashboard") {
        await expect(page.getByRole("heading", { name: "Key metrics" })).toBeVisible();
      }
      if (route === "/calendar") {
        await expect(page.getByRole("heading", { name: "Calendar" })).toBeVisible();
      }
      if (route === "/clients") {
        await expect(page.getByRole("heading", { name: "Clients" })).toBeVisible();
      }
      if (route === "/clients/cli_alex") {
        await expect(page.getByRole("heading", { name: "Alex Rivera" })).toBeVisible();
      }
      if (route === "/calendar/bkg_nl_1") {
        await expect(page.getByTestId("booking-time")).toBeVisible();
      }
      await page.screenshot({ path: `docs/design-review/${shotName(route)}-${shot.name}.png`, fullPage: true });
    }
  }
});
