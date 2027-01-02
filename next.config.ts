import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { withSerwist } from "@serwist/turbopack";

import { parseAllowedDevOrigins } from "./lib/dev/allowed-dev-origins";
import { buildNextImageRemotePatterns } from "./lib/media/next-image-remote-patterns";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: parseAllowedDevOrigins(process.env.NAS_DEV_ORIGINS),
  // pdfkit reads AFM font files from its package dir; bundling remaps that
  // path to /ROOT/... and the route 500s. Keep it as a Node external.
  serverExternalPackages: ["pdfkit", "fontkit"],
  outputFileTracingIncludes: {
    "/exchanges/*/pdf": ["./node_modules/pdfkit/js/data/**/*"],
  },
  images: {
    localPatterns: [
      {
        pathname: "/api/media/**",
      },
      {
        pathname: "/api/kiosk/face-media",
      },
      {
        pathname: "/images/**",
      },
    ],
    remotePatterns: buildNextImageRemotePatterns(),
  },
  async redirects() {
    return [
      {
        source: "/settings/subtasks",
        destination: "/settings/subtasks/categories",
        permanent: false,
      },
      {
        source: "/settings/themes",
        destination: "/settings/themes/colors",
        permanent: false,
      },
      {
        source: "/settings/themes/files",
        destination: "/settings/files",
        permanent: false,
      },
      {
        source: "/kiosk/staff/:userId/team-access",
        destination: "/kiosk/staff/:userId/queues",
        permanent: false,
      },
    ];
  },
};

export default withSerwist(withNextIntl(nextConfig));
