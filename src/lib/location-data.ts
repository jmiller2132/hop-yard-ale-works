// Location facts rendered on the site: hours, address, order and map links.
// Sanity's Location documents are the source; LOCATIONS below is the fallback.

import type { DayHours, HolidayOverride, Location } from "@/types";
import { CLOCK_TIME } from "./hours";

export type LocationSlug = "appleton" | "the-falls";

export const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;
export type Day = (typeof DAYS)[number];

/** 24-hour "HH:MM" times. `null` = closed that day. */
export type DaySchedule = { open: string; close: string } | null;

export interface LocationInfo {
  slug: LocationSlug;
  name: string;
  shortName: string;
  navLabel: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  googleMapsUrl: string;
  orderOnlineUrl: string;
  tagline: string;
  hours: Record<Day, DaySchedule>;
  kitchenNote: string;
  holidays: HolidayOverride[];
  paths: { home: string; food: string; drinks: string };
}

/** Owner-confirmed closures. A Sanity entry for the same date wins. */
const NEW_YEAR_2027: HolidayOverride[] = [
  { date: "2026-12-31", label: "New Year's Eve" },
  { date: "2027-01-01", label: "New Year's Day" },
  { date: "2027-01-02", label: "Holiday break" },
  { date: "2027-01-03", label: "Holiday break" },
];

const APPLETON_DAY = { open: "11:00", close: "22:00" };
const FALLS_WEEKNIGHT = { open: "16:00", close: "22:00" };
const FALLS_WEEKEND = { open: "11:00", close: "22:00" };

export type Locations = Record<LocationSlug, LocationInfo>;

/**
 * Built-in values, used for anything missing from Sanity. Pages should read
 * getLocations() and client components useLocations(); only `paths` and the
 * names are safe to read from here directly.
 */
export const LOCATIONS: Locations = {
  appleton: {
    slug: "appleton",
    name: "Hop Yard Ale Works — Appleton",
    shortName: "Appleton",
    navLabel: "Appleton",
    street: "512 W Northland Ave",
    city: "Appleton",
    region: "WI",
    postalCode: "54911",
    googleMapsUrl: "https://maps.app.goo.gl/9N2389HKdPiMQgzL7",
    orderOnlineUrl:
      "https://order.toasttab.com/online/hop-yard-ale-works-appleton-512-w-northland-ave",
    tagline: "The original taproom.",
    hours: {
      Sunday: { open: "11:00", close: "16:00" },
      Monday: null,
      Tuesday: null,
      Wednesday: APPLETON_DAY,
      Thursday: APPLETON_DAY,
      Friday: APPLETON_DAY,
      Saturday: APPLETON_DAY,
    },
    kitchenNote: "Kitchen closes 1 hour before close Wed–Sat, and at 4 PM on Sunday.",
    holidays: NEW_YEAR_2027,
    paths: {
      home: "/appleton/",
      food: "/appleton-food-menu/",
      drinks: "/appleton-drinks-menu/",
    },
  },
  "the-falls": {
    slug: "the-falls",
    name: "Hop Yard Ale Works — Menomonee Falls",
    shortName: "Menomonee Falls",
    navLabel: "The Falls",
    street: "N88W16521 Main St",
    city: "Menomonee Falls",
    region: "WI",
    postalCode: "53051",
    googleMapsUrl: "https://maps.app.goo.gl/DWFo5Du6CZfUqkt7A",
    orderOnlineUrl:
      "https://order.toasttab.com/online/hop-yard-ale-works-menomonee-falls-n88w16521-main-street",
    tagline: "Pizza-forward taproom.",
    hours: {
      Sunday: { open: "11:00", close: "16:00" },
      Monday: null,
      Tuesday: FALLS_WEEKNIGHT,
      Wednesday: FALLS_WEEKNIGHT,
      Thursday: FALLS_WEEKNIGHT,
      Friday: FALLS_WEEKEND,
      Saturday: FALLS_WEEKEND,
    },
    kitchenNote: "Kitchen closes 1 hour before close Tue–Sat, and at 4 PM on Sunday.",
    holidays: NEW_YEAR_2027,
    paths: {
      home: "/the-falls/",
      food: "/the-falls-food-menu/",
      drinks: "/the-falls-drinks-menu/",
    },
  },
};

export const LOCATION_SLUGS = Object.keys(LOCATIONS) as LocationSlug[];

// ─── Formatting helpers ───────────────────────────────────────────────────────

function parse24(t: string): { h: number; m: number } {
  const [h, m] = t.split(":").map(Number);
  return { h, m: m ?? 0 };
}

function period(t: string): "AM" | "PM" {
  return parse24(t).h < 12 ? "AM" : "PM";
}

function clock(t: string): string {
  const { h, m } = parse24(t);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m ? `${h12}:${String(m).padStart(2, "0")}` : String(h12);
}

/** "16:00" → "4:00 PM" (the format the open/closed badge and Sanity use). */
function to12hLong(t: string): string {
  const { h, m } = parse24(t);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period(t)}`;
}

/** { 16:00, 22:00 } → "4–10 PM"; { 11:00, 22:00 } → "11 AM–10 PM". */
export function formatRange(s: NonNullable<DaySchedule>): string {
  const samePeriod = period(s.open) === period(s.close);
  return samePeriod
    ? `${clock(s.open)}–${clock(s.close)} ${period(s.close)}`
    : `${clock(s.open)} ${period(s.open)}–${clock(s.close)} ${period(s.close)}`;
}

const SHORT_DAY: Record<Day, string> = {
  Sunday: "Sun",
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri",
  Saturday: "Sat",
};

const MONDAY_FIRST: Day[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function sameSchedule(a: DaySchedule, b: DaySchedule): boolean {
  if (a === null || b === null) return a === b;
  return a.open === b.open && a.close === b.close;
}

// ─── Derived views ────────────────────────────────────────────────────────────

/** Rows for <HoursTable>, Sunday first. */
export function hoursRows(info: LocationInfo) {
  const { hours } = info;
  return DAYS.map((day) => {
    const s = hours[day];
    return s
      ? { day, hours: formatRange(s) }
      : { day, hours: "Closed", closed: true };
  });
}

/**
 * Compact grouped lines, open days first, e.g.
 * ["Wed–Sat 11 AM–10 PM", "Sun 11 AM–4 PM", "Mon–Tue Closed"].
 */
export function hoursSummary(info: LocationInfo): { days: string; hours: string }[] {
  const { hours } = info;
  const groups: { days: Day[]; schedule: DaySchedule }[] = [];
  for (const day of MONDAY_FIRST) {
    const last = groups[groups.length - 1];
    if (last && sameSchedule(last.schedule, hours[day])) last.days.push(day);
    else groups.push({ days: [day], schedule: hours[day] });
  }
  // Wrap Sunday into a Monday group when they match (e.g. "Sun–Mon Closed").
  if (groups.length > 1) {
    const first = groups[0];
    const last = groups[groups.length - 1];
    if (last.days.includes("Sunday") && sameSchedule(first.schedule, last.schedule)) {
      first.days = [...last.days, ...first.days];
      groups.pop();
    }
  }
  const label = (days: Day[]) =>
    days.length === 1
      ? SHORT_DAY[days[0]]
      : `${SHORT_DAY[days[0]]}–${SHORT_DAY[days[days.length - 1]]}`;
  const open = groups.filter((g) => g.schedule !== null);
  const closed = groups.filter((g) => g.schedule === null);
  return [
    ...open.map((g) => ({ days: label(g.days), hours: formatRange(g.schedule!) })),
    ...closed.map((g) => ({ days: label(g.days), hours: "Closed" })),
  ];
}

/** "Wed–Sat 11 AM–10 PM · Sun 11 AM–4 PM · Mon–Tue Closed" */
export function hoursSummaryText(info: LocationInfo, separator = " · "): string {
  return hoursSummary(info)
    .map((l) => `${l.days} ${l.hours}`)
    .join(separator);
}

/** schema.org OpeningHoursSpecification[], grouping days with equal hours. */
export function openingHoursSpecification(info: LocationInfo) {
  const { hours } = info;
  const byRange = new Map<string, { opens: string; closes: string; days: Day[] }>();
  for (const day of DAYS) {
    const s = hours[day];
    if (!s) continue;
    const key = `${s.open}-${s.close}`;
    const entry = byRange.get(key) ?? { opens: s.open, closes: s.close, days: [] };
    entry.days.push(day);
    byRange.set(key, entry);
  }
  return [...byRange.values()].map((e) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: e.days,
    opens: e.opens,
    closes: e.closes,
  }));
}

/** Hours and holidays in the shape the open/closed badge reads. */
export function badgeLocation(
  info: LocationInfo
): Pick<Location, "hours" | "sundayHours" | "holidayOverrides"> {
  const toDayHours = (day: Day): DayHours => {
    const s = info.hours[day];
    return s
      ? { day, open: to12hLong(s.open), close: to12hLong(s.close), isClosed: false }
      : { day, open: "", close: "", isClosed: true };
  };
  return { hours: DAYS.map(toDayHours), holidayOverrides: info.holidays };
}

export function addressLines(l: LocationInfo): [string, string] {
  return [l.street, `${l.city}, ${l.region} ${l.postalCode}`];
}

// ─── Sanity → LocationInfo ────────────────────────────────────────────────────

export type CmsLocation = Partial<
  Pick<
    Location,
    | "slug"
    | "address"
    | "googleMapsUrl"
    | "orderOnlineUrl"
    | "tagline"
    | "kitchenNote"
    | "hours"
    | "sundayHours"
    | "holidayOverrides"
  >
>;

/** "4:00 PM" → "16:00", or null when it isn't a valid time. */
function to24h(time: string | null | undefined): string | null {
  const t = time?.trim() ?? "";
  if (!CLOCK_TIME.test(t)) return null;
  const [, h, m, p] = t.match(/^(\d+):(\d+) (AM|PM)$/i)!;
  const hour = (Number(h) % 12) + (p.toUpperCase() === "PM" ? 12 : 0);
  return `${String(hour).padStart(2, "0")}:${m}`;
}

/**
 * Weekly hours from Sanity, or null unless all seven days are filled in
 * correctly. Documents that still have the retired sundayHours field predate
 * the seven-day format and can contradict themselves, so they don't count.
 */
function cmsHours(cms: CmsLocation): Record<Day, DaySchedule> | null {
  if (cms.sundayHours || !cms.hours) return null;
  const week = {} as Record<Day, DaySchedule>;
  for (const day of DAYS) {
    const row = cms.hours.find((h) => h.day === day);
    if (!row) return null;
    if (row.isClosed) {
      week[day] = null;
      continue;
    }
    const open = to24h(row.open);
    const close = to24h(row.close);
    if (!open || !close) return null;
    week[day] = { open, close };
  }
  return week;
}

function cmsAddress(address: string | null | undefined) {
  const m = address?.trim().match(/^(.+?)\s*\n\s*(.+?),\s*([A-Z]{2})\s+(\d{5}(?:-\d{4})?)$/);
  return m ? { street: m[1], city: m[2], region: m[3], postalCode: m[4] } : null;
}

export function resolveLocations(docs: CmsLocation[] | null | undefined): Locations {
  const resolve = (slug: LocationSlug): LocationInfo => {
    const base = LOCATIONS[slug];
    const cms = docs?.find((d) => d.slug?.current === slug);
    if (!cms) return base;
    const cmsHolidays = cms.holidayOverrides ?? [];
    return {
      ...base,
      ...cmsAddress(cms.address),
      hours: cmsHours(cms) ?? base.hours,
      googleMapsUrl: cms.googleMapsUrl || base.googleMapsUrl,
      orderOnlineUrl: cms.orderOnlineUrl || base.orderOnlineUrl,
      tagline: cms.tagline || base.tagline,
      kitchenNote: cms.kitchenNote || base.kitchenNote,
      holidays: [
        ...cmsHolidays,
        ...base.holidays.filter((h) => !cmsHolidays.some((o) => o.date === h.date)),
      ],
    };
  };
  return { appleton: resolve("appleton"), "the-falls": resolve("the-falls") };
}

/** localStorage key for the last location page visited. */
export const LOCATION_STORAGE_KEY = "hyw-location";

export function readStoredLocation(): LocationSlug | null {
  const saved = localStorage.getItem(LOCATION_STORAGE_KEY);
  return saved === "appleton" || saved === "the-falls" ? saved : null;
}

export function locationFromPath(pathname: string): LocationSlug | null {
  if (pathname.startsWith("/the-falls")) return "the-falls";
  if (pathname.startsWith("/appleton")) return "appleton";
  return null;
}
