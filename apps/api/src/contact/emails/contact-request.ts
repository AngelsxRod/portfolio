import { createElement as h } from "react";
import { Button, Column, Link, Section, Text } from "react-email";
import type { ContactMessage } from "../contact.js";
import {
  button,
  color,
  EmailLayout,
  heading,
  outlineButton,
  paragraph,
  row,
} from "./layout.js";

/** Los números de ocho dígitos son de Guatemala. */
export function whatsappNumber(phone: string) {
  const digits = phone.replace(/[^0-9]/g, "");
  return digits.length === 8 ? `502${digits}` : digits;
}

/** Aviso para Kaled con los datos de quien escribió. */
export function ContactRequestEmail({
  name,
  email,
  phone,
  message,
  service,
  site,
}: ContactMessage & { site?: string }) {
  const subject = encodeURIComponent(
    service ? `Tu solicitud: ${service}` : "Tu mensaje",
  );
  const mailto = `mailto:${encodeURIComponent(email)}?subject=${subject}`;
  const link = { color: color.blue, textDecoration: "underline" };
  const rows = [
    ...(service ? [["Servicio", service] as const] : []),
    ["Correo", h(Link, { href: mailto, style: link }, email)] as const,
    [
      "Teléfono",
      h(
        Link,
        { href: `tel:${phone.replace(/[^0-9+]/g, "")}`, style: link },
        phone,
      ),
    ] as const,
  ];

  return h(
    EmailLayout,
    {
      lang: "es",
      preview: message.slice(0, 140),
      site,
      title: service ? "Nueva solicitud" : "Nuevo mensaje",
      intro: `${name} te escribió desde el formulario de contacto.`,
      footer:
        "Al responder este correo, tu respuesta le llega directamente a quien escribió.",
    },
    rows.map(([label, value]) =>
      row(
        label,
        { borderBottom: `1px solid ${color.line}` },
        h(
          Column,
          {
            style: {
              width: "110px",
              padding: "12px 0",
              fontSize: "15px",
              color: color.soft,
              verticalAlign: "top",
            },
          },
          label,
        ),
        h(
          Column,
          {
            style: {
              padding: "12px 0",
              fontSize: "16px",
              fontWeight: 600,
              color: color.ink,
            },
          },
          value,
        ),
      ),
    ),
    h(
      "h2",
      { style: { ...heading, margin: "32px 0 12px", fontSize: "22px" } },
      "Qué quiere resolver",
    ),
    h(
      Section,
      {
        style: {
          backgroundColor: color.mist,
          borderRadius: "4px",
          padding: "20px 22px",
        },
      },
      h(
        Text,
        { style: { ...paragraph, margin: "0", whiteSpace: "pre-wrap" } },
        message,
      ),
    ),
    h(
      Section,
      { style: { paddingTop: "28px" } },
      h(
        Button,
        { href: mailto, style: { ...button, margin: "0 10px 10px 0" } },
        "Responder por correo",
      ),
      h(
        Button,
        {
          href: `https://wa.me/${whatsappNumber(phone)}`,
          style: outlineButton,
        },
        "Abrir WhatsApp",
      ),
    ),
  );
}
