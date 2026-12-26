import type { ComponentProps, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { cn } from "cn";
import { Link } from "@/i18n/navigation";
import { CtaAnchor, type CtaVariant } from "./cta-button";

export { CtaButton, CtaLink, type CtaVariant } from "./cta-button";

/** Enlace externo: abre otra pestaña y lo anuncia. Con `variant`, es un botón. */
export function ExternalLink({
  href,
  className,
  variant,
  children,
}: {
  href: string;
  className?: string;
  variant?: CtaVariant;
  children: ReactNode;
}) {
  const t = useTranslations("common");
  const content = (
    <>
      {children}
      <span className="sr-only"> {t("newTab")}</span>
    </>
  );
  if (variant)
    return (
      <CtaAnchor
        variant={variant}
        className={className}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {content}
      </CtaAnchor>
    );
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {content}
    </a>
  );
}

export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "inline-flex min-h-11 items-center font-semibold underline decoration-2 underline-offset-[5px] hover:decoration-4",
        className,
      )}
      {...props}
    />
  );
}
