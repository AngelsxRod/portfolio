/** Tamaño (en % del ancho) y eje de ancho de la letra con que un tramo llena su renglón. */
type Fit = [size: number, stretch: number];

type Segment = {
  text: string;
  phone: Fit;
  desktop: Fit;
  /** Dónde termina el renglón después de este tramo. */
  breakAfter?: "phone" | "desktop" | "both";
};

/**
 * Titular de la portada partido en renglones que llenan el ancho. Las medidas
 * dependen del texto: si cambia `home.title`, hay que volver a calcularlas (la
 * prueba avisa). Un idioma sin medidas muestra el titular corrido.
 */
export const headlines: Record<string, Segment[]> = {
  es: [
    {
      text: "La tecnología",
      phone: [16.6, 92],
      desktop: [12.35, 89],
      breakAfter: "phone",
    },
    {
      text: "de tu",
      phone: [16.6, 89],
      desktop: [12.35, 89],
      breakAfter: "desktop",
    },
    {
      text: "negocio,",
      phone: [16.6, 89],
      desktop: [12.35, 94],
      breakAfter: "phone",
    },
    { text: "en orden", phone: [19.1, 125], desktop: [12.35, 94] },
  ],
  en: [
    {
      text: "Your business",
      phone: [16.55, 89],
      desktop: [12, 125],
      breakAfter: "both",
    },
    {
      text: "technology,",
      phone: [16.55, 108],
      desktop: [11.8, 89],
      breakAfter: "phone",
    },
    { text: "in order", phone: [22.3, 125], desktop: [11.8, 89] },
  ],
};

/** Los tramos solo sirven si juntos dicen exactamente el titular. */
export const fittedHeadline = (locale: string, title: string) => {
  const segments = headlines[locale];
  return segments?.map(({ text }) => text).join(" ") === title
    ? segments
    : null;
};
