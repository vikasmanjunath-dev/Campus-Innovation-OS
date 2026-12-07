import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: "Campus OS",
    description: "Verified student innovation.",
    start_url: "/",
    display: "standalone",
    background_color: "#FBFBFD",
    theme_color: "#FBFBFD",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
