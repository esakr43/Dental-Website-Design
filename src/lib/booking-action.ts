"use server";

import { createHash } from "node:crypto";
import config from "@payload-config";
import { headers } from "next/headers";
import { getPayload } from "payload";
import { isLocale, type Locale } from "@/i18n/config";
import { ar } from "@/i18n/dictionaries/ar";
import { en } from "@/i18n/dictionaries/en";
import { whatsappHref } from "@/lib/contact";
import { egyptianMobile, normalizeEgyptianMobile } from "@/payload/collections/bookings";

export type BookingField = "name" | "phone" | "day" | "consent" | "form";
export type BookingValues = Partial<Record<"name" | "phone" | "service" | "day" | "time" | "notes", string>>;
export type BookingState = {
  status: "idle" | "success" | "error";
  errors?: Partial<Record<BookingField, string>>;
  /** What the visitor typed, so the form refills after an error. */
  values?: BookingValues;
};

const MAX_PER_HOUR = 3;
const MIN_FILL_MS = 2500;
const times = ["noon", "afternoon", "night"] as const;

/** Today's date in Cairo as YYYY-MM-DD. */
function todayInCairo(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());
}

/**
 * Saves a booking request from the site's form (only while the doctor has the form switched on)
 * and emails the doctor. Spam is filtered with a hidden field, a minimum fill time and a limit
 * of a few requests per hour from the same device.
 */
export async function submitBooking(_previous: BookingState, form: FormData): Promise<BookingState> {
  const localeValue = String(form.get("locale") ?? "ar");
  const locale: Locale = isLocale(localeValue) ? localeValue : "ar";
  const t = (locale === "en" ? en : ar).booking;
  const success: BookingState = { status: "success" };

  const payload = await getPayload({ config });
  const settings = await payload.findGlobal({ slug: "settings", depth: 0 });
  if (settings.booking?.formEnabled !== true) return { status: "error", errors: { form: t.errors.closed } };

  const name = String(form.get("name") ?? "")
    .trim()
    .slice(0, 80);
  const phone = normalizeEgyptianMobile(String(form.get("phone") ?? ""));
  const serviceSlug = String(form.get("service") ?? "");
  const day = String(form.get("day") ?? "");
  const timeValue = String(form.get("time") ?? "");
  const notes = String(form.get("notes") ?? "")
    .trim()
    .slice(0, 1000);
  const consent = form.get("consent") === "on";

  const values: BookingValues = {
    name,
    phone: String(form.get("phone") ?? ""),
    service: serviceSlug,
    day,
    time: timeValue,
    notes,
  };
  const errors: BookingState["errors"] = {};
  if (name.length < 2) errors.name = t.errors.name;
  if (!egyptianMobile.test(phone)) errors.phone = t.errors.phone;
  if (day) {
    const valid = /^\d{4}-\d{2}-\d{2}$/.test(day) && day >= todayInCairo();
    const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
    const open = (settings.hours ?? []).some((row) => Number(row.day) === weekday && !row.closed);
    if (!valid || !open) errors.day = t.errors.day;
  }
  if (!consent) errors.consent = t.errors.consent;
  if (Object.keys(errors).length > 0) return { status: "error", errors, values };

  // Bots: the hidden field is filled, or a complete form arrived faster than a person can type.
  // They get the normal thank-you message, so they don't learn they were filtered.
  const startedAt = Number(form.get("startedAt") ?? 0);
  if (String(form.get("website") ?? "") !== "" || !startedAt || Date.now() - startedAt < MIN_FILL_MS) return success;

  const requestHeaders = await headers();
  const ip = (requestHeaders.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "unknown";
  const clientHash = createHash("sha256")
    .update(`${ip}|${requestHeaders.get("user-agent") ?? ""}|${process.env.PAYLOAD_SECRET ?? ""}`)
    .digest("hex")
    .slice(0, 32);

  try {
    const recent = await payload.count({
      collection: "bookings",
      overrideAccess: true,
      where: {
        and: [
          { clientHash: { equals: clientHash } },
          { createdAt: { greater_than: new Date(Date.now() - 60 * 60 * 1000).toISOString() } },
        ],
      },
    });
    if (recent.totalDocs >= MAX_PER_HOUR) return { status: "error", errors: { form: t.errors.tooMany }, values };

    const service = serviceSlug
      ? (
          await payload.find({
            collection: "services",
            locale,
            depth: 0,
            limit: 1,
            where: { slug: { equals: serviceSlug } },
            overrideAccess: true,
          })
        ).docs[0]
      : undefined;

    const booking = await payload.create({
      collection: "bookings",
      overrideAccess: true,
      data: {
        name,
        phone,
        service: service?.id,
        preferredDate: day ? new Date(`${day}T12:00:00Z`).toISOString() : undefined,
        preferredTime: (times as readonly string[]).includes(timeValue)
          ? (timeValue as (typeof times)[number])
          : undefined,
        notes: notes || undefined,
        status: "new",
        source: "form",
        consent: true,
        clientHash,
      },
    });

    await notifyDoctor({
      to: settings.booking?.notifyEmail || settings.emails?.[0]?.email,
      booking: { id: booking.id, name, phone, service: service?.name, day, time: timeValue, notes },
    }).catch((error: unknown) => payload.logger.error({ err: error }, "Booking email could not be sent"));

    await deleteExpiredBookings().catch(() => {});
    return success;
  } catch (error) {
    payload.logger.error({ err: error }, "Booking request failed");
    return { status: "error", errors: { form: t.errors.generic }, values };
  }
}

async function notifyDoctor({
  to,
  booking,
}: {
  to: string | null | undefined;
  booking: { id: number; name: string; phone: string; service?: string; day: string; time: string; notes: string };
}) {
  if (!to) return;
  const payload = await getPayload({ config });
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "";
  const timeLabel = { noon: "الظهر", afternoon: "العصر", night: "المساء" }[booking.time] ?? "أي وقت";
  const rows: [string, string][] = [
    ["الاسم", booking.name],
    ["الموبايل", booking.phone],
    ["الخدمة", booking.service ?? "كشف واستشارة"],
    ["اليوم المفضل", booking.day || "أي يوم"],
    ["الوقت المفضل", timeLabel],
    ["ملاحظات", booking.notes || "—"],
  ];
  const escape = (value: string) =>
    value.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c);

  await payload.sendEmail({
    to,
    subject: `طلب حجز جديد: ${booking.name}`,
    html: `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;font-size:15px;line-height:1.7;color:#221e1a">
<h2 style="margin:0 0 12px">طلب حجز جديد من الموقع</h2>
<table style="border-collapse:collapse">${rows
      .map(
        ([label, value]) =>
          `<tr><td style="padding:4px 0 4px 16px;color:#655c53">${label}</td><td style="padding:4px 0"><b>${escape(value)}</b></td></tr>`,
      )
      .join("")}</table>
<p style="margin-top:16px">
<a href="${whatsappHref(booking.phone, "")}" style="color:#1da851">راسل المريض على واتساب</a>
${site ? ` · <a href="${site}/admin/collections/bookings/${booking.id}">افتح الطلب في لوحة التحكم</a>` : ""}
</p></div>`,
  });
}

/** Removes requests older than the period set in the privacy settings. */
async function deleteExpiredBookings() {
  const payload = await getPayload({ config });
  const privacy = await payload.findGlobal({ slug: "privacy", depth: 0 });
  const months = privacy.retentionMonths ?? 12;
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - months);
  await payload.delete({
    collection: "bookings",
    overrideAccess: true,
    where: { createdAt: { less_than: cutoff.toISOString() } },
  });
}
