import { Item } from "@repo/ui/components/item";

/** Lista de «qué incluye» con el cuarto de círculo del logo como viñeta. */
export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="border-b border-line">
      {items.map((item) => (
        <Item
          key={item}
          render={<li />}
          // Fila de la marca: una línea arriba y sin el borde ni el relleno de Item.
          className="flex-nowrap items-baseline gap-3.5 rounded-none border-0 border-t border-line px-0 py-[0.9375rem] text-[length:inherit] transition-none"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 12 12"
            className="size-3 flex-none"
          >
            <path d="M0 0h12a12 12 0 0 1-12 12z" className="fill-blue" />
          </svg>
          <span>{item}</span>
        </Item>
      ))}
    </ul>
  );
}
