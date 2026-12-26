/** Decisión del visitante; `null` mientras no ha elegido. */
export type Consent = "granted" | "denied" | null;

type Gtag = (...args: unknown[]) => void;
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: Gtag;
} & Record<`ga-disable-${string}`, boolean | undefined>;

const storageKey = "kaled-analytics";
const listeners = new Set<() => void>();
let consent: Consent | undefined;
let reopened = false;

const analyticsWindow = () => window as unknown as AnalyticsWindow;
const notify = () => listeners.forEach((listener) => listener());

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getConsent(): Consent {
  if (consent === undefined) {
    try {
      const saved = localStorage.getItem(storageKey);
      consent = saved === "granted" || saved === "denied" ? saved : null;
    } catch {
      // Sin almacenamiento, la decisión dura lo que dure la página.
      consent = null;
    }
  }
  return consent;
}

export function setConsent(value: "granted" | "denied") {
  consent = value;
  reopened = false;
  try {
    localStorage.setItem(storageKey, value);
  } catch {
    // Ver `getConsent`.
  }
  notify();
}

/** El pie de página permite cambiar la decisión en cualquier momento. */
export function reopenConsent() {
  reopened = true;
  notify();
}

export const isReopened = () => reopened;

/** Carga Google Analytics una sola vez, y solo con permiso del visitante. */
export function startAnalytics(id: string) {
  const w = analyticsWindow();
  w[`ga-disable-${id}`] = false;
  if (w.gtag) return;
  const dataLayer = (w.dataLayer ??= []);
  w.gtag = function () {
    // gtag.js solo reconoce el objeto `arguments`, no un arreglo.
    dataLayer.push(arguments);
  };
  w.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  w.gtag("js", new Date());
  w.gtag("config", id, {
    // Cookies solo de este dominio, sin compartirlas con los subdominios.
    cookie_domain: "none",
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.append(script);
}

/** Deja de medir y borra las cookies de Google Analytics. */
export function stopAnalytics(id: string) {
  analyticsWindow()[`ga-disable-${id}`] = true;
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0] ?? "";
    if (/^_ga(_|$)/.test(name)) document.cookie = `${name}=; Max-Age=0; Path=/`;
  }
}

/** Sin permiso no hay `gtag` o está desactivado: no se envía nada. */
export function trackEvent(name: string, params?: Record<string, string>) {
  if (getConsent() === "granted")
    analyticsWindow().gtag?.("event", name, params);
}
