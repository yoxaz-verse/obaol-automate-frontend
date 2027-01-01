import createMDX from "@next/mdx";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const withBundleAnalyzer = (() => {
  try {
    const nextBundleAnalyzer = require("@next/bundle-analyzer");
    return nextBundleAnalyzer({
      enabled: process.env.ANALYZE === "true",
    });
  } catch {
    return (config) => config;
  }
})();

const withMDX = createMDX({
  extension: /\.mdx?$/,
});

const isLocalOrigin = (value) => {
  if (!value) return false;
  try {
    const url = new URL(value);
    return ["localhost", "127.0.0.1"].includes(url.hostname);
  } catch {
    return false;
  }
};

const shouldUpgradeInsecureRequests = () => {
  if (process.env.ENABLE_CSP_UPGRADE_INSECURE_REQUESTS) {
    return process.env.ENABLE_CSP_UPGRADE_INSECURE_REQUESTS === "true";
  }

  const publicOrigin =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    "";

  if (!publicOrigin) return false;
  return publicOrigin.startsWith("https://") && !isLocalOrigin(publicOrigin);
};

const frontendBuildVersion = String(
  process.env.NEXT_PUBLIC_BUILD_SHA ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.GIT_COMMIT_SHA ||
    process.env.SOURCE_VERSION ||
    process.env.npm_package_version ||
    "development"
).slice(0, 64);

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep the dev compiler isolated from production builds. Running `next build`
  // alongside `next dev` must not replace the dev server's webpack runtime.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  experimental: {
    optimizeCss: true,
  },
  pageExtensions: ["ts", "tsx", "mdx"],
  async headers() {
    const isProd = process.env.NODE_ENV === "production";
    const configuredOrigin = process.env.NEXT_PUBLIC_BACKEND_ORIGIN;
    const localBackendOrigins = isLocalOrigin(configuredOrigin)
      ? `${configuredOrigin} http://localhost:5001 http://127.0.0.1:5001`
      : "";
    const connectSrc = isProd && !localBackendOrigins
      ? "connect-src 'self' https: wss:"
      : `connect-src 'self' https: ${localBackendOrigins} ws: wss:`;

    const cspDirectives = [
      "default-src 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data: https:",
      "style-src 'self' 'unsafe-inline' https:",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https:",
      connectSrc,
      "frame-src 'self' https:",
      "object-src 'none'",
    ];
    if (shouldUpgradeInsecureRequests()) {
      cspDirectives.push("upgrade-insecure-requests");
    }
    const csp = cspDirectives.join("; ");

    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Content-Security-Policy", value: csp },
          { key: "X-OBAOL-Frontend-Build", value: frontendBuildVersion },
        ],
      },
    ];
  },
  async rewrites() {
    const isProd = process.env.NODE_ENV === "production";
    const configuredOrigin = process.env.NEXT_PUBLIC_BACKEND_ORIGIN;
    const backendOrigin = isProd
      ? configuredOrigin || "https://automate-backend.infra.obaol.com"
      : isLocalOrigin(configuredOrigin)
      ? configuredOrigin
      : "http://localhost:5001";
    return [
      {
        source: "/api/:path*",
        destination: `${backendOrigin}/api/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/dashboard/requirements/new",
        has: [{ type: "query", key: "buy", value: "1" }],
        destination: "/dashboard/requirements/new/buy",
        permanent: false,
      },
      { source: "/dashboard/documentation-preview", destination: "/dashboard/documentation-template-studio", permanent: false },
      { source: "/dashboard/documentation-templates", destination: "/dashboard/documentation-template-studio", permanent: false },
      {
        source: "/roles/associate/finance-insurance-partners",
        destination: "/roles/associate/finance-partners",
        permanent: true,
      },
      {
        source: "/careers",
        destination: "https://hiring.obaol.com/careers",
        permanent: true,
      },
    ];
  },

  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "",
        pathname: "/upload/**",
      },
      {
        protocol: "https",
        hostname: "activity-tracking-backend-m5o1.onrender.com",
        port: "",
        pathname: "/upload/**",
      },
    ],
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
};

export default withBundleAnalyzer(withMDX(nextConfig));
