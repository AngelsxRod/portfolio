import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { type LegalKey, legalPages } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo";
import { TextLink } from "./cta";
import { PageHead } from "./page-head";

type Section = { title: string; text: string; items?: string[] };

const hrefOf = (page: LegalKey) =>
  legalPages.find(({ key }) => key === page)!.href;

export async function legalMetadata(
  locale: string,
  page: LegalKey,
): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `legal.${page}` });
  return pageMetadata(locale, hrefOf(page), {
    title: t("title"),
    description: t("description"),
  });
}

/** Privacidad, cookies y términos: mismo formato, texto en `messages`. */
export async function LegalPage({ page }: { page: LegalKey }) {
  const t = await getTranslations();
  const sections = t.raw(`legal.${page}.sections`) as Section[];
  return (
    <>
      <PageHead
        title={t(`legal.${page}.title`)}
        intro={t(`legal.${page}.intro`)}
      />
      <div className="wrap section-y flex flex-col gap-10">
        <p className="text-soft">{t("legal.updated")}</p>
        {sections.map(({ title, text, items }) => (
          <section key={title} className="max-w-[40em]">
            <h2 className="mb-2 text-2xl">{title}</h2>
            <p className="text-soft">{text}</p>
            {items && (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-soft">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <div className="flex flex-wrap gap-x-6">
          {legalPages
            .filter(({ key }) => key !== page)
            .map(({ key, href }) => (
              <TextLink key={key} href={href}>
                {t(`legal.${key}.title`)}
              </TextLink>
            ))}
          <TextLink href="/contacto">{t("nav.contact")}</TextLink>
        </div>
      </div>
    </>
  );
}
