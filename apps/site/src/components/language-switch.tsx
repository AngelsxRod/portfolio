"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { type Locale, routing } from "@/i18n/routing";

const names: Record<Locale, string> = { es: "Español", en: "English" };

/** Los slugs son iguales en los dos idiomas: se conserva la página. */
export function LanguageSwitch() {
  const t = useTranslations("common");
  const active = useLocale();
  const pathname = usePathname();
  return (
    <nav aria-label={t("language")}>
      <ul className="flex gap-5 text-[0.9375rem]">
        {routing.locales.map((locale) => (
          <li key={locale}>
            <Link
              href={pathname}
              locale={locale}
              lang={locale}
              aria-current={locale === active ? "true" : undefined}
              className="inline-flex min-h-11 items-center text-soft underline-offset-[5px] hover:underline aria-[current]:font-semibold aria-[current]:text-ink"
            >
              {names[locale]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
