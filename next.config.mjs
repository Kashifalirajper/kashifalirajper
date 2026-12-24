/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true, poweredByHeader: false,
  // Stops `next dev` writing an AGENTS.md into the repo.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Screenshots change rarely: serve from cache for a day, refresh in the background.
  // Not for /world or /toys: an old model with new code breaks the scene, so those are revalidated (a small 304 when unchanged).
  headers: async () => [
    { source: "/:path*", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, { key: "X-Frame-Options", value: "SAMEORIGIN" }] },
    { source: "/products/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
  ],
};

export default nextConfig;
