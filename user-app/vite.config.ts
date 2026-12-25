// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.js",
      injectRegister: "auto",
      includeAssets: ["logo.png"],

      manifest: {
        name: "طلای کشکول",
        short_name: "کشکول",
        description:
          "اپلیکیشن طلای کشکول برای شما فراهم شده است تا بتوانید در کمترین زمان ممکن از ما طلا خریداری کنید.",
        theme_color: "#c8900d",
        background_color: "#ffffff",
        display: "standalone",
        start_url: "/",
        scope: "/",
        icons: [
          { src: "/logo-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "/logo-512x512.png", sizes: "512x512", type: "image/png" },
          {
            src: "/logo-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },

      devOptions: {
        enabled: true,
        type: "module",
      },
    }),
  ],

  base: "/",
});
