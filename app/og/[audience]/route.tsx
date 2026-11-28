import { parseAudience, AUDIENCES } from "@/lib/scene/score";
import { renderOg } from "@/lib/og";

export function generateStaticParams() {
  return AUDIENCES.map((audience) => ({ audience }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ audience: string }> }) {
  const a = parseAudience((await params).audience);
  if (!a) return new Response("Not found", { status: 404 });
  return renderOg(a);
}
