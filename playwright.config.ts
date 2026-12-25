import { defineConfig, devices } from "@playwright/test";
import { EMAILS_FILE, SITE } from "./tests/browser/fixtures";

const API = "http://127.0.0.1:8100";
const phone = { viewport: { width: 360, height: 740 } };
const chrome = { ...devices["Desktop Chrome"], channel: "chrome" };
const firefox = devices["Desktop Firefox"];

/** Needs `pnpm build` first, and TEST_DATABASE_URL: the API erases that database when it starts. */
export default defineConfig({
  testDir: "tests/browser",
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  // A test that passes only sometimes must be seen.
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  // The site takes 4 seconds to give up on a login check that fails.
  expect: { timeout: 10_000 },
  use: { baseURL: SITE, locale: "pt-BR", trace: "retain-on-failure" },
  projects: [
    { name: "chrome", use: chrome },
    { name: "chrome-360", use: { ...chrome, ...phone } },
    { name: "firefox", use: firefox },
    { name: "firefox-360", use: { ...firefox, ...phone } },
  ],
  webServer: [
    {
      command: "uv run python -m tests.site_server",
      cwd: process.env.BACKEND_DIR ?? "../lojita-backend",
      env: { TEST_EMAILS_FILE: EMAILS_FILE },
      url: `${API}/health`,
      reuseExistingServer: false,
    },
    {
      command: "pnpm exec next start -p 3100",
      env: { BACKEND_URL: API },
      url: SITE,
      reuseExistingServer: false,
    },
  ],
});
