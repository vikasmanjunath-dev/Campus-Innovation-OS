import { renderOg, OG_SIZE } from "@/lib/og";
import { AUDIENCE_META, DEFAULT_AUDIENCE } from "@/lib/scene/score";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name}: ${AUDIENCE_META[DEFAULT_AUDIENCE].h1}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OgImage() {
  return renderOg(DEFAULT_AUDIENCE);
}
