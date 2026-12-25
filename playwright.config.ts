import { defineConfig } from "@playwright/test";
import "dotenv/config";
export default defineConfig({
  workers: 1,
  timeout: 45000,
  testMatch: "**/ui.spec.ts",
  use: {
    baseURL: process.env.ORIGIN,
    launchOptions: { executablePath: process.env.CHROMIUM },
  },
  webServer: {
    command: "npm start",
    url: process.env.ORIGIN!,
    reuseExistingServer: false,
  },
});
