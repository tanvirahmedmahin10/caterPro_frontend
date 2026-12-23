import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  async rewrites() {
    const origin = process.env.BACKEND_ORIGIN?.trim()
    if (!origin) return []

    const backend = URL.parse(origin)
    if (!backend || !["http:", "https:"].includes(backend.protocol) ||
        (origin !== backend.origin && origin !== `${backend.origin}/`)) {
      throw new Error("BACKEND_ORIGIN must be an HTTP(S) origin without a path")
    }
    const publicApi = URL.parse(process.env.NEXT_PUBLIC_API_URL ?? "")
    if (publicApi?.origin === backend.origin) {
      throw new Error("With BACKEND_ORIGIN set, NEXT_PUBLIC_API_URL must use the frontend origin")
    }

    return [{ source: "/api/:path*", destination: `${backend.origin}/api/:path*` }]
  },
}

export default nextConfig
