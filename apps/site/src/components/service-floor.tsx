import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";
import { Link } from "@/i18n/navigation";
import type { Service } from "@/lib/content-types";
import { localized } from "@/lib/localized";
import { serviceLook, tones } from "@/lib/tone";
import { Floor } from "./floor";

/**
 * Todos los servicios, uno por baldosa. La fila se reparte según cuántos haya
 * publicados y los pares van con el texto arriba, como en un piso ajedrezado.
 */
export function ServiceFloor({ services }: { services: Service[] }) {
  const t = useTranslations("services");
  const locale = useLocale();
  return (
    <ul className="flex flex-wrap">
      {services.map((service) => {
        const { tone, art } = serviceLook(service.icon);
        return (
          <li
            key={service.id}
            className="group/tile flex min-w-0 grow max-sm:basis-full sm:basis-[max(16.875rem,22%)]"
          >
            <Link
              href={`/servicios/${service.slug}`}
              className={cn(
                "group grid w-full grid-cols-[2fr_3fr] group-even/tile:grid-cols-[3fr_2fr] sm:flex sm:flex-col sm:group-even/tile:flex-col-reverse",
                tones[tone].box,
              )}
            >
              <Floor
                art={art}
                className="min-h-[11.5rem] w-full flex-none group-even/tile:max-sm:order-2 sm:aspect-[1.12] sm:max-h-[25rem] sm:min-h-0"
              />
              <span className="flex min-w-0 flex-1 flex-col gap-2 p-[clamp(1.25rem,2vw,1.875rem)] max-sm:justify-center sm:min-h-[15.5rem] sm:gap-3">
                <h3 className="title-block max-sm:text-[clamp(1.0625rem,5.1vw,1.5rem)]">
                  {localized(service, "title", locale)}
                </h3>
                <span className="max-sm:text-base max-sm:leading-snug">
                  {localized(service, "summary", locale)}
                </span>
                <span className="pt-1 sm:mt-auto font-semibold underline decoration-2 underline-offset-[5px] group-hover:decoration-4">
                  {t("see")}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
