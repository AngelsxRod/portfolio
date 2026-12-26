"use client";

import {
  cloneElement,
  type ComponentProps,
  isValidElement,
  type ReactElement,
} from "react";
import { Button } from "@repo/ui/components/button";
import { cn } from "cn";
import { Link } from "@/i18n/navigation";

const variants = {
  primary: "rounded-none rounded-br-[1.625rem] hover:bg-deep",
  /** Botón blanco sobre los fondos azules. */
  light: "rounded-none rounded-br-[1.625rem] bg-white text-ink hover:bg-pale",
  outline:
    "rounded-none border-2 border-ink bg-transparent text-ink hover:bg-ink hover:text-white",
  outlineOnDark:
    "rounded-none border-2 border-white bg-transparent text-white hover:bg-white hover:text-ink",
};

export type CtaVariant = keyof typeof variants;

type ButtonProps = ComponentProps<typeof Button>;
type Props = Record<string, unknown>;

/** Une las props del botón con las del enlace; los eventos se ejecutan ambos. */
function joinProps(button: Props, link: Props): Props {
  const joined: Props = { ...button, ...link };
  for (const [key, value] of Object.entries(button)) {
    const own = link[key];
    if (
      /^on[A-Z]/.test(key) &&
      typeof value === "function" &&
      typeof own === "function"
    )
      joined[key] = (...args: unknown[]) => {
        (own as (...a: unknown[]) => void)(...args);
        (value as (...a: unknown[]) => void)(...args);
      };
  }
  if (
    typeof link.className === "string" &&
    typeof button.className === "string"
  )
    joined.className = cn(button.className, link.className);
  return joined;
}

/**
 * Botón de acción: el `Button` de shadcn (tamaño `lg`) con las medidas y los
 * colores de la marca. Con `nativeButton={false}` y un enlace en `render`,
 * sigue siendo un enlace: se quitan el `role="button"` y el `tabIndex` que
 * pone Base UI, para que los lectores de pantalla lo anuncien como enlace.
 */
export function CtaButton({
  variant = "primary",
  className,
  render,
  nativeButton,
  ...props
}: Omit<ButtonProps, "variant" | "size" | "className"> & {
  variant?: CtaVariant;
  className?: string;
}) {
  const link =
    nativeButton === false && isValidElement(render)
      ? (buttonProps: Props) => {
          const element = render as ReactElement<Props>;
          return cloneElement(element, {
            ...joinProps(buttonProps, element.props),
            ref: buttonProps.ref,
            role: undefined,
            tabIndex: undefined,
          });
        }
      : render;
  return (
    <Button
      size="lg"
      nativeButton={nativeButton}
      render={link as ButtonProps["render"]}
      className={cn(
        "h-auto min-h-[3.375rem] px-6 py-2 text-base whitespace-normal text-center",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}

/** Enlace interno con forma de botón. */
export function CtaLink({
  variant,
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: CtaVariant }) {
  return (
    <CtaButton
      variant={variant}
      className={className}
      nativeButton={false}
      render={<Link {...props} />}
    >
      {children}
    </CtaButton>
  );
}

/** Enlace a otro sitio con forma de botón. */
export function CtaAnchor({
  variant,
  className,
  children,
  ...props
}: Omit<ComponentProps<"a">, "className"> & {
  variant?: CtaVariant;
  className?: string;
}) {
  return (
    <CtaButton
      variant={variant}
      className={className}
      nativeButton={false}
      render={<a {...props} />}
    >
      {children}
    </CtaButton>
  );
}
