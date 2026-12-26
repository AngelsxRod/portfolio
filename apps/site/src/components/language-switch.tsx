"use client";

import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { type Locale, routing } from "@/i18n/routing";

const names: Record<Locale, string> = { es: "Español", en: "English" };

/** Enlace al otro idioma. Los slugs son iguales: se conserva la página. */
export function LanguageSwitch({
  className,
  full = false,
}: {
  className?: string;
  /** Muestra el nombre del idioma en vez de su abreviatura. */
  full?: boolean;
}) {
  const active = useLocale();
  const pathname = usePathname();
  return routing.locales
    .filter((locale) => locale !== active)
    .map((locale) => (
      <Link
        key={locale}
        href={pathname}
        locale={locale}
        lang={locale}
        className={className}
      >
        {full ? (
          names[locale]
        ) : (
          <>
            <span aria-hidden="true">{locale.toUpperCase()}</span>
            <span className="sr-only">{names[locale]}</span>
          </>
        )}
      </Link>
    ));
}
