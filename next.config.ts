import type { NextConfig } from "next";

// 'unsafe-inline': Next's inline bootstrap, the theme script and inlined CSS; a per-request nonce would make every page dynamic.
const dev = process.env.NODE_ENV !== "production";
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "") ?? "";
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://checkout.razorpay.com https://va.vercel-scripts.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${supabase} ${supabase.replace(/^https/, "wss")} https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://*.razorpay.com${dev ? " ws:" : ""}`,
  "frame-src https://*.razorpay.com https://cal.com https://app.cal.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https:",
  "frame-ancestors 'none'",
].join("; ");

const SECURITY_HEADERS = Object.entries({
  "Content-Security-Policy": CSP,
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), usb=()",
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
}).map(([key, value]) => ({ key, value }));

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"], remotePatterns: [{ protocol: "https", hostname: "images.pexels.com" }] },
  // inlineCss: no render-blocking stylesheet request (Tailwind output is small).
  experimental: {
    optimizePackageImports: ["lucide-react"],
    inlineCss: true,
    serverActions: { bodySizeLimit: "25mb" }, // admin media uploads (bucket caps each file at 10 MB)
  },
  // The four placeholder case studies were removed; send old links (and search results) to the work page.
  async redirects() {
    return ["case-1", "case-2", "case-3", "case-4"].map((slug) => ({ source: `/work/${slug}`, destination: "/work", permanent: true }));
  },
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      {
        source: "/media/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
