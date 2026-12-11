/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: "/:path*",
        destination: "https://veriftools.io/",
        permanent: true,
      },
    ]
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
        protocol: "https",
        hostname: "api.veriftools.fans",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "veriftools.fans",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "veriftools.ch",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "backend.com.de",
        pathname: "/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },
  // Performance optimizations
  compress: true,
  poweredByHeader: false,
  // Generate static params for better performance
  generateEtags: true,
}

export default nextConfig
