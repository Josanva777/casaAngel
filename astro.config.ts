import { defineConfig } from "astro/config";

const deploymentHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

export default defineConfig({
  site: deploymentHost ? `https://${deploymentHost}` : "http://localhost:4321",
  base: "/",
  output: "static",
  devToolbar: { enabled: false },
});
