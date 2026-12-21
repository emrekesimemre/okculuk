import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3970";
export default defineConfig({
  testDir: "tests",
  timeout: 60000,
  use: { actionTimeout: 5500, browserName: "webkit", baseURL },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile",
      use: {
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "mobile390",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: "npm run start -- -H 127.0.0.1 -p 3970",
    url: baseURL,
    reuseExistingServer: false,
  },
});
