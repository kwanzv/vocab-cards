import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  // Keep Turbopack rooted on this app when a parent lockfile exists (e.g. home dir).
  turbopack: {
    root: projectRoot,
  },
  // Prefer runtime resolution for the AI SDK so server secrets are less likely to
  // be snapshotted into Turbopack/Next build cache during compile.
  serverExternalPackages: ["@ai-sdk/xai", "ai"],
};

export default nextConfig;