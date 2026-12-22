import { cn } from "cn";

/** Isotipo: una barra y dos cuartos de círculo. */
export function Mark({
  className,
  base = "fill-current",
  accent = "fill-blue",
}: {
  className?: string;
  base?: string;
  accent?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="6 6 46 52"
      className={cn("w-auto flex-none", className)}
    >
      <path className={base} d="M6 6h18v52H6z" />
      <path className={base} d="M28 34a24 24 0 0 1 24 24H28z" />
      <path className={accent} d="M28 6h24a24 24 0 0 1-24 24z" />
    </svg>
  );
}

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3">
      <Mark className="h-8" accent={onDark ? "fill-sky" : "fill-blue"} />
      <span className="font-display text-[1.875rem] leading-none font-semibold tracking-[-0.015em]">
        Kaled
      </span>
    </span>
  );
}

/** Isotipo ampliado de fondo; se oculta en pantallas pequeñas. */
export function Watermark({ className }: { className: string }) {
  return (
    <Mark
      className={cn("pointer-events-none absolute hidden nav:block", className)}
      base="fill-ink-2"
      accent="fill-ink-3"
    />
  );
}
