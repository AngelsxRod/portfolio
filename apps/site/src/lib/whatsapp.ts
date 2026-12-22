/** Enlace de WhatsApp con el mensaje escrito; `null` sin un número válido. */
export function whatsappUrl(number: string | undefined, text: string) {
  const digits = number?.replace(/[\s()+-]/g, "") ?? "";
  if (!/^[0-9]{8,15}$/.test(digits)) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
