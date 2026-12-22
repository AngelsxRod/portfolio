/** Anchos en los que se sirven las capturas; los usan el navegador y la API. */
export const mediaWidths = [480, 750, 1080, 1440];

/** Ajusta lo pedido al ancho admitido siguiente, sin pasar del mayor. */
export const mediaWidth = (value: number) =>
  mediaWidths.find((width) => width >= value) ?? mediaWidths.at(-1)!;

export const mediaUrl = (id: string, width: number) =>
  `/api/media/${id}?w=${mediaWidth(width)}`;
