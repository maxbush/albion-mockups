import type { NextConfig } from "next";

// Production export is served from a gh-pages subpath; dev serves at "/".
// SITE_BASE_PATH lets a preview build live next to the main one (for example /albion-mockups/albion-v2-tutors-preview).
const BASE = process.env.SITE_BASE_PATH ?? (process.env.NODE_ENV === "development" ? "" : "/albion-mockups/albion-v2");

// `npm run cms` swaps in the Tina side-panel bridge; every other build gets a no-op, so no CMS code ships.
const CMS_BRIDGE = process.env.NEXT_PUBLIC_TINA_EDIT === "1" ? "./src/components/cms/TinaEditBridge.tsx" : "./src/components/cms/NoopBridge.tsx";

const nextConfig: NextConfig = {
  turbopack: { resolveAlias: { "@cms-bridge": CMS_BRIDGE } },
  output: "export",
  trailingSlash: true,
  basePath: BASE,
  env: { NEXT_PUBLIC_BASE_PATH: BASE },
  images: {
    unoptimized: true,
    // Next 16 requires an explicit allowlist of qualities.
    qualities: [70, 80],
  },
};

export default nextConfig;
