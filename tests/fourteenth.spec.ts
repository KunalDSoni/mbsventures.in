import AxeBuilder from "@axe-core/playwright";
import { test, expect, type Page } from "@playwright/test";
import { companies } from "../src/lib/data";
import { founderBuilding } from "../src/components/ai/buildings";
import { pitchMessage } from "../src/lib/pitch";

// Point at a running dev server with DEMO_URL; otherwise uses the static export.
const BASE = process.env.DEMO_URL ?? "";

/** Nothing in this file may ever send a real enquiry. */
test.beforeEach(async ({ page }) => {
  await page.route("https://api.web3forms.com/**", (route) => route.abort());
});

const open = async (page: Page) => {
  await page.goto(`${BASE}/ai`);
  await page.waitForLoadState("networkidle");
  await page.locator(".aix-next").scrollIntoViewIfNeeded();
};
const name = (page: Page) => page.getByLabel("My company is called");
const does = (page: Page) => page.getByLabel("It uses AI to");
const send = (page: Page) => page.getByRole("button", { name: "Send it to us" });

test("the message is a proper sentence, whatever was typed", () => {
  expect(pitchMessage("Asha Health", "read scans in villages")).toBe("We're building Asha Health. It uses AI to read scans in villages.");
  expect(pitchMessage(" Asha Health. ", "to read scans. ")).toBe("We're building Asha Health. It uses AI to read scans.");
  expect(pitchMessage("Asha Health", " ")).toBe("We're building Asha Health.");
  expect(pitchMessage("", "read scans")).toBe("We're building a company that uses AI to read scans.");
  expect(pitchMessage(" ", "")).toBe("");
});

test("a name always draws the same building, and different names rarely match", () => {
  expect(founderBuilding(" Asha Health ")).toEqual(founderBuilding("asha health"));
  const names = ["Asha", "Beacon", "Kite", "Loom", "Nadi", "Orbit", "Pixel", "Quill", "आशा", "Zed"];
  expect(new Set(names.map((n) => founderBuilding(n).join())).size).toBeGreaterThanOrEqual(9);
});

test("shows every company in order of year, and says what it does", async ({ page }) => {
  await open(page);
  const built = page.locator(".aix-next__built");
  await expect(built).toHaveCount(companies.length);
  const years = (await page.locator(".aix-next__built .aix-next__year").allTextContents()).map(Number);
  expect(years).toEqual([...years].sort((a, b) => a - b));
  await page.getByRole("button", { name: /Access Point India/ }).focus();
  await expect(page.locator(".aix-next__caption")).toContainText("Repairs, maintenance & turnkey solutions");
  await expect(page.locator(".aix-next")).toContainText("This is a drawing, not an offer to invest.");
});

test("typing a name draws a building, and clearing it empties the plot", async ({ page }) => {
  await open(page);
  const drawn = page.locator(".aix-next__yours path");
  await expect(drawn).toHaveCount(0);
  await name(page).fill("Asha Health");
  await expect(drawn.first()).toBeAttached();
  await expect(page.locator(".aix-next__plot")).toContainText("Asha Health");
  await name(page).fill("   ");
  await expect(drawn).toHaveCount(0);
  await expect(page.locator(".aix-next__plot")).toContainText("yours?");
});

test("hands the answers to the contact form once, and never through the address", async ({ page }) => {
  await open(page);
  await name(page).fill("Asha Health");
  await does(page).fill("read scans in villages");
  await does(page).press("Enter");
  await page.waitForURL(/\/contact\/?#form$/);
  await expect(page.locator("#organisation")).toHaveValue("Asha Health");
  await expect(page.locator("#topic")).toHaveValue("Building with AI");
  await expect(page.locator("#message")).toHaveValue("We're building Asha Health. It uses AI to read scans in villages.");
  await expect(page.locator("#name")).toBeInViewport();
  await expect(page.locator("#name")).toHaveValue("");
  await page.reload();
  await expect(page.locator("#message")).toHaveValue("");
  await expect(page.locator("#topic")).toHaveValue("General enquiry");
});

test("empty fields, or blocked storage, still open the contact page", async ({ page }) => {
  await open(page);
  await send(page).click();
  await page.waitForURL(/\/contact\/?#form$/);
  await expect(page.locator("#topic")).toHaveValue("General enquiry");

  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new Error("blocked");
    };
  });
  await open(page);
  await name(page).fill("Asha Health");
  await send(page).click();
  await page.waitForURL(/\/contact\/?#form$/);
});

for (const width of [320, 390, 768, 1440]) {
  test(`fits at ${width}px, even with a long unbroken name`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await open(page);
    await name(page).pressSequentially("W".repeat(45), { delay: 0 });
    await expect(name(page)).toHaveValue("W".repeat(40));
    await expect(page.locator(".aix-next__plot")).toBeInViewport({ ratio: 0.5 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const spill = await page.locator(".aix-next__plot").evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(spill).toBeLessThanOrEqual(1);
  });
}

test("the section has no accessibility faults, filled in or on a phone", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await name(page).fill("Asha Health");
  const { violations } = await new AxeBuilder({ page }).include(".aix-next").analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
});
