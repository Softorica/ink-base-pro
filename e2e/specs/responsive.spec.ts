import { test } from "@playwright/test";

import { resetMock } from "../helpers/app";
import { routeGroups, signedInRoutes, visitRoutes } from "../helpers/responsive";
import { appRoutes, publicRoutes } from "../routes";

const publicGroups = routeGroups(publicRoutes, 8);
const studioGroups = routeGroups(appRoutes, 12);

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

for (const [index, routes] of publicGroups.entries()) {
  test(`NFR-W01: public pages ${index + 1} do not scroll sideways`, async ({ page }) => {
    await visitRoutes(page, routes);
  });
}

for (const [index, routes] of studioGroups.entries()) {
  test(`NFR-W01: signed-in pages ${index + 1} do not scroll sideways`, async ({ page }) => {
    await signedInRoutes(page, routes);
  });
}
