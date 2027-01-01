import { defineArrayMember, defineField, defineType, type StringRule } from "sanity";
import { CLOCK_TIME } from "../../src/lib/hours";

const WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

type TimeRow = { open?: string; close?: string; isClosed?: boolean };
type RowContext = { parent?: unknown };

/** Opening or closing time on a regular day: required unless the day is closed. */
const dayTime = (r: StringRule) =>
  r.custom((value: string | undefined, context: RowContext) => {
    if ((context.parent as TimeRow | undefined)?.isClosed) return true;
    return (!!value && CLOCK_TIME.test(value)) || 'Use a time like "11:00 AM"';
  });

/** Special holiday time: both filled in, or both blank for a full-day closure. */
const holidayTime = (r: StringRule) =>
  r.custom((value: string | undefined, context: RowContext) => {
    const { open, close } = (context.parent ?? {}) as TimeRow;
    if (!value) return open || close ? "Fill in both times, or leave both blank" : true;
    return CLOCK_TIME.test(value) || 'Use a time like "11:00 AM"';
  });

export const locationSchema = defineType({
  name: "location",
  title: "Location",
  type: "document",
  groups: [
    { name: "hours", title: "Hours", default: true },
    { name: "details", title: "Address & links" },
  ],
  fields: [
    defineField({
      name: "holidayOverrides",
      title: "Holiday & special hours",
      group: "hours",
      description:
        "One entry per date. Leave both times blank if you're closed all day. Shows on the location page up to a week ahead, and in the open/closed badge and chat.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "holiday",
          fields: [
            defineField({ name: "date", title: "Date", type: "string", description: "YYYY-MM-DD, e.g. 2027-07-04", validation: (r) => r.required().regex(/^\d{4}-\d{2}-\d{2}$/, { name: "date like 2027-07-04" }) }),
            defineField({ name: "label", title: "Name (e.g. New Year's Day)", type: "string", validation: (r) => r.required() }),
            defineField({ name: "open", title: "Opens at", type: "string", description: 'Like "11:00 AM". Blank = closed all day.', validation: holidayTime }),
            defineField({ name: "close", title: "Closes at", type: "string", description: 'Like "3:00 PM". Blank = closed all day.', validation: holidayTime }),
            defineField({ name: "hoursNote", title: "Extra note (optional)", type: "string" }),
          ],
          preview: {
            select: { date: "date", label: "label", open: "open", close: "close" },
            prepare: ({ date, label, open, close }) => ({
              title: `${date ?? "No date"}: ${label ?? ""}`,
              subtitle: open && close ? `${open} – ${close}` : "Closed all day",
            }),
          },
        }),
      ],
    }),
    defineField({
      name: "hours",
      title: "Regular weekly hours",
      group: "hours",
      description:
        'All seven days are needed. Updates every page, the badge, the chat and Google\'s listing data for this site. If hours change, also edit the "What are your hours?" FAQs.',
      type: "array",
      validation: (r) =>
        r.required().custom((rows) => {
          const days = ((rows ?? []) as { day?: string }[]).map((row) => row.day);
          const missing = WEEK.filter((d) => !days.includes(d));
          if (missing.length) return `Missing: ${missing.join(", ")}`;
          return days.length === WEEK.length || "Each day should be listed once";
        }),
      of: [
        defineArrayMember({
          type: "object",
          name: "dayHours",
          fields: [
            defineField({ name: "day", title: "Day", type: "string", options: { list: WEEK }, validation: (r) => r.required() }),
            defineField({ name: "isClosed", title: "Closed this day", type: "boolean", initialValue: false }),
            defineField({ name: "open", title: "Opens at", type: "string", description: 'Like "11:00 AM"', hidden: ({ parent }) => !!parent?.isClosed, validation: dayTime }),
            defineField({ name: "close", title: "Closes at", type: "string", description: 'Like "10:00 PM"', hidden: ({ parent }) => !!parent?.isClosed, validation: dayTime }),
          ],
          preview: {
            select: { day: "day", open: "open", close: "close", isClosed: "isClosed" },
            prepare: ({ day, open, close, isClosed }) => ({
              title: day,
              subtitle: isClosed ? "Closed" : `${open ?? "?"} – ${close ?? "?"}`,
            }),
          },
        }),
      ],
    }),
    defineField({ name: "kitchenNote", title: "Kitchen note", group: "hours", type: "string", description: "Shown under the hours, e.g. when the kitchen closes." }),
    defineField({ name: "name", title: "Name", group: "details", type: "string", validation: (r) => r.required() }),
    defineField({ name: "tagline", title: "Tagline", group: "details", type: "string", description: "The line under the name at the top of the location page." }),
    defineField({
      name: "address",
      title: "Address",
      group: "details",
      type: "text",
      rows: 2,
      description: "Two lines: street, then City, WI ZIP.",
      validation: (r) => r.required().regex(/^.+\n.+, [A-Z]{2} \d{5}(-\d{4})?$/, { name: "two-line address" }),
    }),
    defineField({ name: "googleMapsUrl", title: "Google Maps link", group: "details", type: "url", validation: (r) => r.required() }),
    defineField({ name: "orderOnlineUrl", title: "Order Online link (Toast)", group: "details", type: "url", validation: (r) => r.required() }),
    defineField({ name: "slug", title: "Page address", group: "details", type: "slug", readOnly: true, description: "Fixed. The website uses this to find the location." }),
  ],
  preview: { select: { title: "name", subtitle: "address" } },
});
