import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContactDesk } from "@/components/contact-desk";
import { ExternalLink, TextLink } from "@/components/cta";
import { JsonLd } from "@/components/json-ld";
import { getServices, optional } from "@/lib/content";
import { localized } from "@/lib/localized";
import { breadcrumbs, schemaIds, webPage } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { whatsappUrl } from "@/lib/whatsapp";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return pageMetadata(locale, "/contacto", {
    title: t("title"),
    description: t("description"),
  });
}

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ servicio?: string | string[] }>;
}) {
  const [{ locale }, { servicio }, t, services] = await Promise.all([
    params,
    searchParams,
    getTranslations(),
    optional(getServices()),
  ]);
  // `?servicio=` solo cuenta si coincide con un servicio publicado.
  const chosen = services.find((service) => service.slug === servicio);
  const whatsapp = whatsappUrl(
    process.env.WHATSAPP_NUMBER,
    chosen
      ? t("whatsapp.service", { service: localized(chosen, "title", locale) })
      : t("whatsapp.general"),
  );
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            webPage(locale, "/contacto", {
              type: "ContactPage",
              name: t("contact.title"),
              description: t("contact.description"),
              about: { "@id": schemaIds().business },
            }),
            breadcrumbs(locale, [
              { name: t("meta.home"), path: "/" },
              { name: t("nav.contact"), path: "/contacto" },
            ]),
          ],
        }}
      />
      <ContactDesk
        siteKey={process.env.TURNSTILE_SITE_KEY || null}
        services={services.map((service) => ({
          value: service.titleEs,
          label: localized(service, "title", locale),
        }))}
        initialService={chosen?.titleEs ?? ""}
        hasWhatsapp={Boolean(whatsapp)}
        head={
          <>
            <h1 className="title-page">{t("contact.title")}</h1>
            <p className="lead mt-3.5">{t("contact.intro")}</p>
          </>
        }
        note={
          <p className="mt-5 text-base text-soft">
            {t("contact.privacyNote")}{" "}
            <TextLink href="/privacidad">{t("contact.privacyLink")}</TextLink>
          </p>
        }
        chat={
          whatsapp && (
            <aside className="on-dark pad flex flex-col items-start gap-3.5 bg-blue text-white">
              <h2 className="title-block">{t("contact.chatTitle")}</h2>
              <p>{t("contact.chatText")}</p>
              <ExternalLink href={whatsapp} variant="light">
                {t("common.whatsapp")}
              </ExternalLink>
            </aside>
          )
        }
      />
    </>
  );
}
