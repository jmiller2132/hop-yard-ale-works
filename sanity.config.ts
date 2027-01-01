import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { schemaTypes } from "./sanity/schemaTypes";
import { ToggleOnMenuAction } from "./sanity/toggleMenuItem";
import { SINGLETONS, structure } from "./sanity/structure";

export default defineConfig({
  name: "hop-yard-ale-works",
  title: "Hop Yard Ale Works",

  projectId: "huwr3nhe",
  dataset: "production",
  basePath: "/studio",

  plugins: [structureTool({ title: "Content", structure }), visionTool()],

  schema: {
    types: schemaTypes,
    templates: (prev) => [
      ...prev.filter((t) => !SINGLETONS.includes(t.schemaType)),
      {
        id: "menuItem-in-section",
        title: "Menu item",
        schemaType: "menuItem",
        parameters: [
          { name: "menuType", type: "string" },
          { name: "section", type: "string" },
        ],
        value: ({ menuType, section }: { menuType: string; section?: string }) => ({
          menuType,
          ...(section ? { section } : {}),
          isActive: true,
        }),
      },
    ],
  },

  document: {
    actions: (prev, { schemaType }) =>
      SINGLETONS.includes(schemaType)
        ? prev.filter(({ action }) => action !== "delete" && action !== "duplicate" && action !== "unpublish")
        : schemaType === "menuItem"
          ? [...prev.slice(0, 1), ToggleOnMenuAction, ...prev.slice(1)]
          : prev,
  },
});
