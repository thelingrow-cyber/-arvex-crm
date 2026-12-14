import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// A sede vive em /sede/, ao lado do CRM na raiz. O service worker fica preso
// a /sede/ (escopo e start_url) para nunca interferir no CRM. [SA-0 · AC-3]
export default defineConfig({
  base: "/sede/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "script-defer",
      scope: "/sede/",
      base: "/sede/",
      manifest: {
        name: "Sede ARVEX",
        short_name: "Sede",
        description: "A sede da ARVEX: a empresa trabalhando.",
        lang: "pt-BR",
        start_url: "/sede/",
        scope: "/sede/",
        display: "standalone",
        background_color: "#030706",
        theme_color: "#030706",
        icons: [
          { src: "icone-192.png", sizes: "192x192", type: "image/png" },
          { src: "icone-512.png", sizes: "512x512", type: "image/png" },
          { src: "icone-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      // versão nova entra na hora (sem esperar fechar todas as abas); o main.tsx recarrega a página quando ela assume
      workbox: { navigateFallback: "/sede/index.html", navigateFallbackAllowlist: [/^\/sede\//], navigateFallbackDenylist: [/^\/sede\/plugin\//], skipWaiting: true, clientsClaim: true, cleanupOutdatedCaches: true },
    }),
  ],
});
