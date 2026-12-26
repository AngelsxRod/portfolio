"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@repo/ui/components/collapsible";
import { cn } from "cn";
import { Link, usePathname } from "@/i18n/navigation";
import { isCurrent, sections } from "@/lib/routes";
import { Logo } from "./brand";
import { LanguageSwitch } from "./language-switch";

/** Cada enlace es una baldosa de la fila; la página actual va en blanco. */
const cell =
  "flex items-center whitespace-nowrap px-[clamp(0.625rem,1.6vw,1.625rem)] font-semibold max-[22.5rem]:px-1.5 hover:bg-ink-3 focus-visible:-outline-offset-4!";

export function SiteHeader() {
  const t = useTranslations();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const links = (className: string) =>
    sections.map(({ key, href }) => (
      <li key={key} className="flex">
        <Link
          href={href}
          aria-current={isCurrent(pathname, href) ? "page" : undefined}
          onClick={close}
          className={cn(
            cell,
            "aria-[current]:bg-white aria-[current]:text-ink",
            className,
          )}
        >
          {t(`nav.${key}`)}
        </Link>
      </li>
    ));

  return (
    <header className="on-dark sticky top-0 z-20 bg-ink text-white">
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        onKeyDown={(event) => {
          if (event.key === "Escape") close();
        }}
      >
        <div className="flex h-16 items-stretch nav:h-[4.75rem]">
          <Link
            href="/"
            aria-label={t("common.home")}
            onClick={close}
            className={cn(cell, "mr-auto pl-[clamp(0.875rem,3.2vw,3rem)]")}
          >
            <Logo onDark />
          </Link>
          <nav aria-label={t("common.mainNav")} className="hidden nav:flex">
            <ul className="flex">{links("")}</ul>
          </nav>
          <LanguageSwitch className={cn(cell, "max-nav:hidden")} />
          <CollapsibleTrigger className={cn(cell, "cursor-pointer nav:hidden")}>
            {open ? t("common.close") : t("common.menu")}
          </CollapsibleTrigger>
          <Link
            href="/contacto"
            onClick={close}
            className={cn(
              cell,
              "bg-blue text-[0.9375rem] hover:bg-deep max-[25rem]:whitespace-normal max-[25rem]:leading-tight nav:text-[length:inherit]",
            )}
          >
            {t("common.quote")}
          </Link>
        </div>
        <CollapsibleContent className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain bg-ink nav:hidden">
          <nav aria-label={t("common.mainNav")}>
            <ul>
              {links(
                "min-h-[4.5rem] px-[clamp(1.25rem,3.2vw,3rem)] max-[22.5rem]:px-5 w-full border-t border-ink-3 font-display text-[1.75rem] font-extrabold tracking-[-0.02em]",
              )}
            </ul>
          </nav>
          <div className="flex border-y border-ink-3">
            <LanguageSwitch
              full
              className="gut flex min-h-14 w-full items-center font-semibold"
            />
          </div>
        </CollapsibleContent>
      </Collapsible>
    </header>
  );
}
