// Live numbers for the public casting page, read server-side from a read-only link to one
// sanitised file (counts and shortened handles only) that the API container refreshes every 20s.
export const dynamic = "force-dynamic"
const SOURCE = "https://189e3487e64c5c71c8bdae14f475f075.r2.cloudflarestorage.com/thumbnails-prod/live/truth-dare-29nov.json?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=07efeb011931f21a93da3928b1a6d2cd%2F20261128%2Fauto%2Fs3%2Faws4_request&X-Amz-Date=20261128T153609Z&X-Amz-Expires=604800&X-Amz-SignedHeaders=host&X-Amz-Signature=610daca2289903b1325c3427a00cea6ef7d1454269398eac96bd92cbf30033ba"

export async function GET() {
  try {
    const r = await fetch(SOURCE, { cache: "no-store" })
    if (!r.ok) return Response.json({ error: "unavailable" }, { status: 503 })
    return new Response(await r.text(), { headers: { "content-type": "application/json", "cache-control": "no-store" } })
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503 })
  }
}
