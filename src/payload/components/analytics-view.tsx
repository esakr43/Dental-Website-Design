import { DefaultTemplate } from "@payloadcms/next/templates";
import { Gutter } from "@payloadcms/ui";
import { redirect } from "next/navigation";
import type { AdminViewServerProps } from "payload";
import { getStats, type Breakdown, type PeriodKey } from "../analytics/stats";

const copy = {
  ar: {
    title: "إحصائيات الزوار",
    lead: "الزوار: أشخاص مختلفين. الزيارات: كل مرة حد بيفتح الموقع (نفس الشخص لو دخل 3 مرات = 3 زيارات). زياراتك وإنت داخل لوحة التحكم مش بتتحسب، ولا زيارات برامج البحث الآلية.",
    periods: { today: "النهارده", week: "آخر 7 أيام", month: "الشهر ده", year: "السنة دي", total: "الإجمالي" },
    visitors: "زائر",
    visits: "زيارة",
    whatsapp: "ضغطة واتساب",
    calls: "ضغطة اتصال",
    chart: "آخر 30 يوم",
    chartVisitors: "الزوار",
    chartVisits: "الزيارات",
    sources: "الزوار جايين منين (آخر 30 يوم)",
    devices: "بيتفرجوا من إيه (آخر 30 يوم)",
    locales: "بأنهي لغة (آخر 30 يوم)",
    none: "لسه مفيش بيانات.",
    labels: {
      direct: "دخلوا على طول",
      google: "جوجل",
      facebook: "فيسبوك",
      instagram: "إنستجرام",
      tiktok: "تيك توك",
      youtube: "يوتيوب",
      other: "مواقع تانية",
      mobile: "موبايل",
      tablet: "تابلت",
      desktop: "كمبيوتر",
      ar: "العربي",
      en: "الإنجليزي",
    } as Record<string, string>,
  },
  en: {
    title: "Visitor statistics",
    lead: "Visitors: different people. Visits: each time someone opens the site (one person opening it 3 times = 3 visits). Your own visits while signed in to the dashboard and search-engine bots are not counted.",
    periods: { today: "Today", week: "Last 7 days", month: "This month", year: "This year", total: "All time" },
    visitors: "visitors",
    visits: "visits",
    whatsapp: "WhatsApp clicks",
    calls: "call clicks",
    chart: "Last 30 days",
    chartVisitors: "Visitors",
    chartVisits: "Visits",
    sources: "Where visitors come from (last 30 days)",
    devices: "Devices (last 30 days)",
    locales: "Language (last 30 days)",
    none: "No data yet.",
    labels: {
      direct: "Typed the address",
      google: "Google",
      facebook: "Facebook",
      instagram: "Instagram",
      tiktok: "TikTok",
      youtube: "YouTube",
      other: "Other sites",
      mobile: "Phone",
      tablet: "Tablet",
      desktop: "Computer",
      ar: "Arabic",
      en: "English",
    } as Record<string, string>,
  },
};

const order: PeriodKey[] = ["today", "week", "month", "year", "total"];

/** Dashboard page at /admin/analytics. */
export async function AnalyticsView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult;
  if (!req.user) redirect("/admin/login");
  const lang = req.i18n.language === "en" ? "en" : "ar";
  const t = copy[lang];
  const stats = await getStats(req.payload);
  const number = new Intl.NumberFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-US");

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user ?? undefined}
      visibleEntities={visibleEntities}
    >
      <Gutter>
        <div className="gd-stats">
          <h1 className="gd-stats__title">{t.title}</h1>
          <p className="gd-stats__lead">{t.lead}</p>

          <ul className="gd-stats__periods">
            {order.map((key) => {
              const p = stats.periods[key];
              return (
                <li key={key} className="gd-stats__card">
                  <p className="gd-stats__period">{t.periods[key]}</p>
                  <p className="gd-stats__big">
                    {number.format(p.visitors)} <span>{t.visitors}</span>
                  </p>
                  <p className="gd-stats__line">
                    {number.format(p.visits)} {t.visits}
                  </p>
                  <p className="gd-stats__line gd-stats__line--wa">
                    {number.format(p.whatsapp)} {t.whatsapp}
                  </p>
                  <p className="gd-stats__line">
                    {number.format(p.calls)} {t.calls}
                  </p>
                </li>
              );
            })}
          </ul>

          <section className="gd-stats__panel">
            <div className="gd-stats__panel-head">
              <h2>{t.chart}</h2>
              <p className="gd-stats__legend">
                <span className="gd-stats__key gd-stats__key--visitors" /> {t.chartVisitors}
                <span className="gd-stats__key gd-stats__key--visits" /> {t.chartVisits}
              </p>
            </div>
            <DailyChart daily={stats.daily} lang={lang} />
          </section>

          <div className="gd-stats__grid">
            <BreakdownPanel title={t.sources} rows={stats.sources} labels={t.labels} none={t.none} />
            <BreakdownPanel title={t.devices} rows={stats.devices} labels={t.labels} none={t.none} />
            <BreakdownPanel title={t.locales} rows={stats.locales} labels={t.labels} none={t.none} />
          </div>
        </div>
      </Gutter>
    </DefaultTemplate>
  );
}

function DailyChart({
  daily,
  lang,
}: {
  daily: { day: string; visitors: number; visits: number }[];
  lang: "ar" | "en";
}) {
  const width = 900;
  const height = 220;
  const pad = { top: 16, bottom: 28, side: 8 };
  const max = Math.max(1, ...daily.map((d) => d.visits));
  const step = (width - pad.side * 2) / daily.length;
  const bar = Math.max(4, step * 0.36);
  const y = (value: number) => pad.top + (height - pad.top - pad.bottom) * (1 - value / max);
  const label = (day: string) =>
    new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-US", { day: "numeric", month: "short" }).format(
      new Date(`${day}T12:00:00Z`),
    );

  return (
    <svg className="gd-stats__chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="chart">
      <line x1={pad.side} x2={width - pad.side} y1={y(0)} y2={y(0)} className="gd-stats__axis" />
      {daily.map((d, i) => {
        const x = pad.side + i * step + step / 2;
        return (
          <g key={d.day}>
            <title>{`${label(d.day)}: ${d.visitors} / ${d.visits}`}</title>
            <rect
              x={x - bar}
              y={y(d.visits)}
              width={bar}
              height={y(0) - y(d.visits)}
              rx={2}
              className="gd-stats__bar--visits"
            />
            <rect
              x={x}
              y={y(d.visitors)}
              width={bar}
              height={y(0) - y(d.visitors)}
              rx={2}
              className="gd-stats__bar--visitors"
            />
            {i % 5 === 4 || i === daily.length - 1 ? (
              <text x={x} y={height - 8} textAnchor="middle" className="gd-stats__tick">
                {label(d.day)}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

function BreakdownPanel({
  title,
  rows,
  labels,
  none,
}: {
  title: string;
  rows: Breakdown;
  labels: Record<string, string>;
  none: string;
}) {
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  return (
    <section className="gd-stats__panel">
      <h2>{title}</h2>
      {total === 0 ? (
        <p className="gd-stats__none">{none}</p>
      ) : (
        <ul className="gd-stats__bars">
          {rows.map((row) => {
            const share = Math.round((row.count / total) * 100);
            return (
              <li key={row.key}>
                <span className="gd-stats__bar-label">
                  {labels[row.key] ?? row.key}
                  <b>{share}%</b>
                </span>
                <span className="gd-stats__track">
                  <span className="gd-stats__fill" style={{ width: `${share}%` }} />
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
