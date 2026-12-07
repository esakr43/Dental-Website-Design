import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`settings\` ADD \`site_layout\` text DEFAULT 'single';`)
  await db.run(sql`ALTER TABLE \`_settings_v\` ADD \`version_site_layout\` text DEFAULT 'single';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`settings\` DROP COLUMN \`site_layout\`;`)
  await db.run(sql`ALTER TABLE \`_settings_v\` DROP COLUMN \`version_site_layout\`;`)
}
