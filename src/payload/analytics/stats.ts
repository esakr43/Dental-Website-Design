import { sql } from "@payloadcms/db-sqlite";
import type { Payload } from "payload";

export type PeriodKey = "today" | "week" | "month" | "year" | "total";
export type Totals = { visitors: number; visits: number; pageviews: number; whatsapp: number; calls: number };
export type Breakdown = { key: string; count: number }[];
export type Stats = {
  periods: Record<PeriodKey, Totals>;
  daily: { day: string; visitors: number; visits: number }[];
  sources: Breakdown;
  devices: Breakdown;
  locales: Breakdown;
};

type SQL = ReturnType<typeof sql>;
type Row = Record<string, unknown>;
const ZONE = "Africa/Cairo";
const DAY_MS = 24 * 60 * 60 * 1000;

const rows = async (payload: Payload, query: SQL): Promise<Row[]> => {
  const db = payload.db as unknown as { drizzle: { all: (q: SQL) => Promise<Row[]> } };
  return db.drizzle.all(query);
};
const n = (value: unknown) => Number(value ?? 0);

/** Calendar date (YYYY-MM-DD) of an instant in Cairo. */
const cairoDate = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(date);

/** Cairo's offset from UTC in ms at an instant (Egypt observes summer time). */
function cairoOffset(date: Date): number {
  const name = new Intl.DateTimeFormat("en-US", { timeZone: ZONE, timeZoneName: "longOffset" })
    .formatToParts(date)
    .find((part) => part.type === "timeZoneName")?.value;
  const match = name?.match(/GMT([+-])(\d{2}):?(\d{2})?/);
  if (!match) return 2 * 60 * 60 * 1000;
  const sign = match[1] === "-" ? -1 : 1;
  return sign * (Number(match[2]) * 60 + Number(match[3] ?? 0)) * 60 * 1000;
}

/** The UTC instant at which a Cairo calendar date starts. */
function cairoMidnight(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  const guess = new Date(Date.UTC(y!, m! - 1, d!));
  return new Date(guess.getTime() - cairoOffset(guess));
}

/** Everything the Statistics page shows. Days, months and years follow Cairo time. */
export async function getStats(payload: Payload): Promise<Stats> {
  const now = new Date();
  const today = cairoDate(now);
  const [year, month] = today.split("-");
  const since: Record<Exclude<PeriodKey, "total">, string> = {
    today: cairoMidnight(today).toISOString(),
    week: cairoMidnight(cairoDate(new Date(now.getTime() - 6 * DAY_MS))).toISOString(),
    month: cairoMidnight(`${year}-${month}-01`).toISOString(),
    year: cairoMidnight(`${year}-01-01`).toISOString(),
  };
  const start30 = cairoMidnight(cairoDate(new Date(now.getTime() - 29 * DAY_MS))).toISOString();

  const totals = (from: string | null) =>
    rows(
      payload,
      sql`select
        count(distinct case when type = 'pageview' then visitor end) as visitors,
        count(distinct case when type = 'pageview' then session end) as visits,
        sum(case when type = 'pageview' then 1 else 0 end) as pageviews,
        sum(case when type = 'whatsapp' then 1 else 0 end) as whatsapp,
        sum(case when type = 'call' then 1 else 0 end) as calls
      from analytics_events
      where ${from === null ? sql`1 = 1` : sql`created_at >= ${from}`}`,
    ).then(([row = {}]) => ({
      visitors: n(row.visitors),
      visits: n(row.visits),
      pageviews: n(row.pageviews),
      whatsapp: n(row.whatsapp),
      calls: n(row.calls),
    }));

  const breakdown = (column: "source" | "device" | "locale", distinct: "session" | "visitor", fallback: string) =>
    rows(
      payload,
      sql`select coalesce(${sql.raw(column)}, ${fallback}) as key, count(distinct ${sql.raw(distinct)}) as count
          from analytics_events
          where type = 'pageview' and created_at >= ${start30}
          group by 1 order by 2 desc`,
    ).then((list) => list.map((row) => ({ key: String(row.key), count: n(row.count) })));

  const [todayT, weekT, monthT, yearT, totalT, recent, sources, devices, locales] = await Promise.all([
    totals(since.today),
    totals(since.week),
    totals(since.month),
    totals(since.year),
    totals(null),
    rows(
      payload,
      sql`select visitor, session, created_at from analytics_events
          where type = 'pageview' and created_at >= ${start30}`,
    ),
    breakdown("source", "session", "other"),
    breakdown("device", "visitor", "desktop"),
    breakdown("locale", "session", "ar"),
  ]);

  // Last 30 days, grouped by Cairo date.
  const days = new Map<string, { visitors: Set<string>; visits: Set<string> }>();
  for (let i = 29; i >= 0; i--) {
    days.set(cairoDate(new Date(now.getTime() - i * DAY_MS)), { visitors: new Set(), visits: new Set() });
  }
  for (const row of recent) {
    const day = days.get(cairoDate(new Date(String(row.created_at))));
    if (!day) continue;
    day.visitors.add(String(row.visitor));
    day.visits.add(String(row.session));
  }

  return {
    periods: { today: todayT, week: weekT, month: monthT, year: yearT, total: totalT },
    daily: [...days].map(([day, sets]) => ({ day, visitors: sets.visitors.size, visits: sets.visits.size })),
    sources,
    devices,
    locales,
  };
}
