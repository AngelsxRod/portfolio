import { beforeEach, describe, expect, it, vi } from "vitest";

const id = "G-TEST";

function browser(saved: string | null = null) {
  const store = new Map(saved ? [["kaled-analytics", saved]] : []);
  const append = vi.fn();
  const cookies: string[] = [];
  const w: Record<string, unknown> = {};
  vi.stubGlobal("window", w);
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  });
  vi.stubGlobal("document", {
    head: { append },
    createElement: () => ({}),
    get cookie() {
      return "NEXT_LOCALE=es; _ga=1; _ga_TEST=2";
    },
    set cookie(value: string) {
      cookies.push(value);
    },
  });
  return { append, cookies, store, w };
}

describe("analytics", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllGlobals();
  });

  it("no decide por el visitante ni envía eventos sin permiso", async () => {
    const { w } = browser();
    const gtag = vi.fn();
    w.gtag = gtag;
    const { getConsent, trackEvent } = await import("./analytics");
    expect(getConsent()).toBeNull();
    trackEvent("generate_lead");
    expect(gtag).not.toHaveBeenCalled();
  });

  it("carga el script una sola vez y envía eventos al aceptar", async () => {
    const { append, store, w } = browser();
    const { setConsent, startAnalytics, trackEvent } =
      await import("./analytics");
    setConsent("granted");
    startAnalytics(id);
    startAnalytics(id);
    trackEvent("generate_lead", { service: "web" });
    expect(store.get("kaled-analytics")).toBe("granted");
    expect(append).toHaveBeenCalledTimes(1);
    const sent = (w.dataLayer as IArguments[]).map((entry) => [...entry]);
    expect(sent.at(-1)).toEqual(["event", "generate_lead", { service: "web" }]);
  });

  it("al rechazar desactiva la medición y borra solo sus cookies", async () => {
    const { cookies, w } = browser("denied");
    const { getConsent, stopAnalytics } = await import("./analytics");
    expect(getConsent()).toBe("denied");
    stopAnalytics(id);
    expect(w["ga-disable-G-TEST"]).toBe(true);
    expect(cookies).toEqual([
      "_ga=; Max-Age=0; Path=/",
      "_ga_TEST=; Max-Age=0; Path=/",
    ]);
  });
});
