import { test as base, expect } from "@playwright/test";

// Fail any test whose page throws an uncaught error.
// (Fixture callback is named `run`, not `use`, to keep the React hooks lint rule quiet.)
const test = base.extend({
  page: async ({ page }, run) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await run(page);
    expect(errors, "page threw errors").toEqual([]);
  },
});

test("every page loads", async ({ page }) => {
  const pages = [
    { path: "/#/", heading: "ÖLCUPEN 2026" },
    { path: "/#/tournament", heading: "Tabeller & Spelscheman" },
    { path: "/#/teams", heading: "Lag & Spelare" },
    { path: "/#/olabladet", heading: "Ölabladet" },
    { path: "/#/rules", heading: "Priser" },
    { path: "/#/contact", heading: "Kontakt" },
  ];

  for (const p of pages) {
    await page.goto(p.path);
    await expect(
      page.getByRole("heading", { level: 1, name: p.heading }),
    ).toBeVisible();
  }
});

// Hits the real Google Sheets, so it only checks that the data loaded without
// errors, not what the data is (the sheets may be empty between seasons).
test("Google Sheets data loads", async ({ page }) => {
  const sheetTimeout = { timeout: 15_000 };

  await page.goto("/#/tournament");
  await expect(page.getByRole("heading", { name: "Grupp Ö" })).toBeVisible(
    sheetTimeout,
  );
  await expect(page.getByRole("heading", { name: "Finaler" })).toBeVisible();
  await expect(page.locator(".tournament-error")).toHaveCount(0);

  await page.goto("/#/teams");
  // The grid is only rendered after a successful load, even with zero teams.
  await expect(page.locator(".teams-grid")).toBeAttached(sheetTimeout);
  await expect(page.locator(".teams-error")).toHaveCount(0);

  await page.goto("/#/olabladet");
  await expect(
    page.getByRole("heading", { level: 1, name: "Ölabladet" }),
  ).toBeVisible();
  await expect(page.getByText("Hämtar artiklar…")).toBeHidden(sheetTimeout);
  await expect(page.locator(".tournament-error")).toHaveCount(0);
});
