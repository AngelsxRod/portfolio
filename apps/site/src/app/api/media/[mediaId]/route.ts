import sharp from "sharp";
import { apiUrl } from "@/lib/config";
import { mediaWidth } from "@/lib/media-width";

/**
 * Captura publicada, reducida a WebP. No se guarda en ninguna caché: si la
 * imagen se retira en el panel, deja de verse en la siguiente visita.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ mediaId: string }> },
) {
  const { mediaId } = await context.params;
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      mediaId,
    )
  )
    return new Response(null, { status: 400 });
  try {
    const response = await fetch(`${apiUrl()}/projects/media/${mediaId}`, {
      cache: "no-store",
    });
    if (!response.ok)
      return new Response(null, {
        status: response.status,
        headers: { "Cache-Control": "no-store" },
      });
    const width =
      Number(new URL(request.url).searchParams.get("w")) || Infinity;
    const image = await sharp(await response.arrayBuffer())
      .resize({ width: mediaWidth(width), withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
    return new Response(new Uint8Array(image), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
