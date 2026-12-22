import type { ReactNode } from "react";
import { cn } from "cn";
import { Link } from "@/i18n/navigation";
import { Watermark } from "./brand";
import { Scene, type SceneName } from "./scene";

/** Cabecera oscura de las páginas interiores. */
export function PageHead({
  title,
  intro,
  back,
  scene,
  sceneClassName,
  plain = false,
  className,
  children,
}: {
  title: string;
  intro: string;
  back?: { href: string; label: string };
  /** Escena a la derecha; en móvil pasa debajo del texto. */
  scene?: SceneName;
  sceneClassName?: string;
  /** Sin escena ni isotipo de fondo. */
  plain?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <section
      className={cn(
        "on-dark relative overflow-hidden bg-ink text-white",
        scene
          ? "py-[clamp(2rem,3vw,3rem)]"
          : "pt-[clamp(2.5rem,5vw,4.5rem)] pb-[clamp(3.5rem,6.5vw,6rem)]",
        className,
      )}
    >
      {!scene && !plain && (
        <Watermark className="top-[-35%] right-[-2%] h-[170%]" />
      )}
      <div
        className={cn(
          "wrap relative",
          scene &&
            "grid items-center gap-x-10 gap-y-4 nav:grid-cols-[1.1fr_1fr]",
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
              scene && "text-[clamp(2.375rem,4.8vw,4.25rem)]",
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
        {scene && (
          <Scene
            name={scene}
            priority
            className={cn(
              "mx-auto max-w-[24rem] nav:max-w-[38rem]",
              sceneClassName,
            )}
          />
        )}
      </div>
    </section>
  );
}
