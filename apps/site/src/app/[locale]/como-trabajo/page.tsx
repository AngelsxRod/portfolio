import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { cn } from "cn";
import { Closing } from "@/components/closing";
import { Faq } from "@/components/faq";
import { PageHead } from "@/components/page-head";
import { pageMetadata } from "@/lib/seo";

/** Los mismos cuatro escalones de la escena `proceso`: suben hacia la derecha. */
const steps = [
  { key: "step1", box: "bg-pale lg:min-h-[21rem]" },
  { key: "step2", box: "bg-sky md:ml-[8%] lg:ml-0 lg:min-h-[25rem]" },
  {
    key: "step3",
    box: "bg-blue text-white md:ml-[16%] lg:ml-0 lg:min-h-[29rem]",
  },
  {
    key: "step4",
    box: "quarter-up bg-ink text-white md:ml-[24%] lg:ml-0 lg:min-h-[33rem]",
  },
] as const;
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
        <ol className="grid gap-1.5 [--quarter:7rem] lg:grid-cols-4 lg:items-end">
          {steps.map(({ key, box }, index) => (
            <li
              key={key}
              className={cn(
                "flex flex-col gap-3 p-[clamp(1.5rem,2.4vw,2.25rem)] md:max-lg:grid md:max-lg:grid-cols-[4rem_1fr] md:max-lg:gap-x-6",
                box,
              )}
            >
              <span
                aria-hidden="true"
                className="font-display text-[clamp(3.25rem,5vw,4.75rem)] leading-[0.9] font-medium md:max-lg:row-span-2 lg:mb-3"
              >
                {index + 1}
              </span>
              <h2 className="text-[1.75rem] leading-[1.15]">
                {t(`${key}Title`)}
              </h2>
              <p className="max-w-[30em]">{t(`${key}Text`)}</p>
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
