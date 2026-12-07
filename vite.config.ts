// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

import { legacyCssPlugin } from "./src/build/legacy-css";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    // A second stylesheet for older phones and browsers; see src/build/legacy-css.ts.
    plugins: [legacyCssPlugin()],
    environments: {
      client: {
        build: {
          // Write the page scripts so 2020-era phone browsers (Chrome 83) can read them too.
          // The main stylesheet keeps the usual modern target.
          target: ["chrome83", "edge83", "firefox78", "safari14"],
          cssTarget: ["chrome111", "edge111", "firefox114", "safari16.4", "ios16.4"],
        },
      },
    },
  },
});
