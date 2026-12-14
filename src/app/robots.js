import { getSiteUrl } from "@/utils/seoUrls";

export default function robots() {
  const baseUrl = getSiteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/profile",
        "/cart",
        "/checkout",
        "/confirmation",
        "/order/",
        "/dashboard",
        "/verify/",
        "/login",
        "/register",
        "/forgot-password",
        "/resend-verification",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
