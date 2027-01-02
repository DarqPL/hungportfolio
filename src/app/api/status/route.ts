import { after } from "next/server";
import { getStatus } from "@/lib/health";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const force = searchParams.get("refresh") === "1";
    const result = await getStatus({
      force,
      onStale: (refresh) => after(refresh),
    });

    return Response.json(result.data, {
      headers: {
        "Cache-Control": "no-store",
        "X-Status-Cache": result.cache,
        "X-Status-Cache-Driver": result.driver,
        "X-Status-Age": String(Math.max(0, Math.round(result.ageMs / 1000))),
      },
    });
  } catch {
    return Response.json(
      { error: "Status checks failed" },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
