/** @type {import('next').NextConfig} */
const nextVersion = require('next/package.json').version;
const majorVersion = Number(nextVersion.split('.')[0]);

const baseConfig = {
  transpilePackages: ['@mui/icons-material'],
  eslint: {
    ignoreDuringBuilds: true,
  },
};

const nextConfig =
  majorVersion >= 15
    ? {
        ...baseConfig,
        serverExternalPackages: ['sharp', 'node-fetch', 'form-data'],
      }
    : {
        ...baseConfig,
        experimental: {
          serverComponentsExternalPackages: ['sharp', 'node-fetch', 'form-data'],
        },
      };

module.exports = nextConfig;

// 本地 next dev 里让 getCloudflareContext() 拿到 wrangler.jsonc 的绑定（Images 等）
if (process.env.NODE_ENV === 'development') {
  import('@opennextjs/cloudflare').then((m) => m.initOpenNextCloudflareForDev());
}
