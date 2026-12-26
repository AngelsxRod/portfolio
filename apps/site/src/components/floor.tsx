"use client";

import { useEffect, useRef } from "react";
import { cn } from "cn";
import { artBackground, type FloorArt } from "@/lib/floor/art";
import { FloorEngine } from "@/lib/floor/engine";

/**
 * Dibujo en baldosas que se ordenan al aparecer en pantalla. Es decorativo: el
 * texto contiguo dice lo mismo. Llena a su contenedor, que fija la altura.
 */
export function Floor({
  art,
  order,
  playful = false,
  className,
}: {
  art: FloorArt;
  /** Parte ordenada, de 0 a 1. Sin ella, se ordena solo al verse. */
  order?: number;
  /** Las baldosas giran al pasar el puntero o tocarlas. */
  playful?: boolean;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<FloorEngine>(null);
  const latest = useRef(order);
  const controlled = order !== undefined;

  useEffect(() => {
    const element = canvas.current!;
    const floor = new FloorEngine(element, art, latest.current ?? 0);
    engine.current = floor;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        timer = setTimeout(() => floor.setOrder(1, true), 300);
      },
      { threshold: 0.2 },
    );
    if (!controlled) observer.observe(element);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      floor.destroy();
    };
  }, [art, controlled]);

  useEffect(() => {
    latest.current = order;
    if (order !== undefined) engine.current?.setOrder(order);
  }, [order]);

  return (
    <span
      className={cn(
        "relative block overflow-hidden",
        artBackground[art],
        className,
      )}
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="absolute inset-0 block size-full"
        onPointerMove={
          playful
            ? (event) => {
                if (event.pointerType !== "touch")
                  engine.current?.nudge(event.clientX, event.clientY);
              }
            : undefined
        }
        onPointerDown={
          playful
            ? (event) => engine.current?.nudge(event.clientX, event.clientY)
            : undefined
        }
      />
    </span>
  );
}
