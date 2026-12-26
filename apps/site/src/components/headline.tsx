import type { CSSProperties } from "react";
import { fittedHeadline } from "@/lib/headline";

const breaks = {
  phone: "nav:hidden",
  desktop: "hidden nav:inline",
  both: "",
};

/** Titular de la portada: cada renglón llena el ancho disponible. */
export function Headline({ locale, title }: { locale: string; title: string }) {
  const segments = fittedHeadline(locale, title);
  if (!segments)
    return <h1 className="text-[clamp(2.75rem,9vw,8rem)]">{title}</h1>;
  return (
    <h1 className="headline-fit text-wrap">
      <span className="block leading-none">
        {segments.map(({ text, phone, desktop, breakAfter }) => (
          <span
            key={text}
            style={
              {
                "--phone-size": phone[0],
                "--phone-stretch": `${phone[1]}%`,
                "--desktop-size": desktop[0],
                "--desktop-stretch": `${desktop[1]}%`,
              } as CSSProperties
            }
          >
            {text} {breakAfter && <br className={breaks[breakAfter]} />}
          </span>
        ))}
      </span>
    </h1>
  );
}
