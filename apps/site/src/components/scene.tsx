import Image, { type StaticImageData } from "next/image";
import { cn } from "cn";
import automatizacion from "@/assets/scenes/automatizacion.webp";
import contacto from "@/assets/scenes/contacto.webp";
import cordillera from "@/assets/scenes/cordillera.webp";
import crm from "@/assets/scenes/crm.webp";
import escritorio from "@/assets/scenes/escritorio.webp";
import proceso from "@/assets/scenes/proceso.webp";
import servicios from "@/assets/scenes/servicios.webp";
import sistema from "@/assets/scenes/sistema.webp";
import suelto from "@/assets/scenes/suelto.webp";
import trabajos from "@/assets/scenes/trabajos.webp";
import web from "@/assets/scenes/web.webp";
import type { ServiceIcon } from "@/lib/content-types";

const scenes = {
  automatizacion,
  contacto,
  cordillera,
  crm,
  escritorio,
  proceso,
  servicios,
  sistema,
  suelto,
  trabajos,
  web,
} satisfies Record<string, StaticImageData>;

export type SceneName = keyof typeof scenes;

const serviceScenes: Record<ServiceIcon, SceneName> = {
  web: "web",
  crm: "crm",
  automation: "automatizacion",
  system: "sistema",
};

export const serviceScene = (icon: ServiceIcon): SceneName =>
  serviceScenes[icon] ?? "sistema";

/**
 * Escena 3D de la marca (`design/escenas`). Es decorativa: el texto contiguo
 * dice lo mismo. Ya viene comprimida y con fondo transparente.
 */
export function Scene({
  name,
  className,
  priority = false,
}: {
  name: SceneName;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={scenes[name]}
      alt=""
      unoptimized
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      className={cn("block h-auto w-full", className)}
    />
  );
}
