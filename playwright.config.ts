import { defineConfig, devices } from "@playwright/test";

const PORT = 3200;

export default defineConfig({
  testDir: "./tests",
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  // GitHub runners have 2 cores: fewer workers, and retry the odd timing flake there only.
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 2 : 0,
  // On CI, failures also show as annotations on the GitHub run page.
  reporter: [
    ...(process.env.CI ? [["github"] as const] : []),
    ["list"],
    ["html", { open: "never", outputFolder: "tests/report" }],
  ],
  outputDir: "tests/results",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  webServer: {
    // Static export: build with `npm run build`, then serve ./out like GitHub Pages.
    command: `node tests/serve.mjs ${PORT}`,
    port: PORT,
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] }, testMatch: /cross-browser/ },
    { name: "webkit", use: { ...devices["Desktop Safari"] }, testMatch: /cross-browser/ },
  ],
});
