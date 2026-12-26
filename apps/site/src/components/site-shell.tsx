import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { getServices, optional } from "@/lib/content";
import { analyticsId } from "@/lib/config";
import { AnalyticsConsent } from "./analytics-consent";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export async function SiteShell({ children }: { children: ReactNode }) {
  const [t, services] = await Promise.all([
    getTranslations("common"),
    optional(getServices()),
  ]);
  const measurementId = analyticsId();
  return (
    <>
      <a
        href="#contenido"
        className="sr-only z-50 rounded-[4px] bg-white px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t("skip")}
      </a>
      <SiteHeader />
      <main id="contenido" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter services={services} />
      {measurementId && <AnalyticsConsent measurementId={measurementId} />}
    </>
  );
}
