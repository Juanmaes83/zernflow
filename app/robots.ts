import type { MetadataRoute } from "next";

/* Restaurant Studio · aplicación privada del restaurante: no se indexa. */
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", disallow: "/" }] };
}
