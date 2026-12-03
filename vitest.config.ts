import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Testes de unidade dos módulos puros (sem navegador).
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
  },
});
