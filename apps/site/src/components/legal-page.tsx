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
        tone="mist"
      />
      <div className="gut grid py-[clamp(2.5rem,5vw,4.75rem)] items-start gap-x-16 gap-y-10 nav:grid-cols-[1fr_2.1fr]">
        <nav aria-labelledby="indice" className="nav:sticky nav:top-24">
          <h2
            id="indice"
            className="mb-2 font-body text-base font-semibold tracking-normal"
          >
            {t("legal.contents")}
          </h2>
          <ul>
            {sections.map(({ title }, index) => (
              <li key={title}>
                <a
                  href={`#seccion-${index + 1}`}
                  className="inline-flex min-h-9 items-center text-soft underline-offset-[5px] hover:text-ink hover:underline"
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex max-w-[42em] flex-col gap-10">
          <p className="text-soft">{t("legal.updated")}</p>
          {sections.map(({ title, text, items }, index) => (
            <section key={title} id={`seccion-${index + 1}`}>
              <h2 className="title-block mb-3">{title}</h2>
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
      </div>
    </>
  );
}
