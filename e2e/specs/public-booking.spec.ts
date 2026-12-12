import { expect, test, type Page } from "@playwright/test";

import { resetMock, setScenario, signIn } from "../helpers/app";

test.beforeEach(async ({ page }) => {
  await resetMock(page);
});

async function holdSlot(page: Page, artist: string, branch: string, time: string) {
  await page.goto("/public/studios/harbor-and-co/book");
  await page.getByLabel("Service").selectOption({ label: "Custom piece" });
  await page.getByLabel("Artist").selectOption({ label: artist });
  await page.getByLabel("Branch").selectOption({ label: branch });
  await page.getByRole("radio", { name: time }).check();
  await page.getByLabel("Name").fill("Riley Guest");
  await page.getByLabel("Email", { exact: true }).fill("riley.guest@example.com");
  await page.getByLabel("Phone").fill("2065550100");
  await page.getByRole("checkbox", { name: "I am 18 or older" }).check();
  await page.getByRole("button", { name: "Hold slot" }).click();
  await expect(page.getByText(/Hold expires in/)).toBeVisible();
}

async function acceptAndPay(page: Page) {
  await page.getByRole("checkbox", { name: "I accept the deposit and cancellation policy" }).check();
  await page.getByRole("button", { name: "Pay" }).click();
}

test("PUB-01: a guest holds a slot and an expired hold is rejected", async ({ page }) => {
  await holdSlot(page, "Jordan", "Capitol Hill", "14:00");
  await page.evaluate(() => {
    const key = "inkbase-mock-db-v1";
    const raw = localStorage.getItem(key);
    if (!raw) {
      return;
    }
    const envelope = JSON.parse(raw) as { bookings: { status: string; holdExpiresAt: string | null }[] };
    for (const booking of envelope.bookings) {
      if (booking.status === "hold") {
        booking.holdExpiresAt = "2020-01-01T00:00:00Z";
      }
    }
    localStorage.setItem(key, JSON.stringify(envelope));
  });
  await page.reload();
  await acceptAndPay(page);
  await expect(page.getByRole("alert").getByText("This hold has expired.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Confirmed", exact: true })).toHaveCount(0);
});

test("PUB-02: card payment is pending, confirmed, or failed with the mock scenario", async ({ page }) => {
  await holdSlot(page, "Jordan", "Capitol Hill", "10:00");
  await setScenario(page, "slow");
  await acceptAndPay(page);
  await expect(page.getByRole("heading", { name: "Pending confirmation" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Confirmed", exact: true })).toHaveCount(0);

  await setScenario(page, "normal");
  await holdSlot(page, "Jordan", "Capitol Hill", "14:00");
  await setScenario(page, "error");
  await acceptAndPay(page);
  await expect(page.getByRole("heading", { name: "Failed" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Confirmed", exact: true })).toHaveCount(0);

  await setScenario(page, "normal");
  await holdSlot(page, "Avery", "Ballard", "12:00");
  await acceptAndPay(page);
  await expect(page.getByRole("heading", { name: "Confirmed", exact: true })).toBeVisible();
});

test("PUB-02: a bank transfer stays pending", async ({ page }) => {
  await holdSlot(page, "Jordan", "Capitol Hill", "14:00");
  await page.getByRole("checkbox", { name: "I accept the deposit and cancellation policy" }).check();
  await page.getByLabel("Payment method").selectOption("bank");
  await page.getByRole("button", { name: "Pay" }).click();
  await expect(page.getByRole("heading", { name: "Pending", exact: true })).toBeVisible();
  await expect(page.getByText("Bank transfer stays pending until the studio verifies it.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Confirmed", exact: true })).toHaveCount(0);
});

test("PUB-02: a confirmed booking appears on the studio calendar", async ({ page }) => {
  await holdSlot(page, "Jordan", "Capitol Hill", "14:00");
  await setScenario(page, "normal");
  await acceptAndPay(page);
  await expect(page.getByRole("heading", { name: "Confirmed", exact: true })).toBeVisible();
  await signIn(page, "sam@harborandco.example");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/calendar");
  const guest = page.getByText("Riley Guest");
  await guest.scrollIntoViewIfNeeded();
  await expect(guest).toBeVisible();
});

test("PUB-02: cancelling a confirmed booking frees the slot", async ({ page }) => {
  await holdSlot(page, "Jordan", "Capitol Hill", "14:00");
  await acceptAndPay(page);
  await expect(page.getByRole("heading", { name: "Confirmed", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Cancel booking" }).click();
  await expect(page.getByRole("heading", { name: "Cancelled", exact: true })).toBeVisible();
  await page.goto("/public/studios/harbor-and-co/book");
  await page.getByLabel("Service").selectOption({ label: "Custom piece" });
  await page.getByLabel("Artist").selectOption({ label: "Jordan" });
  await page.getByLabel("Branch").selectOption({ label: "Capitol Hill" });
  await expect(page.getByRole("radio", { name: "14:00" })).toBeVisible();
});
