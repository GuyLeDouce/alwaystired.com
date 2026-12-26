/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return { beforeFiles: ["/", "/collection", "/mission", "/donate", "/community", "/plans", "/links", "/story", "/profile", "/verify", "/wallet"].map(source => ({source,destination:"/studio/index.html"})), afterFiles: [], fallback: [] };
  },
  images: {
    remotePatterns: [
      {
        hostname: "ipfs.chlewigen.ch",
        protocol: "https",
      },
    ],
  },
  poweredByHeader: false,
};

export default nextConfig;

