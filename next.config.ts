/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizeCss: false,   // disable LightningCSS
    turbo: {
      rules: {},          // disable Turbopack CSS rules
    }
  }
};

module.exports = nextConfig;
