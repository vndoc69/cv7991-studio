import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/worker.ts" with { type: "cf-worker" };

export default defineConfig(({ mode }) => {
  const isTest = mode === "test" || process.env.VITEST === "true" || process.env.NODE_ENV === "test";
  return {
    worker: {
      name: "cv7991-studio",
      compatibilityDate: "2026-12-08",
      compatibilityFlags: ["nodejs_compat"],
      entrypoint,
      env: {
        AI: bindings.ai({ dev: { remote: !isTest } }),
      },
      assets: {
        notFoundHandling: "single-page-application",
        runWorkerFirst: ["/api/*"],
      },
      observability: {
        enabled: true,
        logs: { enabled: true, headSamplingRate: 1 },
        traces: { enabled: true, headSamplingRate: 0.05 },
      },
    },
  };
});

