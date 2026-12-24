const path = require("node:path");
const createNextIntlPlugin = require("next-intl/plugin");

// `kaled.dev` fue antes el portafolio: sus rutas propias llevan a la dirección
// nueva. `/sobre-mi` y `/contacto` existen en los dos y se quedan aquí.
// Son permanentes (308): navegadores y buscadores las guardan, así que cambiar
// `PORTFOLIO_URL` o volver a usar estas rutas aquí no llega a quien ya las visitó.
const portfolio = process.env.PORTFOLIO_URL || "https://portafolio.kaled.dev";
const moved = ["projects", "experiencia", "educacion", "admin"];

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

module.exports = withNextIntl({
  reactStrictMode: true,
  transpilePackages: ["@repo/ui"],
  output: "standalone",
  redirects: async () =>
    moved.flatMap((route) =>
      ["", "/:locale(es|en)"].map((prefix) => ({
        source: `${prefix}/${route}/:path*`,
        destination: `${portfolio}${route === "admin" ? "" : prefix.replace("(es|en)", "")}/${route}/:path*`,
        permanent: true,
      })),
    ),
  outputFileTracingRoot: path.join(__dirname, "../../"),
  // Las imágenes para compartir leen sus fuentes del disco en cada petición.
  outputFileTracingIncludes: { "/**": ["./assets/fonts/**"] },
});
