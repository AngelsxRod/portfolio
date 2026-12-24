const path = require("node:path");
const createNextIntlPlugin = require("next-intl/plugin");

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

module.exports = withNextIntl({
  reactStrictMode: true,
  transpilePackages: ["@repo/ui"],
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname, "../../"),
  // Las imágenes para compartir leen la fuente Syne del disco en cada petición.
  outputFileTracingIncludes: { "/**": ["./assets/fonts/**"] },
});
