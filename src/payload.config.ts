import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { nodemailerAdapter } from "@payloadcms/email-nodemailer";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import { ar } from "@payloadcms/translations/languages/ar";
import { en } from "@payloadcms/translations/languages/en";
import { buildConfig } from "payload";
import sharp from "sharp";
import { AnalyticsEvents, collectAnalytics } from "./payload/analytics/events";
import { Bookings } from "./payload/collections/bookings";
import { Cases } from "./payload/collections/cases";
import { Categories } from "./payload/collections/categories";
import { Faqs } from "./payload/collections/faqs";
import { Media } from "./payload/collections/media";
import { Services } from "./payload/collections/services";
import { Testimonials } from "./payload/collections/testimonials";
import { Users } from "./payload/collections/users";
import { Doctor } from "./payload/globals/doctor";
import { Home } from "./payload/globals/home";
import { Privacy } from "./payload/globals/privacy";
import { Settings } from "./payload/globals/settings";

const dirname = path.dirname(fileURLToPath(import.meta.url));

/** The doctor never needs the raw API view, so its tab is hidden everywhere. */
const withoutApiTab = <T extends { admin?: object }>(entity: T): T => ({
  ...entity,
  admin: { ...entity.admin, hideAPIURL: true },
});

/**
 * Media lives on Cloudflare R2 when its variables are set (production); otherwise files are
 * written to ./media on disk (local development). The schema is identical either way.
 */
const r2 = {
  bucket: process.env.R2_BUCKET,
  endpoint: process.env.R2_ENDPOINT,
  accessKeyId: process.env.R2_ACCESS_KEY_ID,
  secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  publicUrl: process.env.R2_PUBLIC_URL?.replace(/\/$/, ""),
};
const useR2 = Boolean(r2.bucket && r2.endpoint && r2.accessKeyId && r2.secretAccessKey);

/**
 * Booking emails go out through the clinic's Gmail (an app password) or any SMTP server.
 * Without these variables nothing is sent; emails are only written to the server log.
 */
const smtp = {
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT ?? 465),
  user: process.env.SMTP_USER,
  pass: process.env.SMTP_PASS,
};
const email =
  smtp.host && smtp.user && smtp.pass
    ? nodemailerAdapter({
        defaultFromAddress: process.env.SMTP_FROM || smtp.user,
        defaultFromName: "Gemstones Dentistry",
        skipVerify: true,
        transportOptions: {
          host: smtp.host,
          port: smtp.port,
          secure: smtp.port === 465,
          auth: { user: smtp.user, pass: smtp.pass },
        },
      })
    : undefined;

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET ?? "",
  admin: {
    user: Users.slug,
    theme: "light",
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: " · Gemstones Dentistry",
      icons: [{ rel: "icon", type: "image/png", url: "/brand/logo-mark.png" }],
    },
    avatar: "default",
    components: {
      beforeDashboard: ["/payload/components/dashboard-welcome#DashboardWelcome"],
      beforeNavLinks: ["/payload/components/analytics-nav-link#AnalyticsNavLink"],
      views: {
        analytics: {
          Component: "/payload/components/analytics-view#AnalyticsView",
          path: "/analytics",
          meta: { title: "إحصائيات الزوار" },
        },
      },
      graphics: {
        Logo: "/payload/components/admin-brand#AdminLogo",
        Icon: "/payload/components/admin-brand#AdminIcon",
      },
    },
    dateFormat: "d MMMM yyyy",
    timezones: {
      supportedTimezones: [{ label: "Cairo", value: "Africa/Cairo" }],
      defaultTimezone: "Africa/Cairo",
    },
  },
  i18n: { supportedLanguages: { ar, en }, fallbackLanguage: "ar" },
  localization: {
    locales: [
      { code: "ar", label: "العربية", rtl: true },
      { code: "en", label: "English" },
    ],
    defaultLocale: "ar",
    fallback: true,
  },
  collections: [Bookings, Services, Categories, Cases, Testimonials, Faqs, Media, Users, AnalyticsEvents].map(
    withoutApiTab,
  ),
  endpoints: [{ path: "/analytics/collect", method: "post", handler: collectAnalytics }],
  globals: [Home, Doctor, Settings, Privacy].map(withoutApiTab),
  editor: lexicalEditor(),
  email,
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL },
    // Schema changes always go through migrations (src/migrations), in development too,
    // so the clinic's data is never altered by an automatic push.
    push: false,
    migrationDir: path.resolve(dirname, "migrations"),
  }),
  sharp,
  upload: { limits: { fileSize: 100 * 1024 * 1024 } },
  graphQL: { disable: true },
  telemetry: false,
  plugins: [
    s3Storage({
      enabled: useR2,
      alwaysInsertFields: true,
      // Browser uploads straight to R2, so big files skip the hosting request-size limit.
      clientUploads: true,
      collections: {
        media: r2.publicUrl
          ? {
              disablePayloadAccessControl: true,
              generateFileURL: ({ filename, prefix }) => [r2.publicUrl, prefix, filename].filter(Boolean).join("/"),
            }
          : true,
      },
      bucket: r2.bucket ?? "",
      config: {
        endpoint: r2.endpoint,
        region: "auto",
        credentials: { accessKeyId: r2.accessKeyId ?? "", secretAccessKey: r2.secretAccessKey ?? "" },
      },
    }),
  ],
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
});
