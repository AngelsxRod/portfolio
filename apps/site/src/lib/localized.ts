import type { Locale } from "@/i18n/routing";

type Suffix = "Es" | "En";
const suffixes: Record<Locale, Suffix> = { es: "Es", en: "En" };

/**
 * Lee `titleEs` o `titleEn` según el idioma. Publicar exige los dos, así que
 * el español solo cubre un valor vacío inesperado.
 */
export function localized<
  K extends string,
  T extends Record<`${K}Es` | `${K}En`, unknown>,
>(record: T, key: K, locale: string): NonNullable<T[`${K}Es`]> {
  const suffix = suffixes[locale as Locale] ?? "Es";
  return (record[`${key}${suffix}`] ?? record[`${key}Es`]) as NonNullable<
    T[`${K}Es`]
  >;
}
