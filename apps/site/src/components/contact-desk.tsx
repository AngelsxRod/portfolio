"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { ContactForm } from "./contact-form";
import { Floor } from "./floor";

/** Formulario junto a un sobre que se ordena conforme se llena. */
export function ContactDesk({
  head,
  note,
  chat,
  ...form
}: Omit<ComponentProps<typeof ContactForm>, "onProgress"> & {
  head: ReactNode;
  note: ReactNode;
  chat: ReactNode;
}) {
  const [progress, setProgress] = useState(0);
  return (
    <section className="grid md:grid-cols-[1.45fr_1fr]">
      <div className="pad min-w-0">
        {head}
        <div className="mt-8 max-w-[49rem]">
          <ContactForm {...form} onProgress={setProgress} />
          {note}
        </div>
      </div>
      <div className="flex min-w-0 flex-col max-md:contents">
        <Floor
          art="letter"
          order={0.55 + 0.45 * progress}
          className="h-[10.5rem] max-md:order-first md:h-auto md:min-h-[19rem] md:flex-1"
        />
        {chat}
      </div>
    </section>
  );
}
