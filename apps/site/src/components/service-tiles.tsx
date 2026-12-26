import { useLocale } from "next-intl";
import { cn } from "cn";
import { Link } from "@/i18n/navigation";
import type { Service } from "@/lib/content-types";
import { localized } from "@/lib/localized";
import { serviceTone } from "@/lib/service-tone";
import { Scene, serviceScene } from "./scene";
import { Shared } from "./shared";
import { SiteCard } from "./site-card";

type Piece = { item: string; box: string; scene: string; text: string };

/** Los tres primeros mosaicos son las piezas de la K: barra y dos cuartos. */
const pieces: Piece[] = [
  {
    item: "nav:row-span-2",
    box: "nav:justify-end",
    scene: "nav:top-[8%] nav:-left-[7%] nav:w-[113%]",
    text: "max-w-[24em]",
  },
  {
    item: "",
    box: "quarter-down",
    scene:
      "order-last nav:top-[3%] nav:right-[7%] nav:w-[46%] xl:right-[9%] xl:w-[min(52%,27rem)]",
    text: "nav:w-[47%] xl:w-[43%]",
  },
  {
    item: "",
    box: "quarter-up nav:justify-end",
    scene:
      "nav:right-[7%] nav:bottom-0 nav:w-[46%] xl:right-[5%] xl:w-[min(55%,28rem)]",
    text: "nav:w-[47%] xl:w-[43%]",
  },
];

/** Del cuarto en adelante, a todo el ancho. */
const row: Piece = {
  item: "nav:col-span-2",
  box: "nav:grid nav:grid-cols-[5fr_7fr] nav:items-center nav:py-4 nav:has-[>img:first-child]:pt-4",
  scene: "nav:static nav:order-last nav:mx-auto nav:w-full nav:max-w-[27rem]",
  text: "max-w-[24em]",
};

export function ServiceTiles({
  services,
  heading: Heading = "h2",
}: {
  services: Service[];
  heading?: "h2" | "h3";
}) {
  const locale = useLocale();
  // Con menos de tres no se puede formar la K.
  const isK = services.length >= pieces.length;
  return (
    <ul
      className={cn(
        "grid gap-4 [--quarter:9rem] nav:grid-cols-[5fr_7fr] nav:[--quarter:clamp(20.5rem,29vw,26.5rem)]",
        isK && "nav:grid-rows-[var(--quarter)_var(--quarter)]",
      )}
    >
      {services.map((service, index) => {
        const piece = (isK && pieces[index]) || row;
        const tone = serviceTone(service.icon);
        return (
          <li key={service.id} className={cn("flex", piece.item)}>
            <SiteCard
              render={<Link href={`/servicios/${service.slug}`} />}
              className={cn(
                // La escena va primero: Card le quitaría el relleno de arriba.
                "group relative w-full gap-3 overflow-hidden p-6 has-[>img:first-child]:pt-6 nav:p-[clamp(1.5rem,3vw,2.75rem)] nav:has-[>img:first-child]:pt-[clamp(1.5rem,3vw,2.75rem)]",
                tone.box,
                piece.box,
              )}
            >
              <Shared name={`servicio-${service.slug}`}>
                <Scene
                  name={serviceScene(service.icon)}
                  className={cn(
                    "mx-auto max-w-[24rem] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out-strong motion-safe:group-hover:scale-[1.03] nav:absolute nav:mx-0 nav:max-w-none",
                    piece.scene,
                  )}
                />
              </Shared>
              <div className={cn("relative", piece.text)}>
                <Heading className="text-[clamp(1.625rem,2.3vw,2.125rem)] leading-[1.15] underline-offset-[5px] group-hover:underline">
                  {localized(service, "title", locale)}
                </Heading>
                <p className={cn("mt-3", tone.text)}>
                  {localized(service, "summary", locale)}
                </p>
              </div>
            </SiteCard>
          </li>
        );
      })}
    </ul>
  );
}
