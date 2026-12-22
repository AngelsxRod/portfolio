import "server-only";
import type { NextRequest } from "next/server";
import { adminServicesApi } from "@/lib/admin-api";
import {
  changeResourcePublication,
  saveResource,
} from "@/lib/resource-mutation";

export function saveService(request: NextRequest, id?: string) {
  return saveResource(
    adminServicesApi,
    "No se pudo guardar el servicio. Inténtalo de nuevo.",
    request,
    id,
  );
}

export function changeServicePublication(request: NextRequest, id: string) {
  return changeResourcePublication(adminServicesApi, request, id);
}
