import { getSettingRaw } from "@/lib/settings";

// The caller's photo, set in Mission Control. The address carries a version
// (?v=…) that changes with the photo, so it can be cached for good.
export async function GET() {
  const raw = await getSettingRaw("callerPhoto");
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(raw);
  if (!m) return new Response(null, { status: 404 });
  return new Response(Buffer.from(m[2], "base64"), {
    headers: { "Content-Type": m[1], "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
