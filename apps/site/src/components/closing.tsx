import { useTranslations } from "next-intl";
import { ContactActions } from "./contact-actions";
import { Floor } from "./floor";

/** Llamada final de cada página, sobre una cordillera de volcanes. */
export function Closing({
  title,
  service,
}: {
  title?: string;
  service?: { slug: string; title: string };
}) {
  const t = useTranslations("closing");
  return (
    <section className="on-dark bg-blue text-white">
      <div className="gut pt-[clamp(2.5rem,5vw,4.5rem)] pb-[clamp(1.25rem,2vw,1.875rem)]">
        <h2 className="text-[clamp(2.25rem,6vw,5.5rem)] leading-none">
          {title ?? t("title")}
        </h2>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
          <p className="lead">{t("text")}</p>
          <ContactActions tone="blue" service={service} />
        </div>
      </div>
      <Floor art="range" playful className="h-[clamp(10.5rem,24vw,20rem)]" />
    </section>
  );
}
