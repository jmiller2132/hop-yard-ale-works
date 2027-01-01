import type { NextConfig } from "next";

// With trailingSlash: true, Next redirects "/about-us" → "/about-us/" before
// these rules run, so each legacy source only needs its slash form, and every
// destination must end in "/" to avoid a second hop.
const LEGACY_REDIRECTS: [source: string, destination: string][] = [
  // SEO — beer/wine menu consolidation
  ["/appleton-beer-menu/", "/appleton-drinks-menu/"],
  ["/appleton-wine-menu/", "/appleton-drinks-menu/#wine"],
  ["/the-falls-beer-menu/", "/the-falls-drinks-menu/"],
  ["/the-falls-wine-menu/", "/the-falls-drinks-menu/#wine"],
  // Slug changes (WordPress slugs → new site slugs)
  ["/about-us/", "/about/"],
  ["/contact-us/", "/contact/"],
  ["/apply-now/", "/apply/"],
  // Old WordPress redirect chains — collapse to final destination
  ["/beer-menu-appleton/", "/appleton-drinks-menu/"],
  ["/beer-menu-menomonee-falls/", "/the-falls-drinks-menu/"],
  // Order Online standalone page → home
  ["/order-online/", "/"],
  ["/order-online-the-falls/", "/the-falls/"],
  // Old WooCommerce pages (the shop had no products)
  ["/shop/", "/"],
  ["/cart/", "/"],
  ["/checkout/", "/"],
  ["/my-account/", "/"],
];

const BASE_SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

// Everything except the studio may only be framed by this site.
const SITE_SECURITY_HEADERS = [
  ...BASE_SECURITY_HEADERS,
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
];

// The studio is also embedded by the Sanity Dashboard (sanity.io), so it must be
// frameable from there. X-Frame-Options can't express that, so it is omitted here and
// frame-ancestors does the job.
const STUDIO_SECURITY_HEADERS = [
  ...BASE_SECURITY_HEADERS,
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'self' https://sanity.io https://*.sanity.io",
  },
];

const nextConfig: NextConfig = {
  trailingSlash: true,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
    ],
  },

  async redirects() {
    return LEGACY_REDIRECTS.map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }));
  },

  async headers() {
    return [
      {
        source: "/:path((?!studio(?:/|$)).*)",
        headers: SITE_SECURITY_HEADERS,
      },
      {
        // Disallow indexing of studio
        source: "/studio/:path*",
        headers: [...STUDIO_SECURITY_HEADERS, { key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        // The game is embedded by /pour (itself noindex); keep the raw file out of search.
        source: "/tap-rush.html",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
