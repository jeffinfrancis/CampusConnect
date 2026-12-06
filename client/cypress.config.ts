import { defineConfig } from "cypress";

export default defineConfig({
  video: true,
  videosFolder: "cypress/videos",
  videoCompression: 32, // lower = higher quality, bigger file; false = no compression
  trashAssetsBeforeRuns: true, // clears old videos and screenshots each run
  e2e: {
   baseUrl: "http://localhost:5173",
  experimentalStudio: true,
  env: { 
    STUDENT_EMAIL: "dan@campusconnect.com", 
    STUDENT_PASSWORD: "Password123",
    ORGANIZER_EMAIL: "organizer@campusconnect.com",
    ORGANIZER_PASSWORD: "Password123",
    ADMIN_EMAIL: "admin@campusconnect.com",
    ADMIN_PASSWORD: "Password123", 
  },
  setupNodeEvents(on, config) {
    on("before:browser:launch", (browser, launchOptions) => {
      if (browser.family === "chromium" && browser.name !== "electron") {
        launchOptions.preferences.default["credentials_enable_service"] = false;
        launchOptions.preferences.default["profile"] = {
          password_manager_enabled: false,
          password_manager_leak_detection: false,
        };
      }
      return launchOptions;
    });
    return config;
  },
  },
});
