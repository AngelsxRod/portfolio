import {
  Body,
  Controller,
  HttpCode,
  Inject,
  Injectable,
  Logger,
  Post,
  Req,
  ServiceUnavailableException,
} from "@nestjs/common";
import { render } from "react-email";
import { Resend } from "resend";
import { Public, requireContactOrigin } from "../auth/auth.js";
import { invalid } from "../projects/drafts.js";
import {
  ContactConfirmationEmail,
  confirmationSubject,
  type EmailLocale,
  locales,
} from "./emails/contact-confirmation.js";
import { ContactRequestEmail } from "./emails/contact-request.js";

export type ContactMessage = {
  name: string;
  email: string;
  phone: string;
  message: string;
  /** Servicio de interés elegido en el sitio comercial. */
  service?: string;
};

const allowed = [
  "name",
  "email",
  "phone",
  "message",
  "service",
  "locale",
  "turnstileToken",
];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function contactInput(body: unknown) {
  if (!body || typeof body !== "object" || Array.isArray(body))
    invalid({ form: "Se esperaba un objeto." });
  const data = body as Record<string, unknown>;
  const errors: Record<string, string> = {};
  if (Object.keys(data).some((key) => !allowed.includes(key)))
    errors.form = "La solicitud contiene campos no permitidos.";

  const read = (key: string, min: number, max: number) => {
    const value = data[key];
    const trimmed = typeof value === "string" ? value.trim() : "";
    if (trimmed.length < min || trimmed.length > max)
      errors[key] = `Usa entre ${min} y ${max} caracteres.`;
    return trimmed;
  };

  const name = read("name", 1, 120);
  const email = read("email", 1, 254);
  if (!errors.email && !emailPattern.test(email))
    errors.email = "Introduce un correo válido.";
  const phone = read("phone", 1, 40);
  if (
    !errors.phone &&
    (!/^\+?[0-9 ()-]+$/.test(phone) ||
      !/^[0-9]{8,15}$/.test(phone.replace(/[^0-9]/g, "")))
  )
    errors.phone = "Introduce un teléfono válido de entre 8 y 15 dígitos.";
  const message = read("message", 10, 4000);
  // Va en el asunto del correo: una sola línea.
  const service =
    typeof data.service === "string" ? data.service.trim() : data.service;
  if (
    service !== undefined &&
    (typeof service !== "string" ||
      service.length > 120 ||
      /\p{Cc}/u.test(service))
  )
    errors.service = "Elige un servicio de la lista.";
  const locale = (data.locale ?? "es") as EmailLocale;
  if (!locales.includes(locale)) errors.locale = "Idioma no admitido.";
  const token =
    typeof data.turnstileToken === "string" ? data.turnstileToken : "";
  if (!token || token.length > 2048)
    errors.turnstileToken = "Completa la verificación.";

  if (Object.keys(errors).length > 0) invalid(errors);
  return {
    message: {
      name,
      email,
      phone,
      message,
      ...(service ? { service: service as string } : {}),
    },
    token,
    locale,
  };
}

/** Datos de envío; responde 503 mientras falte alguno. */
function mailConfig() {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from)
    throw new ServiceUnavailableException(
      "El envío de mensajes todavía no está configurado.",
    );
  return { resend: new Resend(apiKey), to, from };
}

/** Valida el token de Cloudflare Turnstile en el servidor. */
@Injectable()
export class TurnstileService {
  async verify(token: string, remoteIp?: string) {
    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (!secret)
      throw new ServiceUnavailableException(
        "TURNSTILE_SECRET_KEY is not configured",
      );
    const body = new URLSearchParams({ secret, response: token });
    if (remoteIp) body.set("remoteip", remoteIp);
    try {
      // El compilador de Vercel resuelve `Response` sin los tipos de Node.
      const response = (await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          body,
          signal: AbortSignal.timeout(8000),
        },
      )) as unknown as {
        ok: boolean;
        status: number;
        json(): Promise<unknown>;
      };
      if (!response.ok) throw new Error(`siteverify ${response.status}`);
      const result = (await response.json()) as { success?: boolean };
      return result.success === true;
    } catch (error) {
      new Logger("Turnstile").error(error);
      throw new ServiceUnavailableException(
        "No se pudo verificar el mensaje. Inténtalo de nuevo.",
      );
    }
  }
}

/** Entrega los mensajes del formulario por correo con Resend. */
@Injectable()
export class ContactMailer {
  async send(contact: ContactMessage) {
    const { name, email, phone, message, service } = contact;
    const { resend, to, from } = mailConfig();
    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: email,
      subject: (service
        ? `Cotización de ${name}: ${service}`
        : `Mensaje de contacto de ${name}`
      ).slice(0, 200),
      html: await render(
        ContactRequestEmail({ ...contact, site: process.env.SITE_ORIGIN }),
      ),
      text: `Nombre: ${name}\nCorreo: ${email}\nTeléfono: ${phone}\n${service ? `Servicio: ${service}\n` : ""}\n${message}`,
    });
    if (error) {
      new Logger("ContactMailer").error(error);
      throw new ServiceUnavailableException(
        "No se pudo enviar el mensaje. Inténtalo de nuevo.",
      );
    }
  }

  /** Avisa a quien escribió que su solicitud llegó, con la marca del sitio. */
  async confirm(email: string, locale: EmailLocale, site: string) {
    const { resend, to, from } = mailConfig();
    const template = ContactConfirmationEmail({ locale, site });
    const { error } = await resend.emails.send({
      from: `Kaled <${/<([^>]+)>/.exec(from)?.[1] ?? from}>`,
      to: email,
      replyTo: to,
      subject: confirmationSubject(locale),
      html: await render(template),
      text: await render(template, { plainText: true }),
    });
    if (error) throw new Error(error.message);
  }
}

@Controller("contact")
export class ContactController {
  constructor(
    @Inject(TurnstileService) private readonly turnstile: TurnstileService,
    @Inject(ContactMailer) private readonly mailer: ContactMailer,
  ) {}

  @Post()
  @Public()
  @HttpCode(202)
  async send(
    @Req()
    request: {
      headers: { origin?: string; "x-contact-client-ip"?: string };
    },
    @Body() body: unknown,
  ) {
    requireContactOrigin(request.headers.origin);
    const { message, token, locale } = contactInput(body);
    const human = await this.turnstile.verify(
      token,
      request.headers["x-contact-client-ip"],
    );
    if (!human)
      invalid({ turnstileToken: "No se pudo verificar que seas una persona." });
    await this.mailer.send(message);
    const site = process.env.SITE_ORIGIN;
    if (site && request.headers.origin === site)
      try {
        await this.mailer.confirm(message.email, locale, site);
      } catch (error) {
        // La solicitud ya llegó: no se le pide a la persona que la repita.
        new Logger("ContactMailer").error(error);
      }
    return { ok: true };
  }
}
