"use client";

import { useTranslations } from "next-intl";
import { Button } from "@repo/ui/components/button";
import { ctaClass } from "@/components/cta";
import { PageHead } from "@/components/page-head";

export default function PageError({ retry }: { retry: () => void }) {
  const t = useTranslations("errors");
  return (
    <PageHead title={t("loadTitle")} intro={t("loadText")} scene="suelto">
      <Button size="lg" className={ctaClass("primary")} onClick={() => retry()}>
        {t("retry")}
      </Button>
    </PageHead>
  );
}
