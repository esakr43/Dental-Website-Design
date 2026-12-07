import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_analytics_events_type" AS ENUM('pageview', 'whatsapp', 'call');
  CREATE TYPE "public"."enum_analytics_events_source" AS ENUM('direct', 'google', 'facebook', 'instagram', 'tiktok', 'youtube', 'other');
  CREATE TYPE "public"."enum_analytics_events_device" AS ENUM('mobile', 'tablet', 'desktop');
  CREATE TYPE "public"."enum_analytics_events_locale" AS ENUM('ar', 'en');
  CREATE TABLE "analytics_events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"type" "enum_analytics_events_type" NOT NULL,
  	"visitor" varchar NOT NULL,
  	"session" varchar NOT NULL,
  	"source" "enum_analytics_events_source",
  	"device" "enum_analytics_events_device",
  	"locale" "enum_analytics_events_locale",
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "bookings" ADD COLUMN "client_hash" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "analytics_events_id" integer;
  ALTER TABLE "settings" ADD COLUMN "booking_whatsapp_enabled" boolean DEFAULT true;
  ALTER TABLE "settings" ADD COLUMN "booking_call_enabled" boolean DEFAULT true;
  ALTER TABLE "settings" ADD COLUMN "booking_form_enabled" boolean DEFAULT false;
  ALTER TABLE "settings" ADD COLUMN "booking_notify_email" varchar;
  ALTER TABLE "_settings_v" ADD COLUMN "version_booking_whatsapp_enabled" boolean DEFAULT true;
  ALTER TABLE "_settings_v" ADD COLUMN "version_booking_call_enabled" boolean DEFAULT true;
  ALTER TABLE "_settings_v" ADD COLUMN "version_booking_form_enabled" boolean DEFAULT false;
  ALTER TABLE "_settings_v" ADD COLUMN "version_booking_notify_email" varchar;
  CREATE INDEX "analytics_events_type_idx" ON "analytics_events" USING btree ("type");
  CREATE INDEX "analytics_events_visitor_idx" ON "analytics_events" USING btree ("visitor");
  CREATE INDEX "analytics_events_updated_at_idx" ON "analytics_events" USING btree ("updated_at");
  CREATE INDEX "analytics_events_created_at_idx" ON "analytics_events" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_analytics_events_fk" FOREIGN KEY ("analytics_events_id") REFERENCES "public"."analytics_events"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "bookings_client_hash_idx" ON "bookings" USING btree ("client_hash");
  CREATE INDEX "payload_locked_documents_rels_analytics_events_id_idx" ON "payload_locked_documents_rels" USING btree ("analytics_events_id");
  ALTER TABLE "services_locales" DROP COLUMN "seo_title";
  ALTER TABLE "services_locales" DROP COLUMN "seo_description";
  ALTER TABLE "_services_v_locales" DROP COLUMN "version_seo_title";
  ALTER TABLE "_services_v_locales" DROP COLUMN "version_seo_description";
  ALTER TABLE "cases" DROP COLUMN "show_on_home";
  ALTER TABLE "_cases_v" DROP COLUMN "version_show_on_home";
  ALTER TABLE "testimonials" DROP COLUMN "show_on_home";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version_show_on_home";
  ALTER TABLE "faqs" DROP COLUMN "show_on_home";
  ALTER TABLE "_faqs_v" DROP COLUMN "version_show_on_home";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "analytics_events" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "analytics_events" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_analytics_events_fk";
  
  DROP INDEX "bookings_client_hash_idx";
  DROP INDEX "payload_locked_documents_rels_analytics_events_id_idx";
  ALTER TABLE "services_locales" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "services_locales" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "_services_v_locales" ADD COLUMN "version_seo_title" varchar;
  ALTER TABLE "_services_v_locales" ADD COLUMN "version_seo_description" varchar;
  ALTER TABLE "cases" ADD COLUMN "show_on_home" boolean DEFAULT false;
  ALTER TABLE "_cases_v" ADD COLUMN "version_show_on_home" boolean DEFAULT false;
  ALTER TABLE "testimonials" ADD COLUMN "show_on_home" boolean DEFAULT false;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version_show_on_home" boolean DEFAULT false;
  ALTER TABLE "faqs" ADD COLUMN "show_on_home" boolean DEFAULT false;
  ALTER TABLE "_faqs_v" ADD COLUMN "version_show_on_home" boolean DEFAULT false;
  ALTER TABLE "bookings" DROP COLUMN "client_hash";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "analytics_events_id";
  ALTER TABLE "settings" DROP COLUMN "booking_whatsapp_enabled";
  ALTER TABLE "settings" DROP COLUMN "booking_call_enabled";
  ALTER TABLE "settings" DROP COLUMN "booking_form_enabled";
  ALTER TABLE "settings" DROP COLUMN "booking_notify_email";
  ALTER TABLE "_settings_v" DROP COLUMN "version_booking_whatsapp_enabled";
  ALTER TABLE "_settings_v" DROP COLUMN "version_booking_call_enabled";
  ALTER TABLE "_settings_v" DROP COLUMN "version_booking_form_enabled";
  ALTER TABLE "_settings_v" DROP COLUMN "version_booking_notify_email";
  DROP TYPE "public"."enum_analytics_events_type";
  DROP TYPE "public"."enum_analytics_events_source";
  DROP TYPE "public"."enum_analytics_events_device";
  DROP TYPE "public"."enum_analytics_events_locale";`)
}
