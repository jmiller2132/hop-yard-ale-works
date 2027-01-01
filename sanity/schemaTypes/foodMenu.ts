import { defineArrayMember, defineField, defineType } from "sanity";

export const foodMenuSchema = defineType({
  name: "foodMenu",
  title: "Food menu settings",
  type: "document",
  fields: [
    defineField({ name: "volume", title: "Menu volume", type: "string", description: 'Shown beside Our Creations, e.g. "Vol. 33". Blank hides it.' }),
    defineField({ name: "creationsNote", title: "Line under Our Creations", type: "string" }),
    defineField({ name: "pdf", title: "Printable menu (PDF)", type: "file", options: { accept: "application/pdf" }, description: "Adds a View PDF button to both food menus. No file, no button." }),
    defineField({
      name: "toppingGroups",
      title: "Build Your Own toppings",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "toppingGroup",
          fields: [
            defineField({ name: "title", title: "Heading with price", type: "string", description: 'e.g. "Meats — $2 each"', validation: (r) => r.required() }),
            defineField({ name: "note", title: "Note (optional)", type: "string" }),
            defineField({
              name: "toppings",
              title: "Toppings",
              type: "array",
              validation: (r) => r.required().min(1),
              of: [
                defineArrayMember({
                  type: "object",
                  name: "topping",
                  fields: [
                    defineField({ name: "name", title: "Name", type: "string", validation: (r) => r.required() }),
                    defineField({ name: "vegetarian", title: "Vegetarian (no meat or fish)", type: "boolean", initialValue: false }),
                    defineField({ name: "vegan", title: "Vegan (no dairy, egg or honey)", type: "boolean", initialValue: false }),
                    defineField({ name: "glutenFree", title: "Gluten free", type: "boolean", initialValue: false }),
                    defineField({ name: "isRecommendedBase", title: "Suggest as the vegetarian/vegan base", type: "boolean", initialValue: false }),
                  ],
                  preview: {
                    select: { title: "name", v: "vegetarian", vg: "vegan", gf: "glutenFree" },
                    prepare: ({ title, v, vg, gf }) => ({
                      title,
                      subtitle: [v && "Vegetarian", vg && "Vegan", gf && "GF"].filter(Boolean).join(", "),
                    }),
                  },
                }),
              ],
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "upgrades",
      title: "Crust & cheese upgrades",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "upgrade",
          fields: [
            defineField({ name: "label", title: "Name", type: "string", validation: (r) => r.required() }),
            defineField({ name: "price", title: "Price", type: "string" }),
            defineField({ name: "note", title: "Note", type: "string" }),
            defineField({
              name: "highlightFor",
              title: "Highlight when customers filter for",
              type: "string",
              options: { list: [{ title: "Gluten free", value: "glutenFree" }, { title: "Vegan", value: "vegan" }, { title: "Vegetarian", value: "vegetarian" }] },
            }),
          ],
          preview: { select: { title: "label", subtitle: "price" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Food menu settings" }) },
});
