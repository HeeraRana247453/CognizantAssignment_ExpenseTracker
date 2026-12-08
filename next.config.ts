import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Keep the JSON "database" out of the bundler's file tracing/watching.
  outputFileTracingExcludes: { "*": ["./data/**"] },
};

export default nextConfig;
