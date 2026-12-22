CREATE TYPE "public"."service_status" AS ENUM('draft', 'published');--> statement-breakpoint
CREATE TABLE "services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(160) NOT NULL,
	"icon" varchar(20) NOT NULL,
	"title_es" varchar(120) NOT NULL,
	"title_en" varchar(120),
	"summary_es" varchar(400),
	"summary_en" varchar(400),
	"description_es" text,
	"description_en" text,
	"includes_es" text[] DEFAULT '{}'::text[] NOT NULL,
	"includes_en" text[] DEFAULT '{}'::text[] NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"status" "service_status" DEFAULT 'draft' NOT NULL,
	"pending" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "services_slug_unique" UNIQUE("slug"),
	CONSTRAINT "services_slug_not_blank" CHECK (btrim("services"."slug") <> ''),
	CONSTRAINT "services_title_not_blank" CHECK (btrim("services"."title_es") <> ''),
	CONSTRAINT "services_icon_known" CHECK ("services"."icon" in ('web', 'crm', 'automation', 'system')),
	CONSTRAINT "services_published_content_required" CHECK ("services"."status" <> 'published' or (nullif(btrim("services"."title_en"), '') is not null and nullif(btrim("services"."summary_es"), '') is not null and nullif(btrim("services"."summary_en"), '') is not null and nullif(btrim("services"."description_es"), '') is not null and nullif(btrim("services"."description_en"), '') is not null and cardinality("services"."includes_es") > 0 and cardinality("services"."includes_en") > 0))
);
--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "showcase" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "showcase_summary_es" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "showcase_summary_en" text;--> statement-breakpoint
CREATE INDEX "services_status_position_idx" ON "services" USING btree ("status","position");--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_showcase_content_required" CHECK ("projects"."status" <> 'published' or not "projects"."showcase" or (nullif(btrim("projects"."showcase_summary_es"), '') is not null and nullif(btrim("projects"."showcase_summary_en"), '') is not null));