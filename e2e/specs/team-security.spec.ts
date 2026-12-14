import { expect, test, type Page } from "@playwright/test";

import { closeDev, expectStudioNav, openDev, resetMock, signIn, signOut, TOTP } from "../helpers/app";

const ARTIST_NAV = ["Dashboard", "Calendar", "Portfolio", "Clients", "Projects", "Marketing"];

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

async function owner(page: Page) {
  await signIn(page, "jordan@harborandco.example");
  await page.getByLabel("Authenticator code").fill(TOTP);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("Staff and roles (SET-03): the owner invites an artist who accepts from the mailbox and sees only the artist nav", async ({ page }) => {
  await owner(page);
  await page.goto("/settings/team/invite");
  await page.getByLabel("Email").fill("new.artist@example.com");
  await page.getByLabel("Role").selectOption("artist");
  await page.getByLabel("Branch", { exact: true }).selectOption({ label: "Capitol Hill" });
  await page.getByRole("button", { name: "Send invitation" }).click();
  await expect(page.getByText("Invitation sent")).toBeVisible();
  await openDev(page);
  await page.getByRole("tab", { name: "Mock emails" }).click();
  const item = page.getByRole("listitem").filter({ hasText: "new.artist@example.com" }).filter({ hasText: "Invitation" });
  const href = await item.getByRole("link", { name: "Valid link" }).getAttribute("href");
  await item.getByRole("link", { name: "Valid link" }).click();
  await closeDev(page);
  await page.getByLabel("Full name").fill("New Artist");
  await page.getByLabel("Password", { exact: true }).fill("Studio1234");
  await page.getByLabel("Confirm password").fill("Studio1234");
  await page.getByRole("button", { name: "Accept invitation" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expectStudioNav(page, ARTIST_NAV);
  await page.goto(href ?? "/invite/missing");
  await expect(page.getByText("This invitation was already used.")).toBeVisible();
});

test("Staff and roles (SET-03): an invite beyond the seat quota is blocked", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/settings/team/invite");
  await expect(page.getByText("This plan has no room for another seat.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Upgrade" })).toHaveAttribute("href", "/subscription");
});

test("Staff and roles (SET-03): a role edit changes the signed-in artist nav and the last owner cannot be demoted", async ({ page }) => {
  await owner(page);
  await page.goto("/settings/team/roles");
  const artist = page.getByRole("region", { name: "Artist" });
  await artist.getByRole("checkbox", { name: "Marketing" }).uncheck();
  await artist.getByRole("button", { name: "Save Artist" }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await page.goto("/settings/team");
  const jordan = page.getByRole("listitem").filter({ hasText: "Jordan" });
  await jordan.getByLabel("Role Jordan").selectOption("artist");
  await jordan.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Keep at least one owner.")).toBeVisible();
  await signOut(page, "jordan@harborandco.example");
  await signIn(page, "avery@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await expectStudioNav(page, ARTIST_NAV.filter((item) => item !== "Marketing"));
});

test("Staff and roles (SET-03): approved leave removes that artist's public slots and a manager cannot open roles", async ({ page }) => {
  await owner(page);
  await page.goto("/settings/team/usr_avery");
  await page.getByLabel("Reason").fill("Vacation");
  await page.getByRole("button", { name: "Add leave" }).click();
  await page.getByRole("button", { name: "Approve" }).click();
  await expect(page.getByText("approved")).toBeVisible();
  await signOut(page, "jordan@harborandco.example");
  await page.goto("/public/studios/harbor-and-co/book");
  await page.getByLabel("Service").selectOption({ label: "Custom piece" });
  await page.getByLabel("Artist").selectOption({ label: "Avery" });
  await page.getByLabel("Branch").selectOption({ label: "Ballard" });
  await page.getByLabel("Date").fill("2026-12-22");
  await expect(page.getByText("No open slots for this day.")).toBeVisible();
  await expect(page.getByRole("radio")).toHaveCount(0);
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/settings/team/roles");
  await expect(page.getByRole("heading", { name: "You do not have access" })).toBeVisible();
});

test("Account security (IAM): enrollment makes the next login ask for the code and other sessions can be signed out", async ({ page }) => {
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/account/security");
  await page.getByRole("button", { name: "Start enrollment" }).click();
  await expect(page.getByText("INKBASE DEV SECRET")).toBeVisible();
  await page.getByLabel("Authenticator code").fill("123456");
  await page.getByRole("button", { name: "Confirm code" }).click();
  await expect(page.getByText("RECOVER-A1")).toBeVisible();
  await expect(page.getByText("Office desktop · Active")).toBeVisible();
  await page.getByRole("button", { name: "Sign out of other sessions" }).click();
  await expect(page.getByText("Office desktop · Signed out")).toBeVisible();
  await signOut(page, "maya@northline.example");
  await signIn(page, "maya@northline.example");
  await expect(page).toHaveURL(/\/two-factor/);
});
