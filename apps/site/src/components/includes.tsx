const bands = [
  "bg-pale",
  "bg-sky",
  "bg-blue text-white",
  "bg-deep text-white",
  "bg-ink text-white",
];

/** «Qué incluye» como franjas de color, en la página de un servicio. */
export function Includes({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map((item, index) => (
        <li
          key={item}
          className={`px-5 py-[0.9375rem] leading-snug font-semibold ${bands[index % bands.length]}`}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

/** «Qué incluye» como lista corta, con el cuarto de círculo del logo. */
export function Marks({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-2">
      {items.map((item) => (
        <li key={item} className="grid grid-cols-[auto_1fr] gap-3 leading-snug">
          <span
            aria-hidden="true"
            className="mt-[0.3em] size-3.5 rounded-br-full bg-current"
          />
          {item}
        </li>
      ))}
    </ul>
  );
}
