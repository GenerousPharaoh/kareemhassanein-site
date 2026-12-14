import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  {
    // Report-only until booking and analytics providers are chosen.
    key: 'Content-Security-Policy-Report-Only',
    value: [
      "default-src 'self'",
      "img-src 'self' data:",
      "media-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "script-src 'self' 'unsafe-inline'",
      "font-src 'self'",
      "connect-src 'self'",
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  },
];

const nextConfig: NextConfig = {
  // A second local build beside the one a running server holds open: NEXT_DIST_DIR=.next-b
  distDir: process.env.NEXT_DIST_DIR || '.next',
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    const media = [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=2592000' }];
    return [
      { source: '/:path*', headers: securityHeaders },
      // Asset generators reuse filenames, so these files cannot be cached for good. A day in the browser,
      // then the cached copy is shown at once while a fresh one is fetched behind it. They used to be
      // re-checked with the server on every use, which made pictures and loops arrive late while scrolling.
      ...['/work-media/:path*', '/objects/hero/reels/:path*'].map(source => ({ source, headers: media })),
    ];
  },
  async redirects() {
    return [
      { source: '/contact', destination: '/book', permanent: true },
      { source: '/work/clinical-documentation', destination: '/work', permanent: true },
      // Older check links used a query; the check now has its own static page.
      { source: '/book', has: [{ type: 'query', key: 'topic', value: 'check' }], destination: '/book/check', permanent: true },
      { source: '/work/destination-wedding', destination: '/work/wedding', permanent: true },
      { source: '/work/wedding-website', destination: '/work/wedding', permanent: true },
      // The two sector pages were folded into the one Services page.
      { source: '/clinics', destination: '/services', permanent: false },
      { source: '/firms', destination: '/services', permanent: false },
    ];
  },
};

export default nextConfig;
