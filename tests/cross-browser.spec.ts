import { test, expect } from "@playwright/test";

const ROUTES = ["/", "/portfolio", "/group", "/founders", "/insights", "/contact"];

test.describe("cross-browser smoke", () => {
  for (const route of ROUTES) {
    test(`renders ${route}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 50));
        }
      });
      await expect(page.locator("h1:visible")).toHaveCount(1);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      expect(errors, errors.join("\n")).toEqual([]);
    });
  }

  test("page transition navigates", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.locator("header").getByRole("link", { name: "Chronicle", exact: true }).click();
    await expect(page).toHaveURL(/\/insights$/);
    await expect(page.getByRole("heading", { level: 1, name: "The Chronicle" })).toBeVisible();
  });
});
