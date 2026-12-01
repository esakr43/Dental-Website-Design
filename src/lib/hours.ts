import { intlLocale, type Locale } from "@/i18n/config";
import type { DayOfWeek, OpeningHours } from "@/lib/data/types";

export type HoursRow = {
  days: DayOfWeek[];
  /** Null when closed. */
  time: string | null;
};

function toTime(value: string, locale: Locale): string {
  const [hours = 0, minutes = 0] = value.split(":").map(Number);
  const date = new Date(Date.UTC(2000, 0, 1, hours, minutes));
  return new Intl.DateTimeFormat(intlLocale[locale], {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).format(date);
}

function key(entry: OpeningHours): string {
  return entry.closed ? "closed" : `${entry.opens}-${entry.closes}`;
}

/**
 * Groups consecutive days that share the same hours, e.g.
 * Sun–Thu 11:00 AM – 11:30 PM, Fri–Sat closed. Days are ordered from Sunday.
 */
export function groupOpeningHours(hours: OpeningHours[], locale: Locale): HoursRow[] {
  const sorted = [...hours].sort((a, b) => a.day - b.day);
  const rows: { key: string; days: DayOfWeek[]; entry: OpeningHours }[] = [];

  for (const entry of sorted) {
    const last = rows.at(-1);
    const previousDay = last?.days.at(-1);
    if (last && last.key === key(entry) && previousDay === entry.day - 1) {
      last.days.push(entry.day);
    } else {
      rows.push({ key: key(entry), days: [entry.day], entry });
    }
  }

  return rows.map(({ days, entry }) => ({
    days,
    time: entry.closed ? null : `${toTime(entry.opens, locale)} – ${toTime(entry.closes, locale)}`,
  }));
}

/** "Sunday – Thursday" or a single day name. */
export function formatDayRange(days: DayOfWeek[], dayNames: readonly string[]): string {
  const first = dayNames[days[0] ?? 0];
  const last = dayNames[days.at(-1) ?? 0];
  return days.length > 1 ? `${first} – ${last}` : (first ?? "");
}
