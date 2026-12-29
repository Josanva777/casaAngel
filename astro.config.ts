import { defineConfig } from "astro/config";

const deploymentHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

export default defineConfig({
  site: deploymentHost ? `https://${deploymentHost}` : "http://localhost:4321",
  base: "/",
  output: "static",
  devToolbar: { enabled: false },
  vite: {
    build: {
      /* Sin esto, el minificador escribe los anchos como `width <= 640px` y quita `-webkit-backdrop-filter`: rompe iPhone con iOS 15. */
      cssTarget: ["safari15", "ios15", "chrome95", "firefox91"],
    },
  },
});
