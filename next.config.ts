import type { NextConfig } from "next";

/**
 * When API_PROXY_TARGET is set (e.g. https://api.example.com), requests to
 * /api/* on this app are proxied to the API server. Pointing the browser at
 * the proxy (NEXT_PUBLIC_API_URL=/api) keeps every API call same-origin, so
 * the session cookie the API sets lands on the web app's own domain. That is
 * what lets proxy.ts see the cookie, and it keeps login working when the web
 * app and the API are deployed on unrelated domains.
 *
 * Read at build time, like NEXT_PUBLIC_* variables.
 */
const apiProxyTarget = process.env.API_PROXY_TARGET?.trim().replace(/\/$/, "");

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  async rewrites() {
    if (!apiProxyTarget) {
      return [];
    }

    return [{ source: "/api/:path*", destination: `${apiProxyTarget}/:path*` }];
  },
};

export default nextConfig;
