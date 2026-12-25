const isDev = process.env.NODE_ENV === 'development'

// 'unsafe-inline' is needed because the pages are pre-built: nonces would force every page to render on each visit.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob:",
  "media-src 'self'",
  `connect-src 'self'${isDev ? ' ws:' : ''}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ')

// These files keep their names, so they are kept for 7 days and then checked again in the background.
const files = { key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: { formats: ['image/avif', 'image/webp'], qualities: [75], minimumCacheTTL: 2678400 },
  async headers() {
    return [
      ...['/images/:path*', '/films/:path*', '/workflows/:path*', '/:file(icon.svg|apple-icon.png|icon-light-32x32.png|icon-dark-32x32.png)'].map((source) => ({ source, headers: [files] })),
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        ],
      },
    ]
  },
}

export default nextConfig
