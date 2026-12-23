import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the social slides read their fonts and logos from assets/ by a name
  // built at run time, which the build can't trace on its own
  outputFileTracingIncludes: {
    "/social/**": ["./assets/**"],
  },
  images: {
    // product photos served from the supabase product-images bucket
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
