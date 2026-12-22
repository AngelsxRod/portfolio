import "server-only";
import type { NextRequest } from "next/server";
import { adminExperienceApi } from "@/lib/admin-api";
import {
  changeResourcePublication,
  saveResource,
} from "@/lib/resource-mutation";

export function saveExperience(request: NextRequest, id?: string) {
  return saveResource(
    adminExperienceApi,
    "No se pudo guardar la experiencia. Inténtalo de nuevo.",
    request,
    id,
  );
}

export function changeExperiencePublication(request: NextRequest, id: string) {
  return changeResourcePublication(adminExperienceApi, request, id);
}
