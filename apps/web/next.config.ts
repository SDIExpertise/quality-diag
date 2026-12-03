import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  transpilePackages: ['@qualitydiag/ui'],
  output: 'standalone',
}

export default nextConfig
