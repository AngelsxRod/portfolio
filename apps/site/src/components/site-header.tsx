"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@repo/ui/components/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@repo/ui/components/collapsible";
import { cn } from "cn";
import { Link, usePathname } from "@/i18n/navigation";
import { isCurrent, sections } from "@/lib/routes";
import { Logo } from "./brand";
import { CtaLink, ctaClass } from "./cta";

export function SiteHeader() {
  const t = useTranslations();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = (className: string, onNavigate?: () => void) =>
    sections.map(({ key, href }) => {
      const current = isCurrent(pathname, href);
      return (
        <li key={key}>
          <Link
            href={href}
            aria-current={current ? "page" : undefined}
            onClick={onNavigate}
            className={cn(
              "inline-flex items-center decoration-2 underline-offset-8 hover:underline",
              current && "underline decoration-sky",
              className,
            )}
          >
            {t(`nav.${key}`)}
          </Link>
        </li>
      );
    });

  return (
    <header className="on-dark relative z-20 border-b border-[#3a3e45] bg-ink text-white">
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
      >
        <div className="wrap flex items-center gap-8 py-[1.125rem]">
          <Link
            href="/"
            aria-label={t("common.home")}
            onClick={() => setOpen(false)}
            className="mr-auto inline-flex min-h-11 items-center"
          >
            <Logo onDark />
          </Link>
          <nav aria-label={t("common.mainNav")} className="hidden nav:block">
            <ul className="flex items-center gap-x-7 text-base">
              {links("min-h-11")}
              <li>
                <CtaLink href="/contacto">{t("common.quote")}</CtaLink>
              </li>
            </ul>
          </nav>
          <CollapsibleTrigger
            render={
              <Button
                className={ctaClass(
                  "outlineOnDark",
                  "min-h-11 px-4 nav:hidden",
                )}
              />
            }
          >
            {open ? t("common.closeMenu") : t("common.menu")}
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent className="absolute inset-x-0 top-full bg-ink pb-6 nav:hidden">
          <nav aria-label={t("common.mainNav")} className="wrap">
            <ul className="text-lg">
              {links("min-h-[3.25rem] w-full border-t border-[#3a3e45]", () =>
                setOpen(false),
              )}
              <li className="pt-4">
                <CtaLink
                  href="/contacto"
                  className="w-full"
                  onClick={() => setOpen(false)}
                >
                  {t("common.quote")}
                </CtaLink>
              </li>
            </ul>
          </nav>
        </CollapsibleContent>
      </Collapsible>
    </header>
  );
}
