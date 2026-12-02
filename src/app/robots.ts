import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/googleba2ea4b4ba4b1698.html",
          "/products",
          "/category",
          "/services",
          "/corporate",
          "/rate-card",
          "/same-day-delivery",
          "/about",
          "/faq",
          "/shipping",
          "/terms",
          "/privacy",
          "/testimonials",
          "/contact",
        ],
        disallow: [
          "/admin",
          "/api",
          "/account",
          "/cart",
          "/checkout",
          "/login",
          "/signup",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
