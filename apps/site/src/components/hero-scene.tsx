"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import azul from "@/assets/scenes/inicio-azul.webp";
import barra from "@/assets/scenes/inicio-barra.webp";
import base from "@/assets/scenes/inicio-base.webp";
import fondo from "@/assets/scenes/inicio-fondo.webp";
import frente from "@/assets/scenes/inicio-frente.webp";
import completa from "@/assets/scenes/inicio.webp";
import { cn } from "cn";

const layers: [name: string, src: StaticImageData][] = [
  ["fondo", fondo],
  ["barra", barra],
  ["base", base],
  ["azul", azul],
  ["frente", frente],
];

/** Si las capas tardan más, se muestra la escena terminada. */
const PATIENCE = 4000;

/** Ya se vio en esta visita: al volver al inicio no se repite. */
let played = false;

/**
 * La K se ordena al entrar: única animación del sitio que no responde a una
 * acción. Sin JavaScript o con «reducir movimiento», la escena sale terminada
 * (`hero-scene` en `site.css`).
 */
export function HeroScene({ className }: { className?: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const [state, setState] = useState(played ? "done" : "wait");

  useEffect(() => {
    if (played) return;
    let active = true;
    const finish = (next: "play" | "done") => {
      if (!active) return;
      active = false;
      played = true;
      setState(next);
    };
    const timer = setTimeout(() => finish("done"), PATIENCE);
    const images = [...(stage.current?.querySelectorAll("img") ?? [])];
    Promise.all(images.map((image) => image.decode())).then(
      () => finish("play"),
      () => finish("done"),
    );
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  return (
    <div
      ref={stage}
      data-state={state}
      className={cn("hero-scene relative aspect-[4/3]", className)}
    >
      {layers.map(([name, src]) => (
        <Image
          key={name}
          src={src}
          alt=""
          unoptimized
          loading="eager"
          data-layer={name}
          className="absolute inset-0 size-full"
        />
      ))}
      <Image
        src={completa}
        alt=""
        unoptimized
        loading="eager"
        fetchPriority="high"
        data-layer="completa"
        className="absolute inset-0 size-full"
      />
    </div>
  );
}
