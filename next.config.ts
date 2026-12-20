import type { NextConfig } from "next";

const nextConfig: NextConfig = { devIndicators:false, experimental:{serverActions:{bodySizeLimit:"18mb"}} };

export default nextConfig;
