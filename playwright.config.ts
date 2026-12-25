import { defineConfig, devices } from "@playwright/test";

const localAddresses = ["127.0.0.1", "localhost", "::1"];

for (const key of ["NO_PROXY", "no_proxy"] as const) {
  process.env[key] = Array.from(
    new Set([...(process.env[key]?.split(",") || []), ...localAddresses])
  )
    .filter(Boolean)
    .join(",");
}

const production = process.env.PLAYWRIGHT_PRODUCTION === "1";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  reporter: "html",
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry"
  },
  webServer: {
    command: production
      ? "pnpm exec next start --hostname 127.0.0.1 --port 3000"
      : "pnpm exec next dev --hostname 127.0.0.1 --port 3000",
    url: "http://127.0.0.1:3000",
    timeout: 120 * 1000,
    reuseExistingServer: !process.env.CI && !production
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    }
  ]
});
