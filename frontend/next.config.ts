import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* Use frontend dir as Turbopack root to avoid multiple lockfiles warning */
  turbopack: process.env.NODE_ENV === 'development' ? { root: __dirname } : undefined,
  /* Proxy /api to backend in dev to avoid CORS and "Failed to fetch" */
  async rewrites() {
    const backend = process.env.NEXT_PUBLIC_API_BACKEND_URL || 'https://zeweux-backend.onrender.com';
    return [{ source: '/api/:path*', destination: `${backend}/api/:path*` }];
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
