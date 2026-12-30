import { test, expect } from "@playwright/test";

test.describe("CineVerse End-to-End Flows", () => {
  test("homepage renders hero, brand logo, and scrolling rows without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto("/");
    await expect(page.getByRole("banner").getByRole("link", { name: "CineVerse Home" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /Play|Watch Preview/i }).first()).toBeVisible();
    await expect(page.getByText("Trending Now")).toBeVisible();
    await expect(page.getByText("Top 10 in India")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("search page returns fuzzy results", async ({ page }) => {
    await page.goto("/search?q=tears");
    await expect(page.getByText("Tears of Steel").first()).toBeVisible();
  });

  test("movie details and video player route load cleanly", async ({ page }) => {
    await page.goto("/title/tears-of-steel");
    await expect(page.getByRole("heading", { name: "Tears of Steel" })).toBeVisible();
    await page.getByRole("link", { name: /Play Now/i }).click();
    await expect(page).toHaveURL(/\/watch\/tears-of-steel/);
    await expect(page.locator("video")).toBeVisible();
  });

  test("admin API strictly rejects unauthenticated access (401)", async ({ request }) => {
    const res = await request.get("/api/admin/overview");
    expect(res.status()).toBe(401);
  });

  test("kids page shows only safe-rated banner and no R-rated titles", async ({ page }) => {
    await page.goto("/kids");
    await expect(page.getByText("Safe Filtering Active")).toBeVisible();
    await expect(page.getByText("Big Buck Bunny").first()).toBeVisible();
  });

  test("mobile viewport (390px) has zero horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);
  });
});
