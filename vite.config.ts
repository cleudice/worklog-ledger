/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serve o site numa subpasta: usuario.github.io/nome-do-repo/, não na raiz.
// Sem "base" configurado, o build gera <script src="/assets/...">, que quebra assim que
// sobe pro Pages (o navegador procura em usuario.github.io/assets/... em vez de
// usuario.github.io/nome-do-repo/assets/...). BASE_PATH vem do workflow do GitHub Actions
// só durante o build de deploy; localmente (dev/build normal) continua "/".
export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: false,
  },
});
