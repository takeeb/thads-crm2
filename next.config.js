/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: { 
    unoptimized: true,
    domains: [],
    remotePatterns: []
  },
  // Clean configuration for Vercel compatibility
  trailingSlash: false,
  swcMinify: true,
};

module.exports = nextConfig;
