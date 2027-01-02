import { getStatus } from "@/lib/health";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const status = await getStatus();
    return Response.json(status, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json(
      { error: "Status checks failed" },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
