import type { NextConfig } from 'next';

// Optional comma-separated extra origins, used only for preview proxies and
// local tunnels. Leave empty on Vercel: the production origin matches itself.
const extraOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
  poweredByHeader: false,
  ...(extraOrigins.length
    ? {
        allowedDevOrigins: extraOrigins,
        experimental: {
          serverActions: { allowedOrigins: extraOrigins },
        },
      }
    : {}),
};

export default nextConfig;
