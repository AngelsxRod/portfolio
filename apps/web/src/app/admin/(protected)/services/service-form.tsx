"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Input } from "@repo/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";
import { Textarea } from "@repo/ui/components/textarea";
import { FieldGroup } from "@repo/ui/components/field";
import { Alert, AlertDescription, AlertTitle } from "@repo/ui/components/alert";
import { toast } from "@repo/ui/components/sonner";
import { FormField } from "@/components/form-field";
import { publishCreated } from "@/components/admin/publish-created";
import { FormPage, FormSection } from "@/components/admin/form-page";
import { PublicationButton } from "@/components/admin/publication-button";
import { SaveMenu } from "@/components/admin/save-menu";
import { DiscardPendingButton } from "@/components/admin/discard-pending-button";
import {
  applyServerErrors,
  notifySessionExpired,
  positionField,
  requiredText,
  slugField,
  suggestSlug,
} from "@/lib/form";
import {
  type AdminService,
  type ServiceIcon,
  serviceIcons,
} from "@/lib/services";

function lines(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Usa hasta ${max.toLocaleString("es-GT")} caracteres.`);

const includesField = z.string().superRefine((value, ctx) => {
  const items = lines(value);
  const message =
    items.length > 12
      ? "Usa hasta 12 puntos."
      : items.some((item) => item.length > 160)
        ? "Cada punto debe tener hasta 160 caracteres."
        : new Set(items).size !== items.length
          ? "No repitas puntos."
          : null;
  if (message) ctx.addIssue({ code: "custom", message });
});

const schema = z.object({
  slug: slugField,
  icon: z.enum(Object.keys(serviceIcons) as [ServiceIcon, ...ServiceIcon[]]),
  titleEs: requiredText(120),
  titleEn: optionalText(120),
  summaryEs: optionalText(400),
  summaryEn: optionalText(400),
  descriptionEs: optionalText(10000),
  descriptionEn: optionalText(10000),
  includesEs: includesField,
  includesEn: includesField,
  position: positionField,
});

type Values = z.infer<typeof schema>;

export function ServiceForm({
  service,
  justCreated = false,
}: {
  service?: AdminService;
  justCreated?: boolean;
}) {
  const router = useRouter();
  const published = service?.status === "published";
  const [saved, setSaved] = useState(justCreated);
  // Un registro publicado se edita sobre sus cambios pendientes, si los hay.
  const current = service?.pending ?? service;
  const valuesOf = (source: typeof current): Values => ({
    slug: source?.slug ?? "",
    icon: source?.icon ?? "web",
    titleEs: source?.titleEs ?? "",
    titleEn: source?.titleEn ?? "",
    summaryEs: source?.summaryEs ?? "",
    summaryEn: source?.summaryEn ?? "",
    descriptionEs: source?.descriptionEs ?? "",
    descriptionEn: source?.descriptionEn ?? "",
    includesEs: source?.includesEs.join("\n") ?? "",
    includesEn: source?.includesEn.join("\n") ?? "",
    position: String(source?.position ?? 0),
  });
  const [slugEdited, setSlugEdited] = useState(Boolean(service));
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: valuesOf(current),
  });
  const saving = form.formState.isSubmitting;

  async function onSubmit(values: Values, publishNow = false) {
    setSaved(false);
    try {
      const response = await fetch(
        `/api/admin/services${service ? `/${service.id}` : ""}`,
        {
          method: service ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...values,
            includesEs: lines(values.includesEs),
            includesEn: lines(values.includesEn),
            position: Number(values.position),
          }),
        },
      );
      if (response.status === 401) return notifySessionExpired();
      const result = await response.json();
      if (!response.ok) {
        toast.error(result.message ?? "No se pudo guardar el servicio.", {
          description: result.fields?.form,
        });
        applyServerErrors(form, result.fields);
        return;
      }
      setSaved(true);
      if (!service) {
        const published =
          publishNow &&
          (await publishCreated("services", result.id, "Servicio", false));
        router.replace(
          `/admin/services/${result.id}/edit${published ? "" : "?saved=1"}`,
        );
      } else {
        if (publishNow)
          await publishCreated("services", service.id, "Servicio", false);
        router.refresh();
      }
    } catch {
      toast.error(
        "No se pudo conectar. Inténtalo de nuevo; tus cambios siguen en el formulario.",
      );
    }
  }

  return (
    <FormPage
      pending={Boolean(service?.pending)}
      actions={
        <>
          {service && published && service.pending && (
            <DiscardPendingButton
              resource="services"
              id={service.id}
              name={service.titleEs}
              onDiscarded={() => form.reset(valuesOf(service))}
            />
          )}
          {service && published && (
            <PublicationButton
              resource="services"
              id={service.id}
              name={service.titleEs}
              status="published"
              noun="Servicio"
              feminine={false}
            />
          )}
          <SaveMenu
            saving={saving}
            onPublish={form.handleSubmit((values) => onSubmit(values, true))}
            onDraft={form.handleSubmit((values) => onSubmit(values))}
          />
        </>
      }
      title={service ? "Editar servicio" : "Nuevo servicio"}
      description={
        published
          ? "Los cambios se guardan aparte: el sitio sigue mostrando la versión publicada hasta que publiques."
          : "Título en español y slug son obligatorios. Para publicarlo, completa los dos idiomas."
      }
      status={service?.status}
      feminine={false}
    >
      {saved && (
        <Alert role="status">
          <AlertTitle>
            {published ? "Cambios guardados" : "Borrador guardado"}
          </AlertTitle>
          <AlertDescription>
            {published
              ? "Los cambios se guardaron, pero el sitio sigue mostrando la versión publicada."
              : "Los cambios se guardaron correctamente."}
          </AlertDescription>
        </Alert>
      )}
      <form
        onSubmit={form.handleSubmit((values) => onSubmit(values))}
        noValidate
        className="space-y-6"
        aria-busy={saving}
      >
        <fieldset disabled={saving} className="min-w-0 space-y-8">
          <FormSection
            title="Contenido en español"
            description="Escríbelo para el cliente: qué problema resuelve y qué recibe."
          >
            <FieldGroup>
              <FormField control={form.control} name="titleEs" label="Título">
                {({ field, control }) => (
                  <Input
                    {...field}
                    {...control}
                    maxLength={120}
                    onChange={(event) => {
                      field.onChange(event);
                      if (!slugEdited)
                        form.setValue("slug", suggestSlug(event.target.value));
                    }}
                  />
                )}
              </FormField>
              <FormField
                control={form.control}
                name="summaryEs"
                label="Resumen"
                description="Una o dos frases para la tarjeta del servicio."
              >
                {({ field, control }) => (
                  <Textarea {...field} {...control} rows={3} maxLength={400} />
                )}
              </FormField>
              <FormField
                control={form.control}
                name="descriptionEs"
                label="Descripción"
                description="Se muestra en la página del servicio. Puedes escribir Markdown."
              >
                {({ field, control }) => (
                  <Textarea
                    {...field}
                    {...control}
                    rows={8}
                    maxLength={10000}
                  />
                )}
              </FormField>
              <FormField
                control={form.control}
                name="includesEs"
                label="Qué incluye"
                description="Un punto por línea: hasta 12, de 160 caracteres cada uno."
              >
                {({ field, control }) => (
                  <Textarea {...field} {...control} rows={6} />
                )}
              </FormField>
            </FieldGroup>
          </FormSection>
          <FormSection
            title="Contenido en inglés"
            description="Escríbelo para el cliente: qué problema resuelve y qué recibe."
          >
            <FieldGroup>
              <FormField control={form.control} name="titleEn" label="Título">
                {({ field, control }) => (
                  <Input {...field} {...control} maxLength={120} lang="en" />
                )}
              </FormField>
              <FormField
                control={form.control}
                name="summaryEn"
                label="Resumen"
                description="Una o dos frases para la tarjeta del servicio."
              >
                {({ field, control }) => (
                  <Textarea
                    {...field}
                    {...control}
                    rows={3}
                    maxLength={400}
                    lang="en"
                  />
                )}
              </FormField>
              <FormField
                control={form.control}
                name="descriptionEn"
                label="Descripción"
                description="Se muestra en la página del servicio. Puedes escribir Markdown."
              >
                {({ field, control }) => (
                  <Textarea
                    {...field}
                    {...control}
                    rows={8}
                    maxLength={10000}
                    lang="en"
                  />
                )}
              </FormField>
              <FormField
                control={form.control}
                name="includesEn"
                label="Qué incluye"
                description="Un punto por línea: hasta 12, de 160 caracteres cada uno."
              >
                {({ field, control }) => (
                  <Textarea {...field} {...control} rows={6} lang="en" />
                )}
              </FormField>
            </FieldGroup>
          </FormSection>
          <FormSection
            title="Dirección e icono"
            description="Cómo se identifica el servicio en el sitio."
          >
            <FieldGroup>
              <FormField
                control={form.control}
                name="slug"
                label="Slug"
                description="Parte final de la dirección, igual en los dos idiomas. Cambiarlo rompe los enlaces ya compartidos."
              >
                {({ field, control }) => (
                  <Input
                    {...field}
                    {...control}
                    maxLength={160}
                    onChange={(event) => {
                      setSlugEdited(true);
                      field.onChange(event);
                    }}
                  />
                )}
              </FormField>
              <FormField control={form.control} name="icon" label="Icono">
                {({ field, control }) => (
                  <Select
                    items={serviceIcons}
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger
                      {...control}
                      onBlur={field.onBlur}
                      className="w-full"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(serviceIcons).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </FormField>
            </FieldGroup>
          </FormSection>
          <FormSection title="Orden" description="Define qué aparece primero.">
            <FieldGroup>
              <FormField
                control={form.control}
                name="position"
                label="Posición"
                description="Los números menores aparecen primero."
              >
                {({ field, control }) => (
                  <Input
                    {...field}
                    {...control}
                    type="number"
                    min={0}
                    max={2147483647}
                    step={1}
                  />
                )}
              </FormField>
            </FieldGroup>
          </FormSection>
        </fieldset>
        <button type="submit" hidden />
      </form>
    </FormPage>
  );
}
