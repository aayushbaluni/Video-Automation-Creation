/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  
  // Image optimization
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.pexels.com',
      },
      {
        protocol: 'https',
        hostname: 'videos.pexels.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },

  // Optimize for faster HMR in development
  webpack: (config, { dev, isServer }) => {
    if (dev && !isServer) {
      // Use faster source maps in development
      config.devtool = 'eval-cheap-module-source-map';
    }
    return config;
  },

  // Experimental features for better performance
  experimental: {
    // Enable optimized package imports
    optimizePackageImports: ['lucide-react', 'phosphor-react'],
  },
};

module.exports = nextConfig;




