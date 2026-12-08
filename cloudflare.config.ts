import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/worker.ts" with { type: "cf-worker" };

export default defineConfig(({ mode }) => {
  const isTest = mode === "test" || process.env.VITEST === "true" || process.env.NODE_ENV === "test";
  return {
    worker: {
      name: "cv7991-studio",
      compatibilityDate: "2026-11-23",
      compatibilityFlags: ["nodejs_compat"],
      entrypoint,
      env: {
        AI: bindings.ai({ dev: { remote: !isTest } }),
        RATE_LIMITER: bindings.rateLimit({
          namespace: "7991001",
          simple: { limit: 8, period: 60 },
        }),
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

