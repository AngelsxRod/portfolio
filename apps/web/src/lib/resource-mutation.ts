import "server-only";
import { NextRequest } from "next/server";
import { webOrigin } from "@/lib/admin-session";

type ResourceApi = (path: string, init?: RequestInit) => Promise<Response>;

const headers = { "Cache-Control": "no-store" };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function rejectOrigin(request: NextRequest) {
  return request.headers.get("origin") === webOrigin()
    ? null
    : Response.json(
        { message: "Origen no permitido." },
        { status: 403, headers },
      );
}

async function forward(
  api: ResourceApi,
  path: string,
  init: RequestInit,
  failure: string,
) {
  try {
    const response = await api(path, init);
    if (response.status >= 500) throw new Error("API unavailable");
    return Response.json(await response.json(), {
      status: response.status,
      headers,
    });
  } catch {
    return Response.json({ message: failure }, { status: 502, headers });
  }
}

/** Crea (`POST`) o reemplaza (`PUT`) un registro del panel a través de la API. */
export async function saveResource(
  api: ResourceApi,
  failure: string,
  request: NextRequest,
  id?: string,
) {
  const denied = rejectOrigin(request);
  if (denied) return denied;
  if (id && !uuid.test(id)) {
    return Response.json(
      { message: "Identificador inválido." },
      { status: 400, headers },
    );
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json(
      { message: "Se esperaba JSON." },
      { status: 415, headers },
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { message: "La solicitud no es válida." },
      { status: 400, headers },
    );
  }
  return forward(
    api,
    id ? `/${id}` : "",
    { method: id ? "PUT" : "POST", body: JSON.stringify(body) },
    failure,
  );
}

/** Publica, retira o descarta los cambios pendientes de un registro. */
export async function changeResourcePublication(
  api: ResourceApi,
  request: NextRequest,
  id: string,
) {
  const denied = rejectOrigin(request);
  if (denied) return denied;
  if (!uuid.test(id)) {
    return Response.json(
      { message: "Identificador inválido." },
      { status: 400, headers },
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { message: "La solicitud no es válida." },
      { status: 400, headers },
    );
  }
  const record =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  const action = record?.action;
  if (
    !record ||
    Object.keys(record).length !== 1 ||
    (action !== "publish" && action !== "unpublish" && action !== "discard")
  ) {
    return Response.json(
      { message: "Acción no válida." },
      { status: 400, headers },
    );
  }
  return forward(
    api,
    `/${id}/${action}`,
    { method: "POST" },
    "No se pudo cambiar la publicación. Inténtalo de nuevo.",
  );
}
