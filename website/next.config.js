/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // serv00: build autonome (Node + Passenger), pas de sharp sur FreeBSD
  output: 'standalone',
  images: { unoptimized: true },
  // Removed tools: old addresses go to the tools list
  // Video downloader (2026-12-04), AI Visibility Checker (2026-12-05)
  async redirects() {
    return [
      { source: '/tools/video-downloader', destination: '/tools', permanent: true },
      { source: '/tools/ai-visibility-checker', destination: '/tools', permanent: true },
    ];
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
  },
}

module.exports = nextConfig
