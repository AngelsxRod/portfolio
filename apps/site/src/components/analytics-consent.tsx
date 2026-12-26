"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import {
  getConsent,
  isReopened,
  reopenConsent,
  setConsent,
  startAnalytics,
  stopAnalytics,
  subscribe,
} from "@/lib/analytics";
import { CtaButton, TextLink } from "./cta";
import { SiteCard } from "./site-card";

/** Pide permiso y carga Google Analytics solo si el visitante acepta. */
export function AnalyticsConsent({ measurementId }: { measurementId: string }) {
  const t = useTranslations("analytics");
  const panel = useRef<HTMLDivElement>(null);
  // En el servidor no se conoce la decisión: el aviso aparece al hidratar.
  const consent = useSyncExternalStore(subscribe, getConsent, () => undefined);
  const reopened = useSyncExternalStore(subscribe, isReopened, () => false);

  useEffect(() => {
    if (consent === "granted") startAnalytics(measurementId);
    if (consent === "denied") stopAnalytics(measurementId);
  }, [consent, measurementId]);

  useEffect(() => {
    if (reopened) panel.current?.focus();
  }, [reopened]);

  if (consent === undefined || (consent && !reopened)) return null;

  return (
    // Pegada al final de la página: se ve siempre abajo y no tapa el pie.
    <SiteCard
      ref={panel}
      role="region"
      aria-label={t("title")}
      tabIndex={-1}
      className="on-dark gut sticky bottom-0 z-10 flex-col gap-x-8 gap-y-2.5 rounded-none border-t border-ink-3 bg-ink py-2.5 text-white md:flex-row md:items-center md:justify-between md:py-2"
    >
      <p className="text-[0.9375rem] leading-snug">
        {t("text")}{" "}
        <TextLink href="/cookies" className="inline">
          {t("more")}
        </TextLink>
      </p>
      <div className="grid flex-none grid-cols-2 gap-2.5">
        <CtaButton
          variant="outlineOnDark"
          className="min-h-11 py-1.5"
          onClick={() => setConsent("granted")}
        >
          {t("accept")}
        </CtaButton>
        <CtaButton
          variant="outlineOnDark"
          className="min-h-11 py-1.5"
          onClick={() => setConsent("denied")}
        >
          {t("reject")}
        </CtaButton>
      </div>
    </SiteCard>
  );
}

/** Botón del pie para cambiar la decisión. */
export function AnalyticsSettings({ className }: { className?: string }) {
  const t = useTranslations("analytics");
  return (
    <button type="button" className={className} onClick={reopenConsent}>
      {t("settings")}
    </button>
  );
}
