import { useTranslations } from "next-intl";
import { type Tone, tones } from "@/lib/tone";
import { whatsappUrl } from "@/lib/whatsapp";
import { CtaLink, ExternalLink } from "./cta";
import { Actions } from "./split";

/**
 * Las dos formas de contacto: cotización y WhatsApp. Con un servicio, prepara
 * el formulario y el mensaje.
 */
export function ContactActions({
  tone,
  service,
}: {
  tone: Tone;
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
    <Actions>
      <CtaLink
        variant={tones[tone].main}
        href={
          service
            ? { pathname: "/contacto", query: { servicio: service.slug } }
            : "/contacto"
        }
      >
        {t("common.quote")}
      </CtaLink>
      {whatsapp && (
        <ExternalLink href={whatsapp} variant={tones[tone].second}>
          {t("common.whatsapp")}
        </ExternalLink>
      )}
    </Actions>
  );
}

/** Aviso de una lista sin contenido publicado, con otra forma de avanzar. */
export function EmptyNotice({ children }: { children: string }) {
  return (
    <div className="gut flex flex-col items-start gap-5 pb-[clamp(2.5rem,5vw,4.75rem)]">
      <p className="lead">{children}</p>
      <ContactActions tone="white" />
    </div>
  );
}
