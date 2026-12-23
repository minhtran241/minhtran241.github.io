import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          {
            key: 'Content-Security-Policy',
            value:
              "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
          },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
      {
        // The CV has contact details, so search engines should not list it.
        source: '/minh-tran-cv.pdf',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      },
    ];
  },
  // Addresses from the previous site that may still be linked elsewhere.
  async redirects() {
    return [
      {
        source: '/home/MinhTResume.pdf',
        destination: '/minh-tran-cv.pdf',
        permanent: true,
      },
      { source: '/projects', destination: '/#projects', permanent: true },
      ...['/blogs', '/blogs/:slug', '/github', '/uses'].map((source) => ({
        source,
        destination: '/',
        permanent: true,
      })),
    ];
  },
};

export default config;
