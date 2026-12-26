import { useTranslations } from "next-intl";
import { CtaLink } from "./cta";
import { Floor } from "./floor";
import { Split, splitArt } from "./split";

export function NotFoundMessage() {
  const t = useTranslations("errors");
  return (
    <Split
      tone="ink"
      art={<Floor art="missing" playful className={splitArt} />}
    >
      <h1 className="title-page">{t("notFoundTitle")}</h1>
      <p className="lead">{t("notFoundText")}</p>
      <CtaLink href="/">{t("goHome")}</CtaLink>
    </Split>
  );
}
