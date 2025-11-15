/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizeCss: false,   // disable LightningCSS fully
  },
  webpack: (config: any) => {
    return config;        // force Webpack usage, not Turbopack
  },
  // Uncomment the following lines if you want static export
  // output: 'export',
  // trailingSlash: true,
  // images: {
  //   unoptimized: true
  // }
} satisfies import('next').NextConfig;

export default nextConfig;
