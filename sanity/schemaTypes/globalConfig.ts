import { defineArrayMember, defineField, defineType } from "sanity";

export const globalConfigSchema = defineType({
  name: "globalConfig",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({
      name: "globalBanner",
      title: "Announcement banner",
      description: "A strip across the top of every page. Replaces the seasonal theme's message while it's on.",
      type: "object",
      fields: [
        defineField({ name: "isActive", title: "Show the banner", type: "boolean", initialValue: false }),
        defineField({ name: "text", title: "Message", type: "string" }),
        defineField({ name: "linkUrl", title: "Link (optional)", type: "url" }),
      ],
    }),
    defineField({
      name: "footerMessages",
      title: "Footer messages",
      description: "One is picked at random each time a page loads.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [defineField({ name: "text", title: "Message", type: "string" })],
          preview: { select: { title: "text" } },
        }),
      ],
    }),
    defineField({ name: "siteName", title: "Site name", type: "string", hidden: true }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
