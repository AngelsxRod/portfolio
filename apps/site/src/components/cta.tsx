import type { ComponentProps, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@repo/ui/components/button";
import { cn } from "cn";
import { Link } from "@/i18n/navigation";

const variants = {
  primary: "",
  /** Botón blanco sobre el cierre azul. */
  light: "bg-white text-ink hover:bg-pale",
  outline: "border-ink bg-transparent text-ink hover:bg-ink hover:text-white",
  outlineOnDark:
    "border-white bg-transparent text-white hover:bg-white hover:text-ink",
};

export type CtaVariant = keyof typeof variants;

export const ctaClass = (variant: CtaVariant = "primary", className?: string) =>
  cn(
    buttonVariants({ size: "lg" }),
    "h-auto min-h-[3.125rem] rounded-[4px] px-6 py-2 text-base whitespace-normal text-center",
    variants[variant],
    className,
  );

export function CtaLink({
  variant,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: CtaVariant }) {
  return <Link className={ctaClass(variant, className)} {...props} />;
}

/** Enlace externo: abre otra pestaña y lo anuncia. */
export function ExternalLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const t = useTranslations("common");
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
      <span className="sr-only"> {t("newTab")}</span>
    </a>
  );
}

export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "inline-flex min-h-11 items-center font-semibold text-blue underline underline-offset-[5px] hover:text-deep",
        className,
      )}
      {...props}
    />
  );
}
