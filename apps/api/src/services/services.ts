import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  Header,
  HttpCode,
  Injectable,
  Logger,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
  Req,
} from "@nestjs/common";
import { and, asc, count, eq, isNotNull } from "drizzle-orm";
import { Public, requireWebOrigin } from "../auth/auth.js";
import { type PageParams, paginate, pageParams } from "../common/pagination.js";
import { DatabaseService } from "../database.js";
import { serviceIcons, services } from "../db/schema.js";
import { invalid, projectId as uuid } from "../projects/drafts.js";

type ServiceIcon = (typeof serviceIcons)[number];

type ServiceInput = {
  slug: string;
  icon: ServiceIcon;
  titleEs: string;
  titleEn: string | null;
  summaryEs: string | null;
  summaryEn: string | null;
  descriptionEs: string | null;
  descriptionEn: string | null;
  includesEs: string[];
  includesEn: string[];
  position: number;
};

const allowed = [
  "slug",
  "icon",
  "titleEs",
  "titleEn",
  "summaryEs",
  "summaryEn",
  "descriptionEs",
  "descriptionEn",
  "includesEs",
  "includesEn",
  "position",
];

const order = [
  asc(services.position),
  asc(services.createdAt),
  asc(services.id),
];

/** Lo único que ve el público: sin estado, fechas ni cambios pendientes. */
const publicColumns = {
  id: services.id,
  slug: services.slug,
  icon: services.icon,
  titleEs: services.titleEs,
  titleEn: services.titleEn,
  summaryEs: services.summaryEs,
  summaryEn: services.summaryEn,
  descriptionEs: services.descriptionEs,
  descriptionEn: services.descriptionEn,
  includesEs: services.includesEs,
  includesEn: services.includesEn,
  position: services.position,
};

function serviceInput(body: unknown): ServiceInput {
  if (!body || typeof body !== "object" || Array.isArray(body))
    invalid({ form: "Se esperaba un objeto." });
  const data = body as Record<string, unknown>;
  const errors: Record<string, string> = {};
  if (Object.keys(data).some((key) => !allowed.includes(key)))
    errors.form = "La solicitud contiene campos no permitidos.";

  const text = (key: string, max: number, required = false) => {
    const value = data[key] ?? "";
    if (typeof value !== "string") {
      errors[key] = "Introduce texto válido.";
      return null;
    }
    const trimmed = value.trim();
    if ((required && !trimmed) || trimmed.length > max)
      errors[key] =
        `Usa ${required ? "entre 1 y" : "hasta"} ${max} caracteres.`;
    return trimmed || null;
  };
  const list = (key: string) => {
    const value = data[key] ?? [];
    if (
      !Array.isArray(value) ||
      value.length > 12 ||
      value.some((item) => typeof item !== "string")
    ) {
      errors[key] = "Usa una lista de hasta 12 textos.";
      return [];
    }
    const items = (value as string[]).map((item) => item.trim());
    if (items.some((item) => !item || item.length > 160))
      errors[key] = "Cada punto debe tener entre 1 y 160 caracteres.";
    else if (new Set(items).size !== items.length)
      errors[key] = "No repitas puntos.";
    return items;
  };

  const slug = text("slug", 160, true) ?? "";
  if (!errors.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))
    errors.slug = "Usa letras minúsculas, números y guiones entre palabras.";
  const icon = data.icon as ServiceIcon;
  if (!serviceIcons.includes(icon)) errors.icon = "Elige un icono de la lista.";
  const position = data.position ?? 0;
  if (
    typeof position !== "number" ||
    !Number.isInteger(position) ||
    position < 0 ||
    position > 2147483647
  )
    errors.position = "Introduce un entero entre 0 y 2147483647.";

  const input: ServiceInput = {
    slug,
    icon,
    titleEs: text("titleEs", 120, true) ?? "",
    titleEn: text("titleEn", 120),
    summaryEs: text("summaryEs", 400),
    summaryEn: text("summaryEn", 400),
    descriptionEs: text("descriptionEs", 10000),
    descriptionEn: text("descriptionEn", 10000),
    includesEs: list("includesEs"),
    includesEn: list("includesEn"),
    position: position as number,
  };
  if (Object.keys(errors).length) invalid(errors);
  return input;
}

/** El sitio comercial es bilingüe: publicar exige los dos idiomas completos. */
function requireContent(service: ServiceInput) {
  const errors: Record<string, string> = {};
  for (const [suffix, language] of [
    ["Es", "español"],
    ["En", "inglés"],
  ] as const) {
    if (!service[`title${suffix}`])
      errors[`title${suffix}`] = `Añade el título en ${language}.`;
    if (!service[`summary${suffix}`])
      errors[`summary${suffix}`] = `Añade el resumen en ${language}.`;
    if (!service[`description${suffix}`])
      errors[`description${suffix}`] = `Añade la descripción en ${language}.`;
    if (!service[`includes${suffix}`].length)
      errors[`includes${suffix}`] = `Añade qué incluye en ${language}.`;
  }
  if (Object.keys(errors).length)
    throw new BadRequestException({
      message: "Completa el servicio antes de publicarlo.",
      fields: errors,
    });
}

function handleWriteError(error: unknown): never {
  // Drizzle envuelve el error de PostgreSQL; solo se expone el conflicto conocido.
  const cause =
    error instanceof Error && "cause" in error ? error.cause : error;
  if (
    cause &&
    typeof cause === "object" &&
    "constraint" in cause &&
    cause.constraint === "services_slug_unique"
  )
    throw new ConflictException({
      message: "El slug ya está en uso.",
      fields: { slug: "Elige otro slug." },
    });
  throw error;
}

@Injectable()
export class ServicesService {
  private readonly logger = new Logger(ServicesService.name);

  constructor(private readonly database: DatabaseService) {}

  async list(params: PageParams) {
    const db = this.database.getDatabase();
    const [rows, [totals]] = await Promise.all([
      db
        .select()
        .from(services)
        .orderBy(...order)
        .limit(params.pageSize)
        .offset(params.offset),
      db.select({ total: count() }).from(services),
    ]);
    return paginate(rows, totals?.total ?? 0, params);
  }

  async listPublished(params: PageParams) {
    const db = this.database.getDatabase();
    const published = eq(services.status, "published");
    const [rows, [totals]] = await Promise.all([
      db
        .select(publicColumns)
        .from(services)
        .where(published)
        .orderBy(...order)
        .limit(params.pageSize)
        .offset(params.offset),
      db.select({ total: count() }).from(services).where(published),
    ]);
    return paginate(rows, totals?.total ?? 0, params);
  }

  async getPublished(slug: string) {
    const [row] = await this.database
      .getDatabase()
      .select(publicColumns)
      .from(services)
      .where(and(eq(services.slug, slug), eq(services.status, "published")))
      .limit(1);
    if (!row) throw new NotFoundException("Servicio no encontrado.");
    return row;
  }

  async get(id: string) {
    const [row] = await this.database
      .getDatabase()
      .select()
      .from(services)
      .where(eq(services.id, id))
      .limit(1);
    if (!row) throw new NotFoundException("Servicio no encontrado.");
    return row;
  }

  async create(input: ServiceInput) {
    try {
      const [row] = await this.database
        .getDatabase()
        .insert(services)
        .values({ ...input, status: "draft" })
        .returning();
      this.logger.log({ action: "service.created", serviceId: row?.id });
      return row!;
    } catch (error) {
      handleWriteError(error);
    }
  }

  async update(id: string, input: ServiceInput) {
    const { status } = await this.get(id);
    // Lo publicado no cambia: las ediciones quedan como cambios pendientes.
    return this.write(
      id,
      status,
      status === "published" ? { pending: input } : input,
      status === "published" ? "service.pending.saved" : "service.updated",
    );
  }

  async publish(id: string) {
    const current = await this.get(id);
    if (current.status === "draft") {
      requireContent(current);
      return this.write(
        id,
        "draft",
        { status: "published" },
        "service.published",
      );
    }
    const pending = this.pendingOf(current);
    requireContent(pending);
    return this.write(
      id,
      "published",
      { ...pending, pending: null },
      "service.pending.applied",
      true,
    );
  }

  discard(id: string) {
    return this.write(
      id,
      "published",
      { pending: null },
      "service.pending.discarded",
      true,
    );
  }

  async unpublish(id: string) {
    const current = await this.get(id);
    // Al retirar, el borrador es la última versión en la que se trabajó.
    return this.write(
      id,
      "published",
      { ...(current.pending ?? {}), pending: null, status: "draft" },
      "service.unpublished",
    );
  }

  private pendingOf(row: { pending: unknown }) {
    if (!row.pending) throw new NotFoundException("No hay cambios pendientes.");
    return row.pending as ServiceInput;
  }

  /** Escribe solo si el registro sigue en el estado esperado. */
  private async write(
    id: string,
    status: "draft" | "published",
    values: Partial<typeof services.$inferInsert>,
    action: string,
    requirePending = false,
  ) {
    try {
      const [row] = await this.database
        .getDatabase()
        .update(services)
        .set({ ...values, updatedAt: new Date() })
        .where(
          and(
            eq(services.id, id),
            eq(services.status, status),
            requirePending ? isNotNull(services.pending) : undefined,
          ),
        )
        .returning();
      if (!row)
        throw new NotFoundException(
          requirePending
            ? "No hay cambios pendientes."
            : "Servicio no encontrado.",
        );
      this.logger.log({ action, serviceId: row.id });
      return row;
    } catch (error) {
      handleWriteError(error);
    }
  }
}

type OriginRequest = { headers: { origin?: string } };

@Controller("admin/services")
export class AdminServicesController {
  constructor(private readonly services: ServicesService) {}

  @Get()
  @Header("Cache-Control", "no-store")
  list(@Query() query: Record<string, unknown>) {
    return this.services.list(pageParams(query));
  }

  @Get(":id")
  @Header("Cache-Control", "no-store")
  get(@Param("id") id: string) {
    return this.services.get(uuid(id));
  }

  @Post()
  @Header("Cache-Control", "no-store")
  create(@Body() body: unknown, @Req() request: OriginRequest) {
    requireWebOrigin(request.headers.origin);
    return this.services.create(serviceInput(body));
  }

  @Put(":id")
  @Header("Cache-Control", "no-store")
  update(
    @Param("id") id: string,
    @Body() body: unknown,
    @Req() request: OriginRequest,
  ) {
    requireWebOrigin(request.headers.origin);
    return this.services.update(uuid(id), serviceInput(body));
  }

  @Post(":id/publish")
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  publish(@Param("id") id: string, @Req() request: OriginRequest) {
    requireWebOrigin(request.headers.origin);
    return this.services.publish(uuid(id));
  }

  @Post(":id/discard")
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  discard(@Param("id") id: string, @Req() request: OriginRequest) {
    requireWebOrigin(request.headers.origin);
    return this.services.discard(uuid(id));
  }

  @Post(":id/unpublish")
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  unpublish(@Param("id") id: string, @Req() request: OriginRequest) {
    requireWebOrigin(request.headers.origin);
    return this.services.unpublish(uuid(id));
  }
}

@Controller("services")
export class PublicServicesController {
  constructor(private readonly services: ServicesService) {}

  @Public()
  @Get()
  @Header("Cache-Control", "no-store")
  list(@Query() query: Record<string, unknown>) {
    return this.services.listPublished(pageParams(query));
  }

  @Public()
  @Get(":slug")
  @Header("Cache-Control", "no-store")
  get(@Param("slug") slug: string) {
    return this.services.getPublished(slug);
  }
}
