import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Closing } from "@/components/closing";
import { Faq } from "@/components/faq";
import { PageHead } from "@/components/page-head";
import { pageMetadata } from "@/lib/seo";

const steps = ["step1", "step2", "step3", "step4"] as const;
const questions = ["faq1", "faq2", "faq3"] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "process" });
  return pageMetadata(locale, "/como-trabajo", {
    title: t("title"),
    description: t("description"),
  });
}

export default async function ProcessPage() {
  const t = await getTranslations("process");
  return (
    <>
      <PageHead title={t("title")} intro={t("intro")} scene="proceso" />
      <section aria-label={t("steps")} className="wrap section-y">
        <ol>
          {steps.map((step, index) => (
            <li
              key={step}
              className="grid items-baseline gap-x-12 gap-y-2 border-t border-line py-[clamp(1.75rem,3.4vw,3rem)] md:grid-cols-[6rem_1fr_1.1fr]"
            >
              <span
                aria-hidden="true"
                className="font-display text-[clamp(3.25rem,6vw,5.25rem)] leading-[0.9] font-medium text-blue"
              >
                {index + 1}
              </span>
              <h2 className="title-section">{t(`${step}Title`)}</h2>
              <p className="text-[1.1875rem] text-soft">{t(`${step}Text`)}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="bg-mist">
        <div className="wrap section-y grid gap-x-16 gap-y-8 md:grid-cols-[1fr_2fr]">
          <h2 className="title-section">{t("faqTitle")}</h2>
          <Faq
            items={questions.map((key) => ({
              question: t(`${key}Title`),
              answer: t(`${key}Text`),
            }))}
          />
        </div>
      </section>
      <Closing />
    </>
  );
}
