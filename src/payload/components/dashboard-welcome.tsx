import Link from "next/link";
import type { Payload, TypedUser } from "payload";
import { getStats } from "../analytics/stats";

type Props = {
  payload: Payload;
  user?: TypedUser | null;
  i18n?: { language?: string };
};

const copy = {
  ar: {
    hello: (name: string) => `أهلًا ${name}`,
    lead: "من هنا بتتحكم في كل حاجة في الموقع. أي تعديل بيظهر للزوار أول ما تدوس «نشر» أو «حفظ».",
    newBookings: (n: number) =>
      n === 0 ? "مفيش طلبات حجز جديدة" : n === 1 ? "طلب حجز جديد واحد" : `${n} طلبات حجز جديدة`,
    open: "افتح الطلبات",
    visitorsToday: (n: number) => (n === 1 ? "زائر واحد النهارده" : `${n} زائر النهارده`),
    stats: "إحصائيات الزوار",
    actions: [
      { href: "/admin/collections/bookings/create", label: "إضافة طلب من الواتساب" },
      { href: "/admin/collections/services/create", label: "إضافة خدمة" },
      { href: "/admin/collections/media/create", label: "رفع صورة أو فيديو" },
      { href: "/admin/globals/settings", label: "المواعيد والأرقام" },
    ],
    site: "فتح الموقع",
  },
  en: {
    hello: (name: string) => `Welcome, ${name}`,
    lead: "Everything on the website is managed here. Changes go live as soon as you press Publish or Save.",
    newBookings: (n: number) =>
      n === 0 ? "No new booking requests" : n === 1 ? "1 new booking request" : `${n} new booking requests`,
    open: "Open requests",
    visitorsToday: (n: number) => (n === 1 ? "1 visitor today" : `${n} visitors today`),
    stats: "Visitor statistics",
    actions: [
      { href: "/admin/collections/bookings/create", label: "Add a WhatsApp request" },
      { href: "/admin/collections/services/create", label: "Add a service" },
      { href: "/admin/collections/media/create", label: "Upload a photo or video" },
      { href: "/admin/globals/settings", label: "Hours and phone numbers" },
    ],
    site: "Open the website",
  },
};

/** Top of the dashboard home: a greeting, new bookings at a glance, and the common tasks. */
export async function DashboardWelcome({ payload, user, i18n }: Props) {
  const t = i18n?.language === "en" ? copy.en : copy.ar;
  const { totalDocs: fresh } = await payload.count({
    collection: "bookings",
    where: { status: { equals: "new" } },
    overrideAccess: true,
  });
  const today = (await getStats(payload)).periods.today;
  const name = (user && "name" in user && typeof user.name === "string" && user.name) || "";

  return (
    <section className="gd-welcome">
      <div className="gd-welcome__intro">
        <h2>{t.hello(name)}</h2>
        <p>{t.lead}</p>
      </div>
      <div className="gd-welcome__cards">
        <Link className="gd-welcome__bookings" href="/admin/analytics">
          <strong>{t.visitorsToday(today.visitors)}</strong>
          <span>{t.stats}</span>
        </Link>
        <Link
          className={["gd-welcome__bookings", fresh > 0 ? "is-new" : null].filter(Boolean).join(" ")}
          href="/admin/collections/bookings?where[status][equals]=new"
        >
          <strong>{t.newBookings(fresh)}</strong>
          <span>{t.open}</span>
        </Link>
      </div>
      <nav className="gd-welcome__actions">
        {t.actions.map((action) => (
          <Link key={action.href} href={action.href}>
            {action.label}
          </Link>
        ))}
        <a href="/" target="_blank" rel="noopener">
          {t.site} ↗
        </a>
      </nav>
    </section>
  );
}
