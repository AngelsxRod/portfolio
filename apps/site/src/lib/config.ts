import "server-only";

export const apiUrl = () => process.env.API_URL || "http://localhost:3001";

/** Origen exacto del sitio: URL absolutas y control del formulario. */
export const siteOrigin = () =>
  process.env.SITE_ORIGIN || "http://localhost:3002";

/** ID de medición de Google Analytics; las vistas previas no se miden. */
export const analyticsId = () =>
  process.env.VERCEL_ENV === "preview"
    ? null
    : process.env.GA_MEASUREMENT_ID || null;

export const portfolioUrl = () =>
  process.env.PORTFOLIO_URL || "https://portafolio.kaled.dev";
