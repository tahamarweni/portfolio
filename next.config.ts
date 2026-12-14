import type { NextConfig } from 'next'

// In dev, rebuild the content layer (content/ -> .velite/) on every save.
// `next dev` no longer exposes 'dev' in argv (Next 16), so key off NODE_ENV.
// Production builds run `velite build` first (see package.json) to avoid a race.
if (process.env.NODE_ENV === 'development' && !process.env.VELITE_STARTED) {
  process.env.VELITE_STARTED = '1'
  import('velite').then((m) => m.build({ watch: true, clean: false }))
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  turbopack: {
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' },
    },
  },
  images: { remotePatterns: [{ protocol: 'https', hostname: '*.amazonaws.com' }] },
}

export default nextConfig
