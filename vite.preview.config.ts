import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Visual-only local preview. Production builds use vite.config.ts with Cloudflare.
export default defineConfig({ plugins: [react()] });

