import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { cloudflare } from "@cloudflare/vite-plugin";
import base44 from "@base44/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { DEFAULT_BASE44_APP_ID } from "./src/lib/base44-app-id.js";
import { defineConfig, loadEnv } from "vite";

const isVercel = Boolean(process.env.VERCEL);

// Every runtime dependency is bundled at startup, for the browser and the SSR worker: one first imported
// mid-session makes Vite re-bundle, and a page rendered meanwhile on the server loads a second React.
// Not listed: React itself, the TanStack Start/Router framework (its plugin bundles it) and build-time plugins.
const NOT_PREBUNDLED = new Set(["react", "react-dom", "@base44/vite-plugin", "@tanstack/react-start", "@tanstack/react-router", "@tanstack/react-router-ssr-query", "tailwindcss-animate"]);
const { dependencies } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
// The SDK's realtime transports: not direct dependencies, but app code importing one would otherwise be a new one.
const SDK_TRANSPORTS = ["partysocket", "socket.io-client"];
const PREBUNDLE = [...Object.keys(dependencies).filter((name) => !NOT_PREBUNDLED.has(name)), ...SDK_TRANSPORTS];
// In dev the browser otherwise fetches the router as ~100 separate files after the load event, delaying hydration
// by seconds behind the preview proxy. Browser only, and every browser entry point of the router, so one copy loads
// (templates/tests/tanstack-dev-router checks it).
const BROWSER_PREBUNDLE = [
  "@tanstack/react-router", "@tanstack/react-router/ssr/client", "@tanstack/router-core", "@tanstack/router-core/isServer",
  "@tanstack/router-core/ssr/client",
  "@tanstack/router-core/scroll-restoration-script", "@tanstack/history", "@tanstack/start-fn-stubs",
  "seroval", "seroval-plugins/web", "cookie-es",
];

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  process.env.VITE_BASE44_APP_ID = env.VITE_BASE44_APP_ID || DEFAULT_BASE44_APP_ID;

  return {
    resolve: {
      alias: {
        ...(isVercel
          ? {
              "cloudflare:workers": fileURLToPath(new URL("./src/lib/vercel-workers-compat.js", import.meta.url)),
            }
          : {}),
      },
    },
    optimizeDeps: { include: [...PREBUNDLE, ...BROWSER_PREBUNDLE] },
    environments: {
      ssr: {
        optimizeDeps: { include: PREBUNDLE },
        // Source maps for the Worker only, never served: they let Base44 point an error's stack at the app's own
        // files. Without the sources, so the app's code isn't copied into them. The browser build gets none.
        build: { sourcemap: true, rolldownOptions: { output: { sourcemapExcludeSources: true } } },
      },
    },
    plugins: [
      base44({
        hmrNotifier: true,
        navigationNotifier: true,
        analyticsTracker: true,
        visualEditAgent: true,
      }),
      // No inspector: a restarted dev server would race the old one for port 9229 and crash.
      ...(isVercel ? [] : [cloudflare({ viteEnvironment: { name: "ssr" }, inspectorPort: false })]),
      tanstackStart({ srcDirectory: "src" }),
      ...(isVercel ? [nitro()] : []),
      react(),
    ],
  };
});
