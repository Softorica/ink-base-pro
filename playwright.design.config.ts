import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  testMatch: "design-shots.ts",
  timeout: 300_000,
  use: { baseURL: "http://localhost:3210" },
  webServer: {
    command: "npm run build && npx next start -p 3210",
    url: "http://localhost:3210",
    reuseExistingServer: false,
    timeout: 240_000,
    env: { NEXT_PUBLIC_MOCK_TOOLS: "1" },
  },
});
