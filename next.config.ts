import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

export default function nextConfig(phase: string): NextConfig {
  return {
    reactStrictMode: true,
    // Keep dev server artifacts isolated from `.next` so `next build` never collides with a running `next dev`.
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
    eslint: {
      ignoreDuringBuilds: true,
    },
    typescript: {
      ignoreBuildErrors: false,
    },
    images: {
      remotePatterns: [
        {
          protocol: 'https',
          hostname: 'picsum.photos',
          port: '',
          pathname: '/**',
        },
      ],
    },
    ...(process.env.VERCEL ? {} : { output: 'standalone' }),
    transpilePackages: ['motion'],
    experimental: {
      optimizePackageImports: ['lucide-react', 'motion'],
    },
    async headers() {
      return [
        {
          source: '/(.*)',
          headers: [
            { key: 'X-Content-Type-Options', value: 'nosniff' },
            { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          ],
        },
        {
          source: '/pdf.worker.min.mjs',
          headers: [
            { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
            { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
          ],
        },
      ];
    },
    webpack: (config, { dev, isServer }) => {
      if (dev && process.env.DISABLE_HMR === 'true') {
        config.watchOptions = {
          ignored: /.*/,
        };
      }
      if (!isServer) {
        config.resolve.fallback = {
          ...config.resolve.fallback,
          fs: false,
          path: false,
          crypto: false,
          stream: false,
          os: false,
          module: false,
          canvas: false,
        };
      }
      config.resolve.alias = {
        ...config.resolve.alias,
        canvas: false,
      };
      return config;
    },
  };
}
