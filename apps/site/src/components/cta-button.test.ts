import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CtaAnchor, CtaButton } from "./cta-button";

vi.mock("@/i18n/navigation", () => ({ Link: "a" }));

describe("CtaButton", () => {
  it("renderiza un botón nativo", () => {
    const html = renderToStaticMarkup(
      createElement(CtaButton, { type: "submit" }, "Enviar"),
    );
    expect(html).toMatch(/^<button[^>]*type="submit"/);
  });

  it("deja un enlace como enlace, sin rol de botón", () => {
    const html = renderToStaticMarkup(
      createElement(
        CtaAnchor,
        { href: "https://example.com", target: "_blank", variant: "outline" },
        "WhatsApp",
      ),
    );
    expect(html).toMatch(/^<a /);
    expect(html).toContain('href="https://example.com"');
    expect(html).toContain('data-slot="button"');
    expect(html).not.toContain("role=");
    expect(html).not.toContain("tabindex");
  });
});
