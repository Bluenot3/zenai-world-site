import { getZenWeeklyVisualCollection } from "../publication.server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const data = await getZenWeeklyVisualCollection({ filter: query.get("filter") || "all", page: Number(query.get("pages") || 1) });
  // The index only contains currently public issues and published sections.
  return Response.json(data, { status: data.available ? 200 : 503, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}
