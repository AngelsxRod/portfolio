import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Closing } from "@/components/closing";
import { PageHead, SectionHead } from "@/components/page-head";
import { Steps } from "@/components/steps";
import { pageMetadata } from "@/lib/seo";

const questions = [
  { key: "faq1", box: "bg-mist" },
  { key: "faq2", box: "bg-pale" },
  { key: "faq3", box: "bg-sky" },
] as const;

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
      <PageHead title={t("title")} intro={t("intro")} />
      <section aria-label={t("steps")}>
        <Steps />
      </section>
      <section>
        <SectionHead title={t("faqTitle")} />
        <div className="grid md:grid-cols-3">
          {questions.map(({ key, box }) => (
            <div key={key} className={`pad flex flex-col gap-4 ${box}`}>
              <h3 className="title-block">{t(`${key}Title`)}</h3>
              <p className="max-w-[36em]">{t(`${key}Text`)}</p>
            </div>
          ))}
        </div>
      </section>
      <Closing />
    </>
  );
}
