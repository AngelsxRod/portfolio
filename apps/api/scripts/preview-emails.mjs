// Guarda los correos de contacto como HTML para revisarlos en el navegador.
// Uso: pnpm --filter api build && pnpm --filter api emails:preview [origen del sitio]
import { mkdir, writeFile } from "node:fs/promises";
import { render } from "react-email";
import { ContactConfirmationEmail } from "../dist/contact/emails/contact-confirmation.js";
import { ContactRequestEmail } from "../dist/contact/emails/contact-request.js";

const site = process.argv[2] ?? "http://localhost:3002";
const out = new URL("../dist/emails/", import.meta.url);

await mkdir(out, { recursive: true });
for (const [name, email] of [
  [
    "solicitud",
    ContactRequestEmail({
      name: "María Prueba",
      email: "maria@example.com",
      phone: "+502 5555-1234",
      service: "Integración de Zoho CRM",
      message:
        "Tenemos los clientes en varias hojas de cálculo y se nos pasan seguimientos.\n\nQuisiéramos ordenar las ventas en Zoho antes de marzo.",
      site,
    }),
  ],
  ["confirmacion-es", ContactConfirmationEmail({ locale: "es", site })],
  ["confirmacion-en", ContactConfirmationEmail({ locale: "en", site })],
]) {
  const file = new URL(`${name}.html`, out);
  await writeFile(file, await render(email));
  console.log(file.href);
}
