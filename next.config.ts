import type { NextConfig } from "next"

const nextConfig: NextConfig = {
    typescript: {
        // Dangerously allow production builds to successfully complete 
        // even if your project has type errors.
        ignoreBuildErrors: true,
    },
    env: {
        HOST_URL: process.env.HOST_URL,
        CARTO_MAP_KEY: process.env.CARTO_MAP_KEY
    },
}

export default nextConfig
