import { defineConfig } from "@playwright/test";

// Sempre headless e com poucos processos, para não travar a máquina.
// Os testes funcionais rodam com movimento reduzido (rápidos e determinísticos);
// o 3D e as animações de rolagem têm um arquivo próprio, só no desktop.
const WIDTHS = [375, 768, 1440];

export default defineConfig({
  testDir: "./tests",
  // Testes de navegador; os de unidade (tests/unit, *.test.ts) rodam no Vitest.
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  workers: 2,
  timeout: 30_000,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://127.0.0.1:3091",
    headless: true,
    trace: "retain-on-failure",
  },
  projects: [
    ...WIDTHS.map((width) => ({
      name: `${width}px`,
      testIgnore: /motion\.spec\.ts/,
      use: {
        browserName: "chromium" as const,
        viewport: { width, height: 900 },
        contextOptions: { reducedMotion: "reduce" as const },
      },
    })),
    {
      name: "motion-1440px",
      testMatch: /motion\.spec\.ts/,
      use: {
        browserName: "chromium" as const,
        viewport: { width: 1440, height: 900 },
        // WebGL por software no modo headless.
        launchOptions: {
          args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        },
      },
    },
  ],
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3091",
    url: "http://127.0.0.1:3091",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
