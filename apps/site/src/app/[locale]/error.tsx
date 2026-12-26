"use client";

import { useTranslations } from "next-intl";
import { CtaButton, CtaLink } from "@/components/cta";
import { Floor } from "@/components/floor";
import { Actions, Split, splitArt } from "@/components/split";

export default function PageError({ retry }: { retry: () => void }) {
  const t = useTranslations();
  return (
    <Split tone="mist" art={<Floor art="system" className={splitArt} />}>
      <h1 className="title-page">{t("errors.loadTitle")}</h1>
      <p className="lead">{t("errors.loadText")}</p>
      <Actions>
        <CtaButton onClick={() => retry()}>{t("errors.retry")}</CtaButton>
        <CtaLink variant="outline" href="/contacto">
          {t("common.quote")}
        </CtaLink>
      </Actions>
    </Split>
  );
}
