import { createElement as h } from "react";
import { Button, Column, Section, Text } from "react-email";
import {
  button,
  color,
  EmailLayout,
  heading,
  paragraph,
  row,
  serif,
} from "./layout.js";

export const locales = ["es", "en"] as const;
export type EmailLocale = (typeof locales)[number];

const copy = {
  es: {
    subject: "Recibí tu solicitud",
    preview: "Gracias por escribirme. Esto es lo que sigue.",
    intro: "Gracias por escribirme. La leeré y te responderé a este correo.",
    next: "Qué sigue",
    steps: [
      ["Reviso lo que me contaste", "Si me falta algún dato, te lo pregunto."],
      ["Conversamos", "Vemos qué necesitas y si puedo ayudarte."],
      [
        "Te envío una propuesta",
        "Recibes el alcance y el precio por escrito antes de empezar.",
      ],
    ],
    more: "Si olvidaste algo, responde este correo y lo agrego.",
    button: "Ver trabajos",
    footer:
      "Recibes este correo porque alguien usó esta dirección en el formulario de contacto. Si no fuiste tú, puedes ignorarlo.",
  },
  en: {
    subject: "I received your request",
    preview: "Thank you for writing. Here is what comes next.",
    intro: "Thank you for writing. I will read it and reply to this email.",
    next: "What comes next",
    steps: [
      ["I review what you told me", "If anything is missing, I will ask."],
      ["We talk", "We go over what you need and whether I can help."],
      [
        "I send you a proposal",
        "You receive the scope and price in writing before we start.",
      ],
    ],
    more: "If you forgot something, reply to this email and I will add it.",
    button: "See work",
    footer:
      "You received this email because someone used this address in the contact form. If it was not you, you can ignore it.",
  },
} as const;

export const confirmationSubject = (locale: EmailLocale) =>
  copy[locale].subject;

/**
 * Confirmación para quien escribió. No repite nada de lo que se envió: así el
 * formulario no sirve para mandar textos ajenos a otras direcciones.
 */
export function ContactConfirmationEmail({
  locale,
  site,
}: {
  locale: EmailLocale;
  site: string;
}) {
  const t = copy[locale];
  return h(
    EmailLayout,
    {
      lang: locale,
      preview: t.preview,
      site,
      title: t.subject,
      intro: t.intro,
      image: `${site}/brand/email/contacto.jpg`,
      footer: t.footer,
    },
    h(
      "h2",
      { style: { ...heading, margin: "0 0 12px", fontSize: "24px" } },
      t.next,
    ),
    t.steps.map(([title, text], index) =>
      row(
        title,
        { borderTop: `1px solid ${color.line}` },
        h(
          Column,
          {
            style: {
              width: "48px",
              padding: "16px 0",
              fontFamily: serif,
              fontSize: "32px",
              lineHeight: "1",
              color: color.blue,
              verticalAlign: "top",
            },
          },
          index + 1,
        ),
        h(
          Column,
          { style: { padding: "16px 0" } },
          h(
            Text,
            { style: { ...paragraph, margin: "0", fontWeight: 600 } },
            title,
          ),
          h(
            Text,
            { style: { ...paragraph, margin: "0", color: color.soft } },
            text,
          ),
        ),
      ),
    ),
    h(
      Section,
      {
        style: { borderTop: `1px solid ${color.line}`, paddingTop: "24px" },
      },
      h(Text, { style: paragraph }, t.more),
      h(
        Button,
        { href: `${site}/${locale}/trabajos`, style: button },
        t.button,
      ),
    ),
  );
}
