import { useTranslations } from "next-intl";
import { whatsappUrl } from "@/lib/whatsapp";
import { CtaLink, ExternalLink } from "./cta";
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
    <section className="on-dark relative overflow-hidden bg-deep pt-[clamp(3.5rem,7vw,6.25rem)] text-white">
      <div className="wrap relative z-10">
        <div className="flex flex-col items-start gap-[1.625rem]">
          <h2 className="max-w-[12em] text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.06] tracking-[-0.025em]">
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
              <ExternalLink href={whatsapp} variant="outlineOnDark">
                {t("common.whatsapp")}
              </ExternalLink>
            )}
          </div>
        </div>
      </div>
      {/* En pantallas angostas se recorta y queda centrada en la K. */}
      <Scene
        name="cordillera"
        className="relative left-1/2 w-[max(100%,62rem)] max-w-none -translate-x-[31%] nav:-mt-[3%] nav:-translate-x-1/2"
      />
    </section>
  );
}
