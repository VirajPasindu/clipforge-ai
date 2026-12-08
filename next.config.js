/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Video files are never routed through Next.js image/asset optimization —
  // they go straight to object storage via signed URLs.
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb", // uploads never go through server actions/API routes directly
    },
  },
};

module.exports = nextConfig;
