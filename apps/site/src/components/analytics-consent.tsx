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
    <SiteCard
      ref={panel}
      role="region"
      aria-label={t("title")}
      tabIndex={-1}
      className="fixed inset-x-3 bottom-3 z-40 gap-3 rounded-none border-2 border-ink bg-white p-4 text-ink sm:right-auto sm:max-w-md sm:p-5"
    >
      <p className="text-base leading-snug">
        {t("text")}{" "}
        <TextLink href="/cookies" className="inline">
          {t("more")}
        </TextLink>
      </p>
      <div className="grid grid-cols-2 gap-3">
        <CtaButton
          variant="outline"
          className="min-h-12"
          onClick={() => setConsent("granted")}
        >
          {t("accept")}
        </CtaButton>
        <CtaButton
          variant="outline"
          className="min-h-12"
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
