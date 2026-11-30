/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.NEXT_PUBLIC_FOLIO_DEMO_ORIGIN?.startsWith('http://127.0.0.1:') && { devIndicators: false }),
  images: {
    unoptimized: true,
  },
  async headers() {
    return [{
      source: '/demo/cedar-clinic',
      headers: [{ key: 'Content-Security-Policy', value: "frame-ancestors 'self'" }],
    }, {
      source: '/c/:slug',
      headers: [
        { key: 'Cache-Control', value: 'private, no-store' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      ],
    }]
  },
  allowedDevOrigins: ['awaisnazir.tech'],
}

export default nextConfig
