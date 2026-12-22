import "reflect-metadata";
import { randomBytes, randomUUID, createHash } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Test } from "@nestjs/testing";
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq, inArray } from "drizzle-orm";
import { AppModule } from "../server.js";
import { DatabaseService } from "../database.js";
import * as schema from "../db/schema.js";
import { hashPassword } from "../auth/password.js";

// Run against a migrated disposable database, never the portfolio database.
describe.runIf(Boolean(process.env.TEST_DATABASE_URL))(
  "services HTTP routes",
  () => {
    const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL });
    const db = drizzle({ client: pool, schema });
    const origin = "http://localhost:3000";
    const secret = "svc-test-proxy-secret-at-least-32-characters";
    const ids: string[] = [];
    const previous = { ...process.env };
    let app: NestFastifyApplication;
    let cookie: string;

    beforeAll(async () => {
      process.env.WEB_ORIGIN = origin;
      process.env.ADMIN_PROXY_SECRET = secret;
      process.env.ADMIN_USERNAME = "svc-test-admin";
      process.env.ADMIN_PASSWORD_HASH = await hashPassword(
        "svc-test-password",
        randomBytes(32),
      );
      const module = await Test.createTestingModule({ imports: [AppModule] })
        .overrideProvider(DatabaseService)
        .useValue({ getDatabase: () => db })
        .compile();
      app = module.createNestApplication<NestFastifyApplication>(
        new FastifyAdapter(),
      );
      await app.init();
      await app.getHttpAdapter().getInstance().ready();
      const login = await app.inject({
        method: "POST",
        url: "/auth/login",
        headers: { origin, "x-admin-proxy-secret": secret },
        payload: {
          username: "svc-test-admin",
          password: "svc-test-password",
        },
      });
      expect(login.statusCode).toBe(200);
      cookie = String(login.headers["set-cookie"]).split(";")[0]!;
    });

    afterAll(async () => {
      if (ids.length)
        await db
          .delete(schema.services)
          .where(inArray(schema.services.id, ids));
      if (cookie) {
        const token = cookie.slice(cookie.indexOf("=") + 1);
        await db
          .delete(schema.adminSessions)
          .where(
            eq(
              schema.adminSessions.tokenHash,
              createHash("sha256").update(token).digest("hex"),
            ),
          );
      }
      await app?.close();
      await pool.end();
      for (const key of [
        "WEB_ORIGIN",
        "ADMIN_PROXY_SECRET",
        "ADMIN_USERNAME",
        "ADMIN_PASSWORD_HASH",
      ]) {
        if (previous[key] === undefined) delete process.env[key];
        else process.env[key] = previous[key];
      }
    });

    const base = "/admin/services";

    function payload(extra: object = {}) {
      return {
        slug: `servicio-${randomUUID()}`,
        icon: "web",
        titleEs: "Sitios web",
        titleEn: "Websites",
        summaryEs: "Resumen",
        summaryEn: "Summary",
        descriptionEs: "Descripción",
        descriptionEn: "Description",
        includesEs: ["Diseño"],
        includesEn: ["Design"],
        position: 0,
        ...extra,
      };
    }

    async function create(body: object = payload()) {
      const result = await app.inject({
        method: "POST",
        url: base,
        headers: { cookie, origin },
        payload: body,
      });
      if (result.statusCode === 201) ids.push(result.json().id);
      return result;
    }

    function write(method: "PUT" | "POST", url: string, body?: object) {
      return app.inject({
        method,
        url,
        headers: { cookie, origin },
        payload: body,
      });
    }

    const detail = (slug: string) =>
      app.inject({ method: "GET", url: `/services/${slug}` });

    async function publicList() {
      const result = await app.inject({
        method: "GET",
        url: "/services?pageSize=100",
      });
      expect(result.statusCode).toBe(200);
      expect(result.headers["cache-control"]).toBe("no-store");
      return result.json().items as { id: string; titleEs: string }[];
    }

    it("saves an incomplete draft that only the admin can read", async () => {
      const slug = `servicio-${randomUUID()}`;
      const created = await create({ slug, icon: "crm", titleEs: "  CRM  " });
      expect(created.statusCode).toBe(201);
      expect(created.json()).toMatchObject({
        slug,
        icon: "crm",
        titleEs: "CRM",
        titleEn: null,
        summaryEs: null,
        includesEs: [],
        includesEn: [],
        position: 0,
        status: "draft",
        pending: null,
      });
      const found = await app.inject({
        method: "GET",
        url: `${base}/${created.json().id}`,
        headers: { cookie },
      });
      expect(found.json()).toEqual(created.json());
      expect((await detail(slug)).statusCode).toBe(404);
      expect((await publicList()).map((item) => item.id)).not.toContain(
        created.json().id,
      );
    });

    it.each([
      [{ slug: "Con Espacios" }, "slug"],
      [{ slug: "" }, "slug"],
      [{ icon: "otro" }, "icon"],
      [{ icon: undefined }, "icon"],
      [{ titleEs: " " }, "titleEs"],
      [{ titleEn: "x".repeat(121) }, "titleEn"],
      [{ summaryEs: "x".repeat(401) }, "summaryEs"],
      [{ summaryEn: 5 }, "summaryEn"],
      [{ descriptionEs: "x".repeat(10001) }, "descriptionEs"],
      [{ includesEs: "uno" }, "includesEs"],
      [{ includesEn: [""] }, "includesEn"],
      [{ includesEs: ["a", " a "] }, "includesEs"],
      [
        { includesEs: Array.from({ length: 13 }, (_, i) => `l${i}`) },
        "includesEs",
      ],
      [{ position: -1 }, "position"],
      [{ status: "published" }, "form"],
    ])("rejects %j with a message for %s", async (extra, key) => {
      const result = await create(payload(extra));
      expect(result.statusCode).toBe(400);
      expect(result.json().fields).toHaveProperty(key);
    });

    it("reports a repeated slug without replacing the service", async () => {
      const first = (await create()).json();
      const repeated = await create(payload({ slug: first.slug }));
      expect(repeated.statusCode).toBe(409);
      expect(repeated.json().fields).toHaveProperty("slug");
      const second = (await create()).json();
      expect(
        (
          await write(
            "PUT",
            `${base}/${second.id}`,
            payload({ slug: first.slug }),
          )
        ).statusCode,
      ).toBe(409);
    });

    it("requires both languages to publish", async () => {
      const { id } = (
        await create(payload({ titleEn: "", summaryEn: "", includesEn: [] }))
      ).json();
      const result = await write("POST", `${base}/${id}/publish`);
      expect(result.statusCode).toBe(400);
      expect(Object.keys(result.json().fields).sort()).toEqual([
        "includesEn",
        "summaryEn",
        "titleEn",
      ]);
    });

    it("moves through draft, published, pending and withdrawn", async () => {
      const body = payload();
      const { id } = (await create(body)).json();
      expect((await write("POST", `${base}/${id}/publish`)).statusCode).toBe(
        200,
      );
      const live = await detail(body.slug);
      expect(live.statusCode).toBe(200);
      expect(live.headers["cache-control"]).toBe("no-store");
      expect(live.json()).toEqual({ id, ...body });

      const edited = await write(
        "PUT",
        `${base}/${id}`,
        payload({ slug: body.slug, titleEs: "Cambio pendiente" }),
      );
      expect(edited.json()).toMatchObject({
        status: "published",
        titleEs: "Sitios web",
        pending: { titleEs: "Cambio pendiente" },
      });
      expect((await detail(body.slug)).json()).toEqual({ id, ...body });
      expect((await publicList()).find((item) => item.id === id)).toEqual({
        id,
        ...body,
      });

      expect(
        (await write("POST", `${base}/${id}/discard`)).json().pending,
      ).toBeNull();
      expect((await write("POST", `${base}/${id}/discard`)).statusCode).toBe(
        404,
      );

      // Unos cambios pendientes incompletos no llegan al sitio.
      await write(
        "PUT",
        `${base}/${id}`,
        payload({ slug: body.slug, titleEn: "" }),
      );
      expect((await write("POST", `${base}/${id}/publish`)).statusCode).toBe(
        400,
      );
      expect((await detail(body.slug)).json().titleEn).toBe("Websites");

      await write(
        "PUT",
        `${base}/${id}`,
        payload({ slug: body.slug, titleEs: "Versión nueva" }),
      );
      expect(
        (await write("POST", `${base}/${id}/publish`)).json(),
      ).toMatchObject({ titleEs: "Versión nueva", pending: null });
      expect((await detail(body.slug)).json().titleEs).toBe("Versión nueva");

      expect(
        (await write("POST", `${base}/${id}/unpublish`)).json().status,
      ).toBe("draft");
      expect((await detail(body.slug)).statusCode).toBe(404);
      expect((await write("POST", `${base}/${id}/unpublish`)).statusCode).toBe(
        404,
      );
    });

    it("lists published services by position", async () => {
      const last = (await create(payload({ position: 900 }))).json().id;
      const first = (await create(payload({ position: 800 }))).json().id;
      for (const id of [last, first])
        await write("POST", `${base}/${id}/publish`);
      expect(
        (await publicList())
          .map((item) => item.id)
          .filter((id) => [first, last].includes(id)),
      ).toEqual([first, last]);
    });

    it("denies access without a session or with a foreign origin", async () => {
      const { id } = (await create()).json();
      const requests = [
        ["POST", base, payload()],
        ["PUT", `${base}/${id}`, payload()],
        ["POST", `${base}/${id}/publish`, undefined],
        ["POST", `${base}/${id}/discard`, undefined],
        ["POST", `${base}/${id}/unpublish`, undefined],
      ] as const;
      for (const [method, url, body] of requests) {
        const send = (headers: Record<string, string>) =>
          app.inject({ method, url, headers, payload: body });
        expect((await send({ origin })).statusCode).toBe(401);
        expect((await send({ cookie })).statusCode).toBe(403);
        expect(
          (await send({ cookie, origin: "https://evil.example" })).statusCode,
        ).toBe(403);
      }
      for (const url of [base, `${base}/${id}`])
        expect((await app.inject({ method: "GET", url })).statusCode).toBe(401);
    });

    it("returns 400 for malformed ids and 404 for unknown ones", async () => {
      expect(
        (await write("PUT", `${base}/no-es-uuid`, payload())).statusCode,
      ).toBe(400);
      expect(
        (await write("PUT", `${base}/${randomUUID()}`, payload())).statusCode,
      ).toBe(404);
    });

    it("blocks incomplete published rows in the database", async () => {
      await expect(
        pool.query(
          "insert into services (slug, icon, title_es, status) values ($1, 'web', 'T', 'published')",
          [randomUUID()],
        ),
      ).rejects.toMatchObject({
        constraint: "services_published_content_required",
      });
    });
  },
);
