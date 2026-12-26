import { useTranslations } from "next-intl";
import { cn } from "cn";

/** Cuatro escalones que suben hacia la derecha; en móvil, hacia el borde. */
const steps = [
  {
    key: "step1",
    box: "bg-pale",
    full: "lg:min-h-[17rem]",
    short: "lg:min-h-[9.5rem]",
    indent: "max-lg:ml-[15vw]",
  },
  {
    key: "step2",
    box: "bg-sky",
    full: "lg:min-h-[20.5rem]",
    short: "lg:min-h-[12.25rem]",
    indent: "max-lg:ml-[10vw]",
  },
  {
    key: "step3",
    box: "bg-blue text-white",
    full: "lg:min-h-[24rem]",
    short: "lg:min-h-[15rem]",
    indent: "max-lg:ml-[5vw]",
  },
  {
    key: "step4",
    box: "bg-ink text-white rounded-tr-[clamp(3.75rem,9vw,8.75rem)]",
    full: "lg:min-h-[27.5rem]",
    short: "lg:min-h-[17.75rem]",
    indent: "",
  },
] as const;

export function Steps({
  short = false,
  heading: Heading = "h2",
}: {
  /** Solo los títulos. */
  short?: boolean;
  heading?: "h2" | "h3";
}) {
  const t = useTranslations("process");
  return (
    <ol className="grid lg:grid-cols-4 lg:items-end">
      {steps.map(({ key, box, full, short: low, indent }, index) => (
        <li
          key={key}
          className={cn(
            "flex gap-3 p-[clamp(1.25rem,2vw,1.875rem)]",
            short ? "items-center lg:flex-col lg:items-start" : "flex-col",
            box,
            indent,
            short ? low : full,
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "font-display leading-[0.85] font-extrabold",
              short ? "text-[2.5rem]" : "text-[clamp(3rem,5vw,5rem)]",
            )}
          >
            {index + 1}
          </span>
          <Heading className="title-block">{t(`${key}Title`)}</Heading>
          {!short && <p className="max-w-[34em]">{t(`${key}Text`)}</p>}
        </li>
      ))}
    </ol>
  );
}
