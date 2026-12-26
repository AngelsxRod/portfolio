import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { analyticsId, portfolioUrl } from "@/lib/config";
import type { Service } from "@/lib/content-types";
import { localized } from "@/lib/localized";
import { legalPages } from "@/lib/routes";
import { whatsappUrl } from "@/lib/whatsapp";
import { AnalyticsSettings } from "./analytics-consent";
import { Logo } from "./brand";
import { ExternalLink } from "./cta";

const linkClass =
  "inline-flex min-h-11 items-center py-1.5 text-left leading-snug underline-offset-[5px] hover:underline";

function Column({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <h2 className="mb-2 font-body text-base font-semibold tracking-normal text-steel">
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
    <footer className="on-dark gut bg-ink py-[clamp(2rem,4vw,3.5rem)] text-base text-white">
      <div className="grid grid-cols-[1.2fr_1fr] gap-x-5 gap-y-8 sm:gap-x-8 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="flex items-center justify-between gap-3.5 max-lg:col-span-full lg:flex-col lg:items-start lg:justify-start">
          <Logo onDark />
          <p className="text-ash">{t("footer.location")}</p>
        </div>
        {services.length > 0 && (
          <Column title={t("footer.services")} className="max-lg:row-span-2">
            {services.map((service) => (
              <li key={service.id}>
                <Link href={`/servicios/${service.slug}`} className={linkClass}>
                  {localized(service, "title", locale)}
                </Link>
              </li>
            ))}
          </Column>
        )}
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
        <Column title={t("footer.legal")}>
          {legalPages.map(({ key, href }) => (
            <li key={key}>
              <Link href={href} className={linkClass}>
                {t(`nav.${key}`)}
              </Link>
            </li>
          ))}
          {analyticsId() && (
            <li>
              <AnalyticsSettings className={linkClass} />
            </li>
          )}
        </Column>
      </div>
    </footer>
  );
}
