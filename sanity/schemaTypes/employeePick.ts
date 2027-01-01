import { defineType, defineField } from "sanity";

export const employeePickSchema = defineType({
  name: "employeePick",
  title: "Staff pick",
  type: "document",
  fields: [
    defineField({ name: "employeeName", title: "Employee Name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "staffBio", title: "Staff Bio (card flip back)", type: "string", description: "Short line shown on card flip: e.g. 'Jeff has been behind the bar since 2019.'" }),
    defineField({
      name: "location",
      title: "Location",
      type: "reference",
      to: [{ type: "location" }],
      validation: (r) => r.required(),
    }),
    defineField({
      name: "pickType",
      title: "Pick Type",
      type: "string",
      options: { list: [
        { title: "Drinking", value: "drinking" },
        { title: "Eating", value: "eating" },
      ]},
      validation: (r) => r.required(),
    }),
    defineField({ name: "itemName", title: "Beer or pizza", type: "string", description: "Reads as: Right now Sam is drinking the ___.", validation: (r) => r.required() }),
    defineField({ name: "message", title: "Custom Message (optional)", type: "string" }),
    defineField({ name: "isActive", title: "Show on site", type: "boolean", initialValue: true }),
  ],
  preview: {
    select: { name: "employeeName", item: "itemName", location: "location.name", isActive: "isActive" },
    prepare: ({ name, item, location, isActive }) => ({
      title: isActive === false ? `(hidden) ${name}` : name,
      subtitle: [item, location].filter(Boolean).join(" · "),
    }),
  },
});
