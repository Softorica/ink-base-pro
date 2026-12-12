import type { Page } from "@playwright/test";

import { assertNoHorizontalOverflow, signIn } from "./app";

export async function visitRoutes(page: Page, routes: readonly string[]) {
  for (const route of routes) {
    await page.goto(route);
    await assertNoHorizontalOverflow(page);
  }
}

export async function signedInRoutes(page: Page, routes: readonly string[]) {
  await signIn(page, "sam@harborandco.example");
  await page.waitForURL(/\/dashboard$/);
  await visitRoutes(page, routes);
}

export function routeGroups<T>(routes: readonly T[], size: number): T[][] {
  const groups: T[][] = [];
  for (let index = 0; index < routes.length; index += size) {
    groups.push(routes.slice(index, index + size));
  }
  const flat = groups.flat();
  if (flat.length !== routes.length || flat.some((item, index) => item !== routes[index])) {
    throw new Error("Route groups dropped a route.");
  }
  return groups;
}
