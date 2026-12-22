import { Button, Column, Link, Row, Section, Text } from "react-email";
import type { ContactMessage } from "../contact.js";
import {
  button,
  color,
  EmailLayout,
  heading,
  outlineButton,
  paragraph,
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
    [
      "Correo",
      <Link key="correo" href={mailto} style={link}>
        {email}
      </Link>,
    ] as const,
    [
      "Teléfono",
      <Link
        key="telefono"
        href={`tel:${phone.replace(/[^0-9+]/g, "")}`}
        style={link}
      >
        {phone}
      </Link>,
    ] as const,
  ];

  return (
    <EmailLayout
      lang="es"
      preview={message.slice(0, 140)}
      site={site}
      title={service ? "Nueva solicitud" : "Nuevo mensaje"}
      intro={`${name} te escribió desde el formulario de contacto.`}
      footer="Al responder este correo, tu respuesta le llega directamente a quien escribió."
    >
      {rows.map(([label, value]) => (
        <Row key={label} style={{ borderBottom: `1px solid ${color.line}` }}>
          <Column
            style={{
              width: "110px",
              padding: "12px 0",
              fontSize: "15px",
              color: color.soft,
              verticalAlign: "top",
            }}
          >
            {label}
          </Column>
          <Column
            style={{
              padding: "12px 0",
              fontSize: "16px",
              fontWeight: 600,
              color: color.ink,
            }}
          >
            {value}
          </Column>
        </Row>
      ))}
      <h2 style={{ ...heading, margin: "32px 0 12px", fontSize: "22px" }}>
        Qué quiere resolver
      </h2>
      <Section
        style={{
          backgroundColor: color.mist,
          borderRadius: "4px",
          padding: "20px 22px",
        }}
      >
        <Text style={{ ...paragraph, margin: "0", whiteSpace: "pre-wrap" }}>
          {message}
        </Text>
      </Section>
      <Section style={{ paddingTop: "28px" }}>
        <Button href={mailto} style={{ ...button, margin: "0 10px 10px 0" }}>
          Responder por correo
        </Button>
        <Button
          href={`https://wa.me/${whatsappNumber(phone)}`}
          style={outlineButton}
        >
          Abrir WhatsApp
        </Button>
      </Section>
    </EmailLayout>
  );
}
