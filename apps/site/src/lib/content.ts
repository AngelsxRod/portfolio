import "server-only";
import { cache } from "react";
import { apiUrl } from "./config";
import { type Case, findBySlug, type Service } from "./content-types";

/** Un panel personal no llega a cien servicios ni a cien casos. */
const query = "?page=1&pageSize=100";

async function list<T>(path: string): Promise<T[]> {
  // Sin caché: al retirar un contenido desaparece del sitio en el acto.
  const response = await fetch(`${apiUrl()}${path}${query}`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`${path} respondió ${response.status}`);
  return ((await response.json()) as { items: T[] }).items;
}

export const getServices = cache(() => list<Service>("/services"));
export const getCases = cache(() => list<Case>("/projects/showcase"));

export const getService = async (slug: string) =>
  findBySlug(await getServices(), slug);
export const getCase = async (slug: string) =>
  findBySlug(await getCases(), slug);

/** Para contenido accesorio: si la API falla, la página sigue sin él. */
export async function optional<T>(load: Promise<T[]>): Promise<T[]> {
  try {
    return await load;
  } catch (error) {
    console.error(error);
    return [];
  }
}
