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
  // The in-browser AI tools run faster on several CPU cores, which browsers allow only on
  // cross-origin isolated pages. "credentialless" keeps CDN scripts and models working.
  async headers() {
    const isolated = [
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
      { key: 'Cross-Origin-Embedder-Policy', value: 'credentialless' },
    ];
    return [
      { source: '/tools/background-remover', headers: isolated },
      { source: '/tools/object-remover', headers: isolated },
    ];
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
  },
}

module.exports = nextConfig
