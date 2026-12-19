const { PRODUCT_IMAGE_HOSTS } = require('./src/lib/productImages.cjs');
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Bundle the ESM parser for serverless runtimes that disable require(ESM).
  experimental: { esmExternals: 'loose' },
  transpilePackages: [
    'sanitize-html', 'htmlparser2', 'domelementtype', 'domhandler',
    'domutils', 'dom-serializer', 'entities',
  ],
  pageExtensions: ['js', 'jsx', 'ts', 'tsx'],
  
  // Image Optimization
  images: {
    remotePatterns: PRODUCT_IMAGE_HOSTS.map(hostname => ({ protocol: 'https', hostname })),
    formats: ['image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 86400,
  },
  
  // Compression
  compress: true,
  
  // Performance optimizations
  swcMinify: true,
  
  async rewrites() {
    return [{ source: '/sitemap.xml', destination: '/api/sitemap' }];
  },

  // Headers for security and performance
  async headers() {
    return [
      {
        source: '/:lang(en|es)?/:page(my-account|checkout|order-tracking|maintenance)',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      },
      {
        source: '/:lang(en|es)?/shop/:page(cart|checkout|whistlist|product-default)',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      },
      {
        source: '/:all*(svg|jpg|jpeg|png|webp|avif|gif)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/assets/css/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/assets/js/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
  
}

module.exports = nextConfig
