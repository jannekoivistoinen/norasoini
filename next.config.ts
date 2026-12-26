import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin();

const config: NextConfig = {
  allowedDevOrigins: ["192.168.68.60"],
  trailingSlash: false,
  // The separate pricing page was removed (26.12.2026); prices are on the
  // services page, so old links and search results land there.
  async redirects() {
    return [
      { source: "/hinnasto", destination: "/palvelut", permanent: true },
      { source: "/en/pricing", destination: "/en/services", permanent: true },
    ];
  },
  reactStrictMode: true,
  turbopack: {
    root: __dirname,
  },
  experimental: {
    inlineCss: true,
  },
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60,
  },
};

export default withNextIntl(config);
