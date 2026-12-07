import { sql } from "@payloadcms/db-postgres";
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
const run = async (payload: Payload, query: SQL): Promise<Row[]> => {
  const db = payload.db as unknown as { drizzle: { execute: (q: SQL) => Promise<{ rows: Row[] }> } };
  return (await db.drizzle.execute(query)).rows;
};
const n = (value: unknown) => Number(value ?? 0);

/** Everything the Statistics page shows. Days and months follow Cairo time. */
export async function getStats(payload: Payload): Promise<Stats> {
  const [periodRows, dailyRows, sourceRows, deviceRows, localeRows] = await Promise.all([
    run(
      payload,
      sql`
        with local_now as (select date_trunc('day', now() at time zone 'Africa/Cairo') as day),
        bounds(key, since) as (
          select 'today', day at time zone 'Africa/Cairo' from local_now
          union all select 'week', (day - interval '6 days') at time zone 'Africa/Cairo' from local_now
          union all select 'month', date_trunc('month', day) at time zone 'Africa/Cairo' from local_now
          union all select 'year', date_trunc('year', day) at time zone 'Africa/Cairo' from local_now
          union all select 'total', '-infinity'::timestamptz
        )
        select b.key,
          count(distinct e.visitor) filter (where e.type = 'pageview') as visitors,
          count(distinct e.session) filter (where e.type = 'pageview') as visits,
          count(e.id) filter (where e.type = 'pageview') as pageviews,
          count(e.id) filter (where e.type = 'whatsapp') as whatsapp,
          count(e.id) filter (where e.type = 'call') as calls
        from bounds b
        left join analytics_events e on e.created_at >= b.since
        group by b.key`,
    ),
    run(
      payload,
      sql`
        with days as (
          select generate_series(
            date_trunc('day', now() at time zone 'Africa/Cairo') - interval '29 days',
            date_trunc('day', now() at time zone 'Africa/Cairo'),
            interval '1 day'
          ) as day
        )
        select to_char(d.day, 'YYYY-MM-DD') as day,
          count(distinct e.visitor) as visitors,
          count(distinct e.session) as visits
        from days d
        left join analytics_events e
          on e.type = 'pageview'
          and e.created_at >= d.day at time zone 'Africa/Cairo'
          and e.created_at < (d.day + interval '1 day') at time zone 'Africa/Cairo'
        group by d.day
        order by d.day`,
    ),
    run(
      payload,
      sql`select coalesce(source::text, 'other') as key, count(distinct session) as count
          from analytics_events
          where type = 'pageview' and created_at >= now() - interval '30 days'
          group by 1 order by 2 desc`,
    ),
    run(
      payload,
      sql`select coalesce(device::text, 'desktop') as key, count(distinct visitor) as count
          from analytics_events
          where type = 'pageview' and created_at >= now() - interval '30 days'
          group by 1 order by 2 desc`,
    ),
    run(
      payload,
      sql`select coalesce(locale::text, 'ar') as key, count(distinct session) as count
          from analytics_events
          where type = 'pageview' and created_at >= now() - interval '30 days'
          group by 1 order by 2 desc`,
    ),
  ]);

  const empty: Totals = { visitors: 0, visits: 0, pageviews: 0, whatsapp: 0, calls: 0 };
  const periods = { today: empty, week: empty, month: empty, year: empty, total: empty } as Record<PeriodKey, Totals>;
  for (const row of periodRows) {
    periods[row.key as PeriodKey] = {
      visitors: n(row.visitors),
      visits: n(row.visits),
      pageviews: n(row.pageviews),
      whatsapp: n(row.whatsapp),
      calls: n(row.calls),
    };
  }
  const breakdown = (rows: Row[]): Breakdown => rows.map((row) => ({ key: String(row.key), count: n(row.count) }));

  return {
    periods,
    daily: dailyRows.map((row) => ({ day: String(row.day), visitors: n(row.visitors), visits: n(row.visits) })),
    sources: breakdown(sourceRows),
    devices: breakdown(deviceRows),
    locales: breakdown(localeRows),
  };
}
