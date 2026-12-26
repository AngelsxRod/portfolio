"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { Alert, AlertDescription, AlertTitle } from "@repo/ui/components/alert";
import { Field, FieldError } from "@repo/ui/components/field";
import { FormField } from "@repo/ui/components/form-field";
import { Input } from "@repo/ui/components/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@repo/ui/components/native-select";
import { toast } from "@repo/ui/components/sonner";
import { Textarea } from "@repo/ui/components/textarea";
import { applyServerErrors } from "@repo/ui/lib/form";
import { trackEvent } from "@/lib/analytics";
import {
  contactSchema,
  type ContactValues,
  serverFieldErrors,
} from "@/lib/contact-schema";
import { CtaButton } from "./cta";
import { SiteCard } from "./site-card";

const inputClass =
  "h-auto min-h-[3.375rem] rounded-none border-2 px-3.5 py-3 text-base md:text-base";

/** Campos obligatorios que escribe el visitante. */
const required = ["name", "email", "phone", "message"] as const;

/** `value` llega al correo de Kaled; `label` es lo que lee el visitante. */
export type ServiceOption = { value: string; label: string };

export function ContactForm({
  siteKey,
  services,
  initialService,
  hasWhatsapp,
  onProgress,
}: {
  siteKey: string | null;
  services: ServiceOption[];
  initialService: string;
  hasWhatsapp: boolean;
  /** Parte de los campos obligatorios ya completa, de 0 a 1. */
  onProgress?: (progress: number) => void;
}) {
  const t = useTranslations("contactForm");
  const locale = useLocale();
  const schema = useMemo(() => contactSchema(t), [t]);
  const turnstile = useRef<TurnstileInstance>(null);
  const [sent, setSent] = useState(false);
  const form = useForm<ContactValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      service: initialService,
      message: "",
      turnstileToken: "",
    },
  });

  const values = useWatch({ control: form.control, name: required });
  const progress = sent
    ? 1
    : required.filter(
        (name, index) => schema.shape[name].safeParse(values[index]).success,
      ).length / required.length;
  useEffect(() => onProgress?.(progress), [onProgress, progress]);

  if (!siteKey)
    return (
      <Alert className="p-5 text-base">
        <AlertTitle>{t("unavailableTitle")}</AlertTitle>
        <AlertDescription className="text-base">
          {hasWhatsapp ? t("unavailableChat") : t("unavailableText")}
        </AlertDescription>
      </Alert>
    );

  if (sent)
    return (
      <SiteCard
        role="status"
        className="items-start gap-4 rounded-none bg-pale p-[clamp(1.5rem,3vw,2.5rem)]"
      >
        <h2 className="title-block">{t("sentTitle")}</h2>
        <p>{t("sentText")}</p>
        <CtaButton
          variant="outline"
          onClick={() => {
            form.reset();
            setSent(false);
          }}
        >
          {t("sentAgain")}
        </CtaButton>
      </SiteCard>
    );

  async function onSubmit({ service, ...values }: ContactValues) {
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          locale,
          ...(service && { service }),
        }),
      });
      if (response.ok) {
        // Solo el servicio elegido: nunca datos personales.
        trackEvent("generate_lead", { service: service || "sin definir" });
        setSent(true);
        return;
      }
      const result = (await response.json().catch(() => ({}))) as {
        fields?: Record<string, string>;
      };
      applyServerErrors(form, serverFieldErrors(result.fields, t));
      toast.error(
        response.status === 503
          ? hasWhatsapp
            ? t("unavailableChat")
            : t("unavailableText")
          : result.fields
            ? t("review")
            : t("failed"),
      );
    } catch {
      toast.error(t("network"));
    }
    // Los tokens de Turnstile son de un solo uso.
    turnstile.current?.reset();
    form.setValue("turnstileToken", "");
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="grid gap-x-5 gap-y-6 sm:grid-cols-2 [&_[data-slot=field-label]]:text-base [&_[data-slot=field-label]]:font-semibold"
    >
      <FormField control={form.control} name="name" label={t("name")}>
        {({ field, control }) => (
          <Input
            {...field}
            {...control}
            className={inputClass}
            autoComplete="name"
            maxLength={120}
            required
          />
        )}
      </FormField>
      <FormField control={form.control} name="email" label={t("email")}>
        {({ field, control }) => (
          <Input
            {...field}
            {...control}
            className={inputClass}
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />
        )}
      </FormField>
      <FormField control={form.control} name="phone" label={t("phone")}>
        {({ field, control }) => (
          <Input
            {...field}
            {...control}
            className={inputClass}
            type="tel"
            autoComplete="tel"
            maxLength={40}
            required
          />
        )}
      </FormField>
      {services.length > 0 && (
        <FormField control={form.control} name="service" label={t("service")}>
          {({ field, control }) => (
            <NativeSelect
              {...field}
              {...control}
              className="w-full [&>select]:h-[3.375rem] [&>select]:rounded-none [&>select]:border-2 [&>select]:pl-3.5 [&>select]:text-base"
            >
              <NativeSelectOption value="">
                {t("serviceUnknown")}
              </NativeSelectOption>
              {services.map(({ value, label }) => (
                <NativeSelectOption key={value} value={value}>
                  {label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </FormField>
      )}
      <div className="sm:col-span-full">
        <FormField control={form.control} name="message" label={t("message")}>
          {({ field, control }) => (
            <Textarea
              {...field}
              {...control}
              className={`${inputClass} min-h-40`}
              rows={6}
              maxLength={4000}
              required
            />
          )}
        </FormField>
      </div>
      <Controller
        control={form.control}
        name="turnstileToken"
        render={({ field, fieldState }) => (
          // Sin etiqueta: el control es el propio desafío de Turnstile. Con un
          // token válido se oculta; vuelve si caduca, falla o se reinicia.
          <Field
            data-invalid={fieldState.invalid}
            className={field.value ? "hidden" : "gap-0 sm:col-span-full"}
          >
            <Turnstile
              ref={turnstile}
              siteKey={siteKey}
              options={{ language: locale, theme: "light" }}
              onSuccess={(token) =>
                form.setValue("turnstileToken", token, {
                  shouldValidate: true,
                })
              }
              onExpire={() => form.setValue("turnstileToken", "")}
              onError={() => form.setValue("turnstileToken", "")}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <div className="sm:col-span-full">
        <CtaButton
          type="submit"
          className="max-sm:w-full"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? t("sending") : t("send")}
        </CtaButton>
      </div>
    </form>
  );
}
