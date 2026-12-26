import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/contact-form";
import { ExternalLink, TextLink } from "@/components/cta";
import { JsonLd } from "@/components/json-ld";
import { PageHead } from "@/components/page-head";
import { SiteCard } from "@/components/site-card";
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
      <PageHead
        title={t("contact.title")}
        intro={t("contact.intro")}
        scene="contacto"
        sceneClassName="hidden nav:block"
      />
      <section className="wrap section-y flex flex-wrap items-start gap-x-20 gap-y-12">
        <div className="max-w-[52rem] min-w-0 grow-[1.8] basis-80">
          <ContactForm
            siteKey={process.env.TURNSTILE_SITE_KEY || null}
            services={services.map((service) => ({
              value: service.titleEs,
              label: localized(service, "title", locale),
            }))}
            initialService={chosen?.titleEs ?? ""}
            hasWhatsapp={Boolean(whatsapp)}
          />
          <p className="mt-6 text-base text-soft">
            {t("contact.privacyNote")}{" "}
            <TextLink href="/privacidad">{t("contact.privacyLink")}</TextLink>
          </p>
        </div>
        {whatsapp && (
          <SiteCard
            render={<aside />}
            className="on-dark quarter-down grow basis-72 items-start gap-3.5 bg-deep p-[clamp(1.75rem,3vw,2.75rem)] pb-[clamp(5rem,9vw,8rem)] text-white [--quarter:clamp(7rem,14vw,12rem)]"
          >
            <h2 className="text-[1.75rem] leading-tight">
              {t("contact.chatTitle")}
            </h2>
            <p className="text-[#e4e9ff]">{t("contact.chatText")}</p>
            <ExternalLink href={whatsapp} variant="light">
              {t("common.whatsapp")}
            </ExternalLink>
          </SiteCard>
        )}
      </section>
    </>
  );
}
