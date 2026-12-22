import sharp from "sharp";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/config", () => ({ apiUrl: () => "http://api.test" }));

import { GET } from "./route";

const id = "492a144d-ddca-43ec-9492-61cd97f660f3";
const get = (query = "", mediaId = id) =>
  GET(new Request(`http://site.test/api/media/${mediaId}${query}`), {
    params: Promise.resolve({ mediaId }),
  });

describe("GET /api/media/:id", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("entrega la captura en WebP, al ancho pedido y sin caché", async () => {
    const png = await sharp({
      create: { width: 2000, height: 1000, channels: 3, background: "#2f55ff" },
    })
      .png()
      .toBuffer();
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(new Uint8Array(png), {
            headers: { "content-type": "image/png" },
          }),
      ),
    );
    const width = async (query?: string) => {
      const response = await get(query);
      expect(response.headers.get("content-type")).toBe("image/webp");
      expect(response.headers.get("cache-control")).toBe("no-store");
      return (await sharp(await response.arrayBuffer()).metadata()).width;
    };
    expect(await width("?w=480")).toBe(480);
    expect(await width("?w=500")).toBe(750);
    expect(await width("?w=99999")).toBe(1440);
    expect(await width("?w=abc")).toBe(1440);
    expect(await width()).toBe(1440);
  });

  it("deja de entregar una imagen retirada", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 404 })),
    );
    expect((await get("?w=480")).status).toBe(404);
    expect((await get("", "no-es-un-id")).status).toBe(400);
  });
});
