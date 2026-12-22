import createMiddleware from "next-intl/middleware";

import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // La API, los recursos de Next y los archivos con extensión quedan fuera de
  // la negociación de idioma.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
