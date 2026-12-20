import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // jsPDF is loaded from node_modules at runtime instead of being bundled.
  serverExternalPackages: ["jspdf"],
  // Keep the JSON "database" out of the bundler's file tracing/watching.
  outputFileTracingExcludes: { "*": ["./data/**"] },
};

export default nextConfig;
