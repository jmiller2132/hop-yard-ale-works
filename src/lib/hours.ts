import type { HolidayOverride, Location, OpenClosedStatus } from "@/types";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function parseTime(timeStr: string): { hours: number; minutes: number } {
  const [time, period] = timeStr.trim().split(" ");
  const [h, m] = time.split(":").map(Number);
  let hours = h;
  if (period?.toUpperCase() === "PM" && hours !== 12) hours += 12;
  if (period?.toUpperCase() === "AM" && hours === 12) hours = 0;
  return { hours, minutes: m ?? 0 };
}

function timeToMinutes(timeStr: string): number {
  const { hours, minutes } = parseTime(timeStr);
  return hours * 60 + minutes;
}

/** Current wall-clock time in Wisconsin, as a local Date. */
export function chicagoNow(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "America/Chicago" }));
}

/** "11:00 AM" */
export const CLOCK_TIME = /^(1[0-2]|[1-9]):[0-5]\d (AM|PM)$/i;

type OpenHours = { open: string; close: string };
type HoursSource = Pick<Location, "hours" | "sundayHours" | "holidayOverrides">;

/** Date → "YYYY-MM-DD" */
export function dateKey(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

/** Special hours for a holiday, or null when closed all day. */
export function holidayHours(o: HolidayOverride): OpenHours | null {
  const open = o.open?.trim() ?? "";
  const close = o.close?.trim() ?? "";
  return CLOCK_TIME.test(open) && CLOCK_TIME.test(close) ? { open, close } : null;
}

/** Holiday entries from today through the next `days` days, soonest first. */
export function upcomingHolidays(
  overrides: HolidayOverride[] | null | undefined,
  days = 7
): HolidayOverride[] {
  const today = chicagoNow();
  const from = dateKey(today);
  const to = dateKey(addDays(today, days));
  return (overrides ?? [])
    .filter((o) => o.date >= from && o.date <= to)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** "2027-01-01" → "Fri, Jan 1" */
export function formatHolidayDate(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

/** "11:00 AM–3:00 PM" or "Closed" */
export function holidayHoursText(o: HolidayOverride): string {
  const special = holidayHours(o);
  return special ? `${special.open}–${special.close}` : "Closed";
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Hours on a given date, holidays included. null = closed. */
function hoursOn(location: HoursSource, date: Date): OpenHours | null {
  const holiday = location.holidayOverrides?.find((o) => o.date === dateKey(date));
  if (holiday) return holidayHours(holiday);
  const regular =
    date.getDay() === 0 && location.sundayHours
      ? location.sundayHours
      : location.hours?.find((h) => h.day === DAYS[date.getDay()]);
  return regular && !regular.isClosed ? regular : null;
}

export function computeOpenClosed(location: HoursSource): OpenClosedStatus {
  const now = chicagoNow();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const holiday = location.holidayOverrides?.find((o) => o.date === dateKey(now));
  const today = hoursOn(location, now);

  if (holiday && !today) {
    return {
      isOpen: false,
      label: `Closed · ${holiday.label}${holiday.hoursNote ? ` (${holiday.hoursNote})` : ""}`,
    };
  }

  if (today) {
    const openMinutes = timeToMinutes(today.open);
    if (currentMinutes < openMinutes) {
      return { isOpen: false, label: `Closed · Opens today at ${today.open}` };
    }
    if (currentMinutes < timeToMinutes(today.close)) {
      return { isOpen: true, label: holiday ? `Open Now · Closes at ${today.close}` : "Open Now" };
    }
  }

  return { isOpen: false, label: `Closed · Opens ${findNextOpenDay(location, now)}` };
}

function findNextOpenDay(location: HoursSource, from: Date): string {
  for (let i = 1; i <= 14; i++) {
    const date = addDays(from, i);
    const next = hoursOn(location, date);
    if (!next) continue;
    const day =
      i === 1 ? "tomorrow" : i < 7 ? DAYS[date.getDay()] : formatHolidayDate(dateKey(date));
    return `${day} at ${next.open}`;
  }
  return "soon";
}

export function isLateNight(): boolean {
  const hour = chicagoNow().getHours();
  return hour >= 0 && hour < 5;
}

export function isSunday(): boolean {
  return chicagoNow().getDay() === 0;
}
