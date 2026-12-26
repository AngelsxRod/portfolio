import type { ReactNode } from "react";
import { cn } from "cn";
import { Link } from "@/i18n/navigation";
import { Watermark } from "./brand";
import { Scene, type SceneName } from "./scene";
import { Shared } from "./shared";

/**
 * Cabecera oscura de las páginas interiores. Tres formas: con el isotipo de
 * fondo, con una escena, o con la escena dentro de una pieza de color.
 */
export function PageHead({
  title,
  intro,
  back,
  scene,
  sceneClassName,
  panel,
  shared,
  className,
  children,
}: {
  title: string;
  intro: string;
  back?: { href: string; label: string };
  /** Escena a la derecha; en móvil pasa debajo del texto. */
  scene?: SceneName;
  sceneClassName?: string;
  /** Color y forma de la pieza que ocupa la mitad derecha. */
  panel?: string;
  /** Nombre con el que la escena llega desde otra página. */
  shared?: string;
  className?: string;
  children?: ReactNode;
}) {
  const art = scene && (
    <Scene
      name={scene}
      priority
      className={cn(
        panel
          ? "w-[88%] max-w-[24rem] nav:max-w-[36rem]"
          : "mx-auto max-w-[26rem] nav:-mr-[10%] nav:w-[110%] nav:max-w-none",
        sceneClassName,
      )}
    />
  );
  const figure = shared && art ? <Shared name={shared}>{art}</Shared> : art;

  return (
    <section
      className={cn(
        "on-dark relative overflow-hidden bg-ink text-white",
        panel
          ? "nav:flex nav:min-h-[clamp(27rem,38vw,36rem)] nav:items-center"
          : scene
            ? "pt-[clamp(2rem,3vw,3rem)] pb-[clamp(1rem,2vw,2rem)]"
            : "pt-[clamp(2.5rem,5vw,4.5rem)] pb-[clamp(3.5rem,6.5vw,6rem)]",
        className,
      )}
    >
      {!scene && <Watermark className="top-[-7rem] right-[-2%] h-[36rem]" />}
      <div
        className={cn(
          "wrap relative",
          scene && "grid items-center gap-x-10 gap-y-6",
          panel
            ? "py-10 nav:grid-cols-2"
            : scene && "nav:grid-cols-[1fr_1.05fr]",
        )}
      >
        <div className="flex flex-col items-start gap-[1.375rem]">
          {back && (
            <Link
              href={back.href}
              className="inline-flex min-h-11 items-center text-ash underline underline-offset-[5px] hover:text-white"
            >
              {back.label}
            </Link>
          )}
          <h1
            className={cn(
              "title-page max-w-[12em]",
              scene && "text-[clamp(2.375rem,4.8vw,4.5rem)]",
              panel &&
                "text-[clamp(1.875rem,9.4vw,2.375rem)] nav:text-[clamp(2.375rem,4.2vw,4rem)]",
            )}
          >
            {title}
          </h1>
          <p
            className={cn(
              "text-xl text-ash",
              scene ? "max-w-[27em]" : "max-w-[32em]",
            )}
          >
            {intro}
          </p>
          {children}
        </div>
        {!panel && figure}
      </div>
      {panel && (
        <div
          className={cn(
            "flex items-center justify-center overflow-hidden py-4 [--quarter:9rem] nav:absolute nav:inset-y-0 nav:right-0 nav:w-[46%] nav:[--quarter:clamp(18rem,30vw,32rem)]",
            panel,
          )}
        >
          {figure}
        </div>
      )}
    </section>
  );
}
