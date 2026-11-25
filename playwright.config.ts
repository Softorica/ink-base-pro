import { defineConfig } from "@playwright/test";

const desktop = { name: "desktop", testIgnore: /responsive\.spec\.ts/, use: { viewport: { width: 1280, height: 800 } } };
const mobile = { name: "mobile", testMatch: /responsive\.spec\.ts/, use: { viewport: { width: 360, height: 740 } } };

export default defineConfig({
  testDir: "e2e/specs",
  fullyParallel: true,
  workers: 4,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"], ["json", { outputFile: "e2e/.results/results.json" }]],
  use: {
    baseURL: "http://localhost:3100",
    trace: "off",
  },
  projects: [desktop, mobile],
  webServer: {
    command: "npm run build && npx next start -p 3100",
    url: "http://localhost:3100",
    reuseExistingServer: false,
    timeout: 240_000,
    env: {
      NEXT_PUBLIC_MOCK_TOOLS: "1",
    },
  },
});
