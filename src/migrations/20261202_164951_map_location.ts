import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "settings" ADD COLUMN "map_location" varchar;
  ALTER TABLE "_settings_v" ADD COLUMN "version_map_location" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "settings" DROP COLUMN "map_location";
  ALTER TABLE "_settings_v" DROP COLUMN "version_map_location";`)
}
