import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Separator } from "@repo/ui/components/separator";
import { Link } from "@/i18n/navigation";
import { analyticsId, portfolioUrl } from "@/lib/config";
import type { Service } from "@/lib/content-types";
import { localized } from "@/lib/localized";
import { legalPages, sections } from "@/lib/routes";
import { whatsappUrl } from "@/lib/whatsapp";
import { AnalyticsSettings } from "./analytics-consent";
import { Logo } from "./brand";
import { ExternalLink } from "./cta";
import { LanguageSwitch } from "./language-switch";

const linkClass =
  "inline-flex min-h-9 items-center underline-offset-[5px] hover:underline";

const legalClass =
  "inline-flex min-h-11 items-center underline-offset-[5px] hover:underline";

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-2 font-body text-base font-semibold tracking-normal text-soft">
        {title}
      </h2>
      <ul>{children}</ul>
    </div>
  );
}

export function SiteFooter({ services }: { services: Service[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const whatsapp = whatsappUrl(
    process.env.WHATSAPP_NUMBER,
    t("whatsapp.general"),
  );
  return (
    <footer className="wrap pt-14 pb-8 text-base">
      <div className="grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="flex flex-col items-start gap-3.5">
          <Logo />
          <p className="text-soft">{t("footer.location")}</p>
        </div>
        {services.length > 0 && (
          <Column title={t("footer.services")}>
            {services.map((service) => (
              <li key={service.id}>
                <Link href={`/servicios/${service.slug}`} className={linkClass}>
                  {localized(service, "title", locale)}
                </Link>
              </li>
            ))}
          </Column>
        )}
        <Column title={t("footer.site")}>
          {sections.map(({ key, href }) => (
            <li key={key}>
              <Link href={href} className={linkClass}>
                {t(`nav.${key}`)}
              </Link>
            </li>
          ))}
        </Column>
        <Column title={t("footer.contact")}>
          <li>
            <Link href="/contacto" className={linkClass}>
              {t("common.quote")}
            </Link>
          </li>
          {whatsapp && (
            <li>
              <ExternalLink href={whatsapp} className={linkClass}>
                WhatsApp
              </ExternalLink>
            </li>
          )}
          <li>
            <ExternalLink href={portfolioUrl()} className={linkClass}>
              {t("footer.portfolio")}
            </ExternalLink>
          </li>
        </Column>
      </div>
      <Separator className="mt-10 bg-line" />
      <div className="flex flex-wrap items-center justify-between gap-x-8 pt-3">
        <LanguageSwitch />
        <nav aria-label={t("footer.legal")}>
          <ul className="flex flex-wrap gap-x-5 text-[0.9375rem] text-soft">
            {legalPages.map(({ key, href }) => (
              <li key={key}>
                <Link href={href} className={legalClass}>
                  {t(`nav.${key}`)}
                </Link>
              </li>
            ))}
            {analyticsId() && (
              <li>
                <AnalyticsSettings className={legalClass} />
              </li>
            )}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
