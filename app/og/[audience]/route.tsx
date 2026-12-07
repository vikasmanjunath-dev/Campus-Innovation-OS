import { parseAudience, AUDIENCES } from "@/lib/scene/score";
import { renderOg } from "@/lib/og";

export function generateStaticParams() {
  return AUDIENCES.map((audience) => ({ audience }));
}

export function GET(_req: Request, { params }: { params: { audience: string } }) {
  const a = parseAudience(params.audience);
  if (!a) return new Response("Not found", { status: 404 });
  return renderOg(a);
}
