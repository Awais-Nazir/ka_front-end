/** @type {import('next').NextConfig} */
const nextConfig = {
  logging: { incomingRequests: { ignore: [/\/api\/auth\/google\/callback/] } },
  ...(process.env.NEXT_PUBLIC_FOLIO_DEMO_ORIGIN?.startsWith('http://127.0.0.1:') && { devIndicators: false }),
  images: {
    unoptimized: true,
  },
  async redirects() {
    const publicHost = 'folio.awaisnazir.tech'
    const appHost = 'app.saswares.com'
    return [
      ...['/auth/:path*', '/dashboard/:path*', '/onboarding/:path*'].map(source => ({
        source,
        has: [{ type: 'host', value: publicHost.replaceAll('.', '[.]') }],
        destination: `https://${appHost}${source}`,
        permanent: false,
      })),

    ]
  },
  async headers() {
    return [...['/auth/:path*', '/dashboard/settings/security'].map(source=>({source,headers:[{key:'Cache-Control',value:'private, no-store'},{key:'Referrer-Policy',value:'same-origin'},{key:'X-Robots-Tag',value:'noindex, nofollow'}]})),{source:'/sw.js',headers:[{key:'Cache-Control',value:'no-cache, no-store, must-revalidate'},{key:'Service-Worker-Allowed',value:'/'}]}, {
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
  allowedDevOrigins: ['127.0.0.1', 'localhost', 'awaisnazir.tech'],
}

export default nextConfig
