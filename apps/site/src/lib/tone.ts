import type { CtaVariant } from "@/components/cta-button";
import type { ServiceIcon } from "./content-types";
import type { FloorArt } from "./floor/art";

/** Fondos de la marca con el texto y los botones que se leen sobre cada uno. */
export const tones = {
  ink: {
    box: "on-dark bg-ink text-white",
    main: "primary",
    second: "outlineOnDark",
  },
  deep: {
    box: "on-dark bg-deep text-white",
    main: "light",
    second: "outlineOnDark",
  },
  blue: {
    box: "on-dark bg-blue text-white",
    main: "light",
    second: "outlineOnDark",
  },
  sky: { box: "bg-sky text-ink", main: "primary", second: "outline" },
  pale: { box: "bg-pale text-ink", main: "primary", second: "outline" },
  mist: { box: "bg-mist text-ink", main: "primary", second: "outline" },
  white: { box: "bg-white text-ink", main: "primary", second: "outline" },
} satisfies Record<
  string,
  { box: string; main: CtaVariant; second: CtaVariant }
>;

export type Tone = keyof typeof tones;

const services: Record<ServiceIcon, { tone: Tone; art: FloorArt }> = {
  web: { tone: "ink", art: "web" },
  crm: { tone: "deep", art: "crm" },
  automation: { tone: "pale", art: "automation" },
  system: { tone: "mist", art: "system" },
};

/** Color y dibujo de un servicio: salen del ícono elegido en el panel. */
export const serviceLook = (icon: ServiceIcon) =>
  services[icon] ?? services.system;
