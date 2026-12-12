import { expect, test } from "@playwright/test";

import { assertNoHorizontalOverflow, resetMock, signIn } from "../helpers/app";
import { appRoutes, publicRoutes } from "../routes";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

test("NFR-W01: public pages do not scroll sideways", async ({ page }) => {
  for (const route of publicRoutes) {
    await page.goto(route);
    await assertNoHorizontalOverflow(page);
  }
});

test("NFR-W01: signed-in pages do not scroll sideways", async ({ page }) => {
  test.setTimeout(120_000);
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  for (const route of appRoutes) {
    await page.goto(route);
    await assertNoHorizontalOverflow(page);
  }
});
