/** Lista de «qué incluye» con el cuarto de círculo del logo como viñeta. */
export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="border-b border-line">
      {items.map((item) => (
        <li
          key={item}
          className="flex items-baseline gap-3.5 border-t border-line py-[0.9375rem]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 12 12"
            className="size-3 flex-none"
          >
            <path d="M0 0h12a12 12 0 0 1-12 12z" className="fill-blue" />
          </svg>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
