import { NextIntlClientProvider } from "next-intl";
import { NotFoundMessage } from "@/components/not-found-message";
import { SiteShell } from "@/components/site-shell";

/** 404 fuera de un idioma: usa el predeterminado. */
export default function NotFound() {
  return (
    <NextIntlClientProvider>
      <SiteShell>
        <NotFoundMessage />
      </SiteShell>
    </NextIntlClientProvider>
  );
}
