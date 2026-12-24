import { ImageResponse } from "next/og";
import { apiUrl } from "@/lib/admin-session";
import { BRAND_COLORS, markSvg } from "@/lib/os/brand";
import { ogFonts } from "@/lib/os/og-fonts";
import { projectHost } from "@/lib/os/projects";
import { getPublicProject } from "@/lib/public-projects";
import { excerpt } from "@/lib/seo";

export const alt = "angel.os · portafolio.kaled.dev";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const { ink, bone, lime, orange } = BRAND_COLORS;
const mark = `data:image/svg+xml;utf8,${encodeURIComponent(markSvg())}`;

/**
 * Captura principal como URL `data:`. Satori solo lee PNG y JPEG: con otro
 * formato, o si la API no responde, la imagen se dibuja sin captura.
 */
async function screenshot(mediaId: string | undefined) {
  if (!mediaId) return null;
  try {
    const response = await fetch(`${apiUrl()}/projects/media/${mediaId}`, {
      cache: "no-store",
    });
    const type = response.headers.get("content-type") ?? "";
    if (!response.ok || !/^image\/(png|jpeg)$/.test(type)) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    return `data:${type};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Vista previa de un proyecto: su título y su captura en una ventana. */
export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getPublicProject(slug);
  const featured =
    project.media.find((image) => image.id === project.featuredMediaId) ??
    project.media[0];
  const [fonts, image] = await Promise.all([
    ogFonts(),
    screenshot(featured?.id),
  ]);
  const host = projectHost(project.demoUrl);
  const title = excerpt(project.title, 48);
  // Syne es ancha (~0,9 em por letra): con captura, el título se reduce.
  const titleSize = image
    ? title.length > 18
      ? 44
      : 56
    : title.length > 26
      ? 60
      : 84;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: ink,
        color: bone,
        fontFamily: "Mono",
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          gap: 56,
          padding: "0 64px 0 72px",
        }}
      >
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            gap: 26,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <img src={mark} width={56} height={56} alt="" />
            <div
              style={{ fontFamily: "Syne", fontSize: 34, letterSpacing: -1 }}
            >
              angel.os
            </div>
          </div>
          <div
            style={{
              fontFamily: "Syne",
              fontSize: titleSize,
              lineHeight: 0.95,
              letterSpacing: -2.5,
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: 24, lineHeight: 1.45, color: "#c9c6bf" }}>
            {excerpt(project.summary, image ? 100 : 150)}
          </div>
          <div style={{ fontSize: 24, color: orange }}>
            portafolio.kaled.dev
          </div>
        </div>
        {image && (
          <div
            style={{
              width: 480,
              display: "flex",
              flexDirection: "column",
              border: `2px solid ${bone}`,
              borderRadius: 8,
              overflow: "hidden",
              boxShadow: `10px 10px 0 ${lime}`,
            }}
          >
            <div
              style={{
                height: 44,
                display: "flex",
                alignItems: "center",
                padding: "0 16px",
                background: bone,
                color: ink,
                fontSize: 20,
              }}
            >
              {host ?? project.slug}
            </div>
            <img
              src={image}
              width={476}
              height={298}
              alt=""
              style={{ objectFit: "cover", objectPosition: "left top" }}
            />
          </div>
        )}
      </div>
      <div style={{ height: 28, background: lime, display: "flex" }} />
    </div>,
    { ...size, fonts },
  );
}
