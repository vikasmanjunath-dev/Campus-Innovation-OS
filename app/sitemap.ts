import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/for/student", "/for/teacher", "/for/recruiter", "/login", "/signup", "/privacy", "/terms", "/architecture"].map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "monthly", priority: p === "/" ? 1 : 0.5 }));
}
