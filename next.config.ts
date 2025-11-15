/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizeCss: false,   // disable LightningCSS fully
  },
  webpack: (config: any) => {
    return config;        // force Webpack usage, not Turbopack
  },
} satisfies import('next').NextConfig;

export default nextConfig;
