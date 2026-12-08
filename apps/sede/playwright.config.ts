// Testes de tela da sede (SA-4 · 3.13): modo demonstração, 1440 e 390 px, no Chrome já instalado (sem baixar navegador).
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "list" : "line",
  use: { baseURL: "http://localhost:4180", channel: "chrome", serviceWorkers: "block" },
  projects: [
    { name: "1440", use: { viewport: { width: 1440, height: 1000 } } },
    { name: "390", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: { command: "npx vite preview --port 4180 --strictPort", url: "http://localhost:4180/sede/", reuseExistingServer: !process.env.CI, timeout: 60_000 },
});