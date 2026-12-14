import { suggest } from "@/lib/server/dictionary";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q") ?? "";
  if (q.trim().length < 1 || q.length > 80) return Response.json({ words: [] });
  const words = await suggest(q);
  return Response.json({ words }, { headers: { "Cache-Control": "public, max-age=3600" } });
}
