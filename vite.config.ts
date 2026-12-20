import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "./",
  build: { chunkSizeWarningLimit: 1200 },
  worker: { format: "es" },
  plugins: [
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",
      manifest: {
        name: "Zillertal Skigids",
        short_name: "Skigids",
        description: "Persoonlijke offline skigids voor het Zillertal",
        lang: "nl",
        display: "standalone",
        start_url: "./",
        scope: "./",
        background_color: "#F2F2F7",
        theme_color: "#F2F2F7",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // alles (app, data, kaarttegels, lettertypes) vooraf in de cache: werkt offline na één keer openen
        globPatterns: ["**/*.{js,css,html,json,geojson,pbf,bin,png,svg,webmanifest}"],
        maximumFileSizeToCacheInBytes: 20 * 1024 * 1024, // tegels.bin is ca. 15 MB
        navigateFallback: "index.html",
        runtimeCaching: [
          { urlPattern: ({ url }) => url.origin !== self.location.origin, handler: "NetworkFirst",
            options: { cacheName: "extern", networkTimeoutSeconds: 4, expiration: { maxEntries: 50 } } },
        ],
      },
    }),
  ],
});
