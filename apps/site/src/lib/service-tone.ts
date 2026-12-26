import type { ServiceIcon } from "./content-types";

/**
 * Color de cada servicio, igual en su mosaico, en la cabecera de su página y
 * en el enlace al siguiente. `panel` cambia solo donde el fondo ya es grafito.
 */
export const serviceTones: Record<
  ServiceIcon,
  { box: string; text: string; panel: string }
> = {
  web: {
    box: "on-dark bg-ink text-white",
    text: "text-ash",
    panel: "bg-ink-3",
  },
  crm: {
    box: "on-dark bg-deep text-white",
    text: "text-[#e4e9ff]",
    panel: "bg-deep quarter-down",
  },
  automation: {
    box: "bg-pale text-ink",
    text: "text-[#3f454e]",
    panel: "bg-pale quarter-up",
  },
  system: { box: "bg-mist text-ink", text: "text-soft", panel: "bg-mist" },
};

export const serviceTone = (icon: ServiceIcon) =>
  serviceTones[icon] ?? serviceTones.system;
