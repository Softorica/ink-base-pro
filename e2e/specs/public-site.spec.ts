import { expect, test } from "@playwright/test";

import { resetMock, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

test("WEB-02: an invalid origin is rejected and valid code is copied", async ({ page }) => {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/embed");
  await page.getByLabel("Allowed origin").fill("http://evil.example");
  await page.getByRole("button", { name: "Copy code" }).click();
  await expect(page.getByText("Enter one https origin with no path, query, or wildcard.")).toBeVisible();
  await page.getByLabel("Allowed origin").fill("https://studio.example");
  await page.getByRole("button", { name: "Copy code" }).click();
  await expect(page.getByText("Copied.", { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("https://studio.example");
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("sandbox=");
});

test("WEB-02: the live preview uses the public studio", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/embed");
  const preview = page.getByRole("region", { name: "Live preview" });
  await expect(preview.getByRole("heading", { name: "Northline Ink" })).toBeVisible();
  await expect(preview.getByText("Flash tattoo")).toBeVisible();
  await page.getByLabel("Theme").selectOption("light");
  await expect(preview.getByRole("heading", { name: "Northline Ink" })).toBeVisible();
});

test("WEB-02: an artist cannot open the embed generator", async ({ page }) => {
  await signIn(page, "avery@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/embed");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
});

test("WEB-03: a published studio renders without login", async ({ page }) => {
  await page.goto("/public/studios/harbor-and-co");
  await expect(page.getByRole("heading", { name: "Harbor & Co." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Services" })).toBeVisible();
  await expect(page.getByText("Custom piece")).toBeVisible();
  await expect(page.getByRole("link", { name: "Book" })).toHaveAttribute("href", "/public/studios/harbor-and-co/book");
});

test("WEB-03: an unpublished or unknown slug is not found", async ({ page }) => {
  await page.goto("/public/studios/northline-ink");
  await expect(page.getByRole("heading", { name: "Studio not found" })).toBeVisible();
  await expect(page.getByText("Flash tattoo")).toHaveCount(0);
  await expect(page.getByText("Fine line work by appointment.")).toHaveCount(0);
  await page.goto("/public/studios/missing-studio");
  await expect(page.getByRole("heading", { name: "Studio not found" })).toBeVisible();
});
