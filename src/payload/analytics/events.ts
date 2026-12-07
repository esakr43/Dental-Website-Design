import type { CollectionConfig, PayloadHandler } from "payload";
import { authenticated } from "../access";
import { t } from "../fields/shared";

export const eventTypes = ["pageview", "whatsapp", "call"] as const;
export const sources = ["direct", "google", "facebook", "instagram", "tiktok", "youtube", "other"] as const;
export const devices = ["mobile", "tablet", "desktop"] as const;

/**
 * One row per page view or contact-button click. No personal data: `visitor` is a random id the
 * browser keeps (unique visitors), `session` a random id per browsing session (visits).
 * Shown in the dashboard's Statistics page (src/payload/components/analytics-view.tsx).
 */
export const AnalyticsEvents: CollectionConfig = {
  slug: "analytics-events",
  labels: { singular: t("زيارة", "Event"), plural: t("الإحصائيات", "Statistics") },
  admin: { hidden: true },
  access: {
    read: authenticated,
    create: () => false,
    update: () => false,
    delete: authenticated,
  },
  fields: [
    {
      name: "type",
      type: "select",
      required: true,
      index: true,
      options: eventTypes.map((value) => ({ value, label: value })),
    },
    { name: "visitor", type: "text", required: true, index: true },
    { name: "session", type: "text", required: true },
    { name: "source", type: "select", options: sources.map((value) => ({ value, label: value })) },
    { name: "device", type: "select", options: devices.map((value) => ({ value, label: value })) },
    { name: "locale", type: "select", options: ["ar", "en"].map((value) => ({ value, label: value })) },
  ],
};

const BOTS =
  /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|facebookexternalhit|whatsapp|telegram|curl|wget|python|axios/i;
const ID = /^[a-z0-9-]{8,64}$/i;

const pick = <T extends readonly string[]>(list: T, value: unknown, fallback: T[number]): T[number] =>
  typeof value === "string" && (list as readonly string[]).includes(value) ? value : fallback;

/**
 * POST /api/analytics/collect, sent by the site (src/components/analytics/tracker.tsx).
 * Bots and the doctor's own signed-in visits are not counted.
 */
export const collectAnalytics: PayloadHandler = async (req) => {
  const done = new Response(null, { status: 204 });
  const agent = req.headers.get("user-agent") ?? "";
  if (req.user || !agent || BOTS.test(agent)) return done;

  let body: Record<string, unknown>;
  try {
    body = ((await req.json?.()) ?? {}) as Record<string, unknown>;
  } catch {
    return done;
  }
  const type = pick(eventTypes, body.type, "pageview");
  if (body.type !== type || !ID.test(String(body.visitor)) || !ID.test(String(body.session))) return done;

  await req.payload.create({
    collection: "analytics-events",
    overrideAccess: true,
    data: {
      type,
      visitor: String(body.visitor),
      session: String(body.session),
      source: pick(sources, body.source, "other"),
      device: pick(devices, body.device, "desktop"),
      locale: body.locale === "en" ? "en" : "ar",
    },
  });
  return done;
};
