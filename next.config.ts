import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    const coHeaders = [
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
    ];
    return [
      { source: "/video-tools/:path*", headers: coHeaders },
      { source: "/ffmpeg/:path*", headers: coHeaders },
      { source: "/_next/:path*", headers: coHeaders },
    ];
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  turbopack: {},
  webpack: (config, { dev, isServer }) => {
    if (isServer) {
      config.externals = [...(config.externals || []), '@ffmpeg/ffmpeg', '@ffmpeg/util'];
    }
    if (dev) {
      config.watchOptions = {
        ...config.watchOptions,
        ignored: ["**/evaluation/**", "**/.git/**", "**/node_modules/**"],
      };
    }
    return config;
  },
};

export default nextConfig;
