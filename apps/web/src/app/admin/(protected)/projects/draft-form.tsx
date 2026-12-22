"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FormProvider, useForm, useFormContext } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Switch } from "@repo/ui/components/switch";
import { Textarea } from "@repo/ui/components/textarea";
import { FieldGroup } from "@repo/ui/components/field";
import { Alert, AlertTitle, AlertDescription } from "@repo/ui/components/alert";
import { toast } from "@repo/ui/components/sonner";
import { FormField } from "@/components/form-field";
import { publishCreated } from "@/components/admin/publish-created";
import { FormPage, FormSection } from "@/components/admin/form-page";
import { PublicationButton } from "@/components/admin/publication-button";
import { SaveMenu } from "@/components/admin/save-menu";
import { TagInput } from "@/components/admin/tag-input";
import { DiscardPendingButton } from "@/components/admin/discard-pending-button";
import {
  applyServerErrors,
  notifySessionExpired,
  optionalUrl,
  positionField,
  requiredText,
  slugField,
  suggestSlug,
} from "@/lib/form";
import type {
  DraftProject,
  PublishedProject,
  ProjectImage,
} from "@/lib/drafts";

import {
  imageDefaults,
  imagesShape,
  ProjectImages,
  useProjectImages,
} from "./project-images";

function technologyList(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

const schema = z.object({
  title: requiredText(200),
  slug: slugField,
  summary: z.string().trim().max(1000, "Usa hasta 1.000 caracteres."),
  description: z.string().trim().max(50000, "Usa hasta 50.000 caracteres."),
  demoUrl: optionalUrl,
  codeUrl: optionalUrl,
  projectType: z.string().trim().max(80, "Usa hasta 80 caracteres."),
  projectYear: z.string().trim().max(20, "Usa hasta 20 caracteres."),
  projectRole: z.string().trim().max(120, "Usa hasta 120 caracteres."),
  technologies: z.string().superRefine((value, ctx) => {
    const items = technologyList(value);
    if (items.length > 30)
      ctx.addIssue({ code: "custom", message: "Usa hasta 30 tecnologías." });
    else if (items.some((item) => item.length > 80))
      ctx.addIssue({
        code: "custom",
        message: "Cada tecnología debe tener entre 1 y 80 caracteres.",
      });
    else if (new Set(items).size !== items.length)
      ctx.addIssue({ code: "custom", message: "No repitas tecnologías." });
  }),
  showcase: z.boolean(),
  showcaseSummaryEs: z.string().trim().max(600, "Usa hasta 600 caracteres."),
  showcaseSummaryEn: z.string().trim().max(600, "Usa hasta 600 caracteres."),
  position: positionField,
  ...imagesShape,
});

type Values = z.infer<typeof schema>;

type Props = {
  draft?: DraftProject | PublishedProject;
  initialImages?: ProjectImage[];
  justCreated?: boolean;
  /** Tecnologías de otros proyectos, para añadirlas con un clic. */
  suggestions?: string[];
};

/** Un proyecto publicado se edita sobre sus cambios pendientes, si los hay. */
function textValues(
  source: Props["draft"] | NonNullable<PublishedProject["pending"]>,
) {
  return {
    title: source?.title ?? "",
    slug: source?.slug ?? "",
    summary: source?.summary ?? "",
    description: source?.description ?? "",
    demoUrl: source?.demoUrl ?? "",
    codeUrl: source?.codeUrl ?? "",
    projectType: source?.projectType ?? "",
    projectYear: source?.projectYear ?? "",
    projectRole: source?.projectRole ?? "",
    technologies: source?.technologies.join(", ") ?? "",
    showcase: source?.showcase ?? false,
    showcaseSummaryEs: source?.showcaseSummaryEs ?? "",
    showcaseSummaryEn: source?.showcaseSummaryEn ?? "",
    position: String(source?.position ?? 0),
  };
}

export function DraftForm({
  draft,
  initialImages = [],
  justCreated,
  suggestions = [],
}: Props) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      ...textValues(draft?.pending ?? draft),
      ...imageDefaults(initialImages),
    },
  });
  return (
    <FormProvider {...form}>
      <DraftFormBody
        draft={draft}
        justCreated={justCreated}
        suggestions={suggestions}
      />
    </FormProvider>
  );
}

function DraftFormBody({
  draft,
  justCreated = false,
  suggestions = [],
}: Omit<Props, "initialImages">) {
  const form = useFormContext<Values>();
  const router = useRouter();
  const creationKey = useRef<string | null>(null);
  const images = useProjectImages();
  const [projectId, setProjectId] = useState(draft?.id);
  const published = draft?.status === "published";
  const [saveError, setSaveError] = useState("");
  const [slugEdited, setSlugEdited] = useState(Boolean(draft));
  const [saved, setSaved] = useState(justCreated);
  const saving = form.formState.isSubmitting;

  async function onSubmit(values: Values, publishNow = false) {
    setSaveError("");
    setSaved(false);
    const body = {
      title: values.title,
      slug: values.slug,
      summary: values.summary,
      description: values.description,
      demoUrl: values.demoUrl,
      codeUrl: values.codeUrl,
      projectType: values.projectType,
      projectYear: values.projectYear,
      projectRole: values.projectRole,
      technologies: technologyList(values.technologies),
      showcase: values.showcase,
      showcaseSummaryEs: values.showcaseSummaryEs,
      showcaseSummaryEn: values.showcaseSummaryEn,
      position: Number(values.position),
    };
    try {
      let id = projectId;
      {
        if (!id && !creationKey.current)
          creationKey.current = crypto.randomUUID();
        const response = await fetch(
          `/api/admin/projects/drafts${id ? `/${id}` : ""}`,
          {
            method: id ? "PUT" : "POST",
            headers: {
              "Content-Type": "application/json",
              ...(!id && creationKey.current
                ? { "Idempotency-Key": creationKey.current }
                : {}),
            },
            body: JSON.stringify(body),
          },
        );
        if (response.status === 401) return notifySessionExpired();
        const result = await response.json();
        if (!response.ok) {
          toast.error(result.message ?? "No se pudo guardar el borrador.", {
            description: result.fields?.form,
          });
          applyServerErrors(form, result.fields);
          return;
        }
        id = result.id;
        setProjectId(id);
      }
      if (!id) throw new Error("No se pudo identificar el proyecto guardado.");
      await images.save(id);
      setSaved(true);
      if (!draft) {
        const published =
          publishNow &&
          (await publishCreated("projects", id, "Proyecto", false));
        router.replace(
          `/admin/projects/${id}/edit${published ? "" : "?saved=1"}`,
        );
      } else {
        if (publishNow) await publishCreated("projects", id, "Proyecto", false);
        router.refresh();
      }
    } catch (error) {
      const message =
        error instanceof Error && !(error instanceof TypeError)
          ? error.message
          : "No se pudo conectar. Inténtalo de nuevo; tus cambios siguen en el formulario.";
      setSaveError(message);
      toast.error(message);
    }
  }

  return (
    <FormPage
      pending={Boolean(draft?.pending)}
      actions={
        <>
          {draft && published && draft.pending && (
            <DiscardPendingButton
              resource="projects"
              id={draft.id}
              name={draft.title}
              onDiscarded={() =>
                form.reset({ ...form.getValues(), ...textValues(draft) })
              }
            />
          )}
          {draft && published && (
            <PublicationButton
              resource="projects"
              id={draft.id}
              name={draft.title}
              status="published"
              noun="Proyecto"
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
      title={
        draft
          ? published
            ? "Editar proyecto"
            : "Editar borrador"
          : "Nuevo borrador"
      }
      description={
        published
          ? "Los cambios de texto se guardan aparte y el sitio sigue mostrando la versión publicada hasta que publiques. Las imágenes se actualizan al guardar."
          : "Título y slug obligatorios. Si añades imágenes, describe cada una antes de guardar."
      }
      status={draft?.status}
      feminine={false}
    >
      {saveError && (
        <Alert role="alert">
          <AlertTitle>Guardado pendiente</AlertTitle>
          <AlertDescription>
            {saveError}{" "}
            <a
              href="/admin/login"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Abrir inicio de sesión
            </a>
          </AlertDescription>
        </Alert>
      )}
      {saved && (
        <Alert role="status">
          <AlertTitle>
            {published ? "Cambios guardados" : "Borrador guardado"}
          </AlertTitle>
          <AlertDescription>
            Los cambios se guardaron correctamente.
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
            title="Identidad"
            description="Cómo se llama el proyecto y en qué dirección se publica."
          >
            <FieldGroup>
              <FormField control={form.control} name="title" label="Título">
                {({ field, control }) => (
                  <Input
                    {...field}
                    {...control}
                    maxLength={200}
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
                name="slug"
                label="Slug"
                description="Identificador único con letras minúsculas, números y guiones. Puedes modificar la propuesta."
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
            </FieldGroup>
          </FormSection>
          <FormSection
            title="Contenido"
            description="Resumen y descripción en Markdown que se muestran en el sitio."
          >
            <FieldGroup>
              <FormField control={form.control} name="summary" label="Resumen">
                {({ field, control }) => (
                  <Textarea {...field} {...control} maxLength={1000} />
                )}
              </FormField>
              <FormField
                control={form.control}
                name="description"
                label="Descripción"
                description="Puedes escribir Markdown. El contenido se guarda como texto."
              >
                {({ field, control }) => (
                  <Textarea
                    {...field}
                    {...control}
                    maxLength={50000}
                    className="min-h-48 font-mono"
                  />
                )}
              </FormField>
            </FieldGroup>
          </FormSection>
          <FormSection
            title="Enlaces"
            description="Dónde ver el proyecto en funcionamiento y su código."
          >
            <FieldGroup>
              <FormField
                control={form.control}
                name="demoUrl"
                label="URL de la demo"
              >
                {({ field, control }) => (
                  <Input
                    {...field}
                    {...control}
                    type="url"
                    maxLength={2048}
                    placeholder="https://"
                  />
                )}
              </FormField>
              <FormField
                control={form.control}
                name="codeUrl"
                label="URL del código"
              >
                {({ field, control }) => (
                  <Input
                    {...field}
                    {...control}
                    type="url"
                    maxLength={2048}
                    placeholder="https://"
                  />
                )}
              </FormField>
            </FieldGroup>
          </FormSection>
          <FormSection
            title="Ficha del proyecto"
            description="Datos breves que se muestran en la ficha del detalle. Los vacíos no se muestran."
          >
            <FieldGroup>
              <FormField
                control={form.control}
                name="projectType"
                label="Tipo"
                description="Por ejemplo: sitio web corporativo, tienda en línea."
              >
                {({ field, control }) => (
                  <Input {...field} {...control} maxLength={80} />
                )}
              </FormField>
              <FormField control={form.control} name="projectYear" label="Año">
                {({ field, control }) => (
                  <Input {...field} {...control} maxLength={20} />
                )}
              </FormField>
              <FormField
                control={form.control}
                name="projectRole"
                label="Rol"
                description="Por ejemplo: diseño y desarrollo."
              >
                {({ field, control }) => (
                  <Input {...field} {...control} maxLength={120} />
                )}
              </FormField>
            </FieldGroup>
          </FormSection>
          <FormSection
            title="Tecnologías"
            description="Lo que usaste en el proyecto; se muestran en el sitio."
          >
            <FieldGroup>
              <FormField
                control={form.control}
                name="technologies"
                label="Tecnologías"
                description="Escribe una y presiona Enter o coma. Máximo 30."
              >
                {({ field, control }) => (
                  <TagInput
                    {...control}
                    value={technologyList(field.value)}
                    onChange={(next) => field.onChange(next.join(", "))}
                    suggestions={suggestions}
                    disabled={field.disabled}
                  />
                )}
              </FormField>
            </FieldGroup>
          </FormSection>
          <FormSection
            title="Caso de éxito"
            description="Cómo se presenta el proyecto a posibles clientes en el sitio comercial. No aparece en el portafolio."
          >
            <FieldGroup>
              <FormField
                control={form.control}
                name="showcase"
                label="Mostrar en el sitio comercial"
                description="Para publicarlo como caso necesitas el resumen comercial en los dos idiomas."
              >
                {({ field: { value, onChange, ...field }, control }) => (
                  <Switch
                    {...field}
                    {...control}
                    checked={value}
                    onCheckedChange={onChange}
                  />
                )}
              </FormField>
              <FormField
                control={form.control}
                name="showcaseSummaryEs"
                label="Resumen comercial en español"
                description="Qué necesitaba el cliente y qué obtuvo, sin términos técnicos."
              >
                {({ field, control }) => (
                  <Textarea {...field} {...control} rows={4} maxLength={600} />
                )}
              </FormField>
              <FormField
                control={form.control}
                name="showcaseSummaryEn"
                label="Resumen comercial en inglés"
              >
                {({ field, control }) => (
                  <Textarea
                    {...field}
                    {...control}
                    rows={4}
                    maxLength={600}
                    lang="en"
                  />
                )}
              </FormField>
            </FieldGroup>
          </FormSection>
          <FormSection
            title="Orden"
            description="Define qué proyecto aparece primero."
          >
            <FieldGroup>
              <FormField
                control={form.control}
                name="position"
                label="Posición"
                description="Los números menores aparecen primero en la lista."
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
        <FormSection
          title="Imágenes"
          titleId="images-title"
          description="Capturas del proyecto. Cada una necesita un texto alternativo; la destacada es la que se ve en la portada."
        >
          <ProjectImages editor={images} disabled={saving} />
        </FormSection>
        <button type="submit" hidden />
      </form>
    </FormPage>
  );
}
