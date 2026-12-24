import { useLocale } from "next-intl";
import { cn } from "cn";
import { Link } from "@/i18n/navigation";
import type { Service } from "@/lib/content-types";
import { localized } from "@/lib/localized";
import { Scene, serviceScene } from "./scene";
import { SiteCard } from "./site-card";

const tiles: { box: string; text: string }[] = [
  {
    box: "on-dark bg-ink text-white",
    text: "text-ash",
  },
  {
    box: "on-dark bg-deep text-white",
    text: "text-[#e4e9ff]",
  },
  {
    box: "bg-mist text-ink",
    text: "text-soft",
  },
  {
    box: "bg-pale text-ink",
    text: "text-[#3f454e]",
  },
];

export function ServiceTiles({
  services,
  heading: Heading = "h2",
}: {
  services: Service[];
  heading?: "h2" | "h3";
}) {
  const locale = useLocale();
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {services.map((service, index) => {
        const tile = tiles[index % tiles.length]!;
        return (
          <li key={service.id} className="flex">
            <SiteCard
              render={<Link href={`/servicios/${service.slug}`} />}
              className={cn(
                // La escena va primero: Card le quitaría el relleno de arriba.
                "group w-full gap-3.5 p-[clamp(1.5rem,3vw,2.5rem)] pt-4 has-[>img:first-child]:pt-4",
                tile.box,
              )}
            >
              <Scene
                name={serviceScene(service.icon)}
                className="mx-auto mb-auto max-w-[24rem] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]"
              />
              <Heading className="text-[1.75rem] leading-tight underline-offset-[5px] group-hover:underline">
                {localized(service, "title", locale)}
              </Heading>
              <p className={cn("max-w-[27em]", tile.text)}>
                {localized(service, "summary", locale)}
              </p>
            </SiteCard>
          </li>
        );
      })}
    </ul>
  );
}
