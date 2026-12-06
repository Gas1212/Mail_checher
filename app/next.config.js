/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // serv00: build autonome (Node + Passenger), pas de sharp sur FreeBSD
  output: 'standalone',
  images: { unoptimized: true },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
  },
  // Disable static optimization for auth routes
  // Legal pages live on the marketing site only, so there is a single version
  async redirects() {
    return ['terms', 'privacy', 'refund', 'pricing'].map((page) => ({
      source: `/${page}`,
      destination: `https://sugesto.xyz/${page}`,
      permanent: false,
    }));
  },
  experimental: {
    missingSuspenseWithCSRBailout: false,
  },
}

module.exports = nextConfig
