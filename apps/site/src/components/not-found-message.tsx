import { useTranslations } from "next-intl";
import { CtaLink } from "./cta";
import { PageHead } from "./page-head";

export function NotFoundMessage() {
  const t = useTranslations("errors");
  return (
    <PageHead
      title={t("notFoundTitle")}
      intro={t("notFoundText")}
      scene="suelto"
    >
      <CtaLink href="/">{t("goHome")}</CtaLink>
    </PageHead>
  );
}
