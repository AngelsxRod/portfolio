"use client";

import { useTranslations } from "next-intl";
import { CtaButton } from "@/components/cta";
import { PageHead } from "@/components/page-head";

export default function PageError({ retry }: { retry: () => void }) {
  const t = useTranslations("errors");
  return (
    <PageHead title={t("loadTitle")} intro={t("loadText")} scene="suelto">
      <CtaButton onClick={() => retry()}>{t("retry")}</CtaButton>
    </PageHead>
  );
}
