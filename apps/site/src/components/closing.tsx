import { useTranslations } from "next-intl";
import { whatsappUrl } from "@/lib/whatsapp";
import { CtaLink, ctaClass, ExternalLink } from "./cta";
import { Scene } from "./scene";

/** Llamada final. Con un servicio, prepara el formulario y el mensaje. */
export function Closing({
  title,
  service,
}: {
  title?: string;
  service?: { slug: string; title: string };
}) {
  const t = useTranslations();
  const whatsapp = whatsappUrl(
    process.env.WHATSAPP_NUMBER,
    service
      ? t("whatsapp.service", { service: service.title })
      : t("whatsapp.general"),
  );
  return (
    <section className="on-dark relative overflow-hidden bg-deep text-white">
      <div className="wrap relative grid items-center gap-x-10 nav:grid-cols-[1.2fr_1fr]">
        <div className="section-y flex flex-col items-start gap-[1.625rem]">
          <h2 className="max-w-[12em] text-[clamp(2rem,4.2vw,3.375rem)] leading-[1.1]">
            {title ?? t("closing.title")}
          </h2>
          <p className="max-w-[27em] text-[1.1875rem] text-[#e4e9ff]">
            {t("closing.text")}
          </p>
          <div className="flex flex-wrap gap-3">
            <CtaLink
              variant="light"
              href={
                service
                  ? { pathname: "/contacto", query: { servicio: service.slug } }
                  : "/contacto"
              }
            >
              {t("common.quote")}
            </CtaLink>
            {whatsapp && (
              <ExternalLink
                href={whatsapp}
                className={ctaClass("outlineOnDark")}
              >
                {t("common.whatsapp")}
              </ExternalLink>
            )}
          </div>
        </div>
        <Scene
          name="contacto"
          className="hidden max-w-[32rem] justify-self-end nav:block"
        />
      </div>
    </section>
  );
}
